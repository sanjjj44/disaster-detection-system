import { useCallback, useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle,
  FileImage,
  FileText,
  Globe2,
  MapPin,
  Play,
  UploadCloud,
  X,
} from 'lucide-react';

// Fix for default marker icons in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const tabs = [
  'Quick Start',
  'Live Disasters',
  'Upload & Analyze',
  'Results',
  'Global Map',
  'Reports',
  'Activity Feed',
];

const mockReports = [
  { title: 'Oahu Flood Executive Summary', type: 'Executive', status: 'Ready', date: '2026-05-18' },
  { title: 'Tokyo Damage Assessment', type: 'Detailed', status: 'Published', date: '2026-05-20' },
  { title: 'California Infrastructure Impact', type: 'Infrastructure', status: 'Ready', date: '2026-05-21' },
];

export default function UnifiedWorkflow() {
  const [activeTab, setActiveTab] = useState(tabs[2]);
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileType, setFileType] = useState('image');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('idle');
  const [uploadTimestamp, setUploadTimestamp] = useState(null);
  const [analysisStatus, setAnalysisStatus] = useState('idle');
  const [analysisStage, setAnalysisStage] = useState('Ready to begin');
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [toast, setToast] = useState(null);
  const [reports, setReports] = useState(mockReports);
  const [activity, setActivity] = useState([]);
  const wsRef = useRef(null);

  const mapUploadStatus = useCallback((status) => {
    switch (status) {
      case 'Pending Images':
        return 'idle';
      case 'Images Uploaded':
        return 'uploaded';
      case 'Analysis Pending':
        return 'uploaded';
      case 'Analysis Complete':
      case 'Reports Generated':
        return 'complete';
      case 'Uploading':
      case 'Validating':
        return 'uploading';
      case 'Failed':
        return 'failed';
      default:
        return 'idle';
    }
  }, []);

  const mapAnalysisStatus = useCallback((status) => {
    switch (status) {
      case 'Pending':
      case 'Preprocessing':
      case 'Segmentation':
      case 'Classification':
      case 'Refinement':
      case 'Processing':
        return 'running';
      case 'Completed':
        return 'complete';
      case 'Failed':
        return 'failed';
      default:
        return 'idle';
    }
  }, []);

  const fetchActivity = useCallback(() => {
    fetch('/api/activity')
      .then((res) => res.json())
      .then(setActivity)
      .catch(() => setActivity([]));
  }, []);

  const fetchReports = useCallback(() => {
    fetch('/api/reports')
      .then((res) => res.json())
      .then((data) => {
        setReports(data.slice(0, 5).map((report) => ({
          title: report.report_title,
          type: report.report_type,
          status: report.is_auto_generated ? 'Auto' : 'Manual',
          date: new Date(report.generated_at).toLocaleDateString(),
          url: report.report_file_url,
        })));
      })
      .catch(() => setReports(mockReports));
  }, []);

  const pollAnalysisStatus = useCallback(async (disasterId) => {
    const response = await fetch(`/api/disasters/${disasterId}/analysis-status`);
    if (!response.ok) {
      throw new Error('Analysis status request failed');
    }
    return response.json();
  }, []);

  const loadDisasters = useCallback(() => {
    fetch('/api/disasters')
      .then((res) => res.json())
      .then((data) => {
        setEvents(data);
        setSelectedEvent((current) => current ?? (data.length > 0 ? data[0].disaster_id : null));
      })
      .catch(() => setEvents([]));
  }, []);

  const selectedEventRef = useRef(selectedEvent);

  useEffect(() => {
    selectedEventRef.current = selectedEvent;
  }, [selectedEvent]);

  useEffect(() => {
    loadDisasters();
    fetchActivity();
    fetchReports();
    wsRef.current = new WebSocket('ws://localhost:8000/ws/notifications');

    wsRef.current.onmessage = (event) => {
      const payload = JSON.parse(event.data);
      if (['analysis_update', 'upload_update', 'analysis_complete', 'upload_complete', 'report_uploaded'].includes(payload.type)) {
        loadDisasters();
        setToast({
          title: payload.message || (payload.type === 'report_uploaded' ? 'Report uploaded' : payload.type === 'analysis_complete' ? 'Analysis complete' : 'Upload complete'),
          message: payload.event_name ? `${payload.event_name} updated live.` : 'Live pipeline update received.',
          type: 'success',
        });

        if (payload.disaster_id === selectedEventRef.current) {
          if (payload.analysis_progress !== undefined) {
            setAnalysisProgress(payload.analysis_progress);
          }
          if (payload.analysis_status) {
            setAnalysisStatus(mapAnalysisStatus(payload.analysis_status));
          }
          if (payload.message) {
            setAnalysisStage(payload.message);
          }
          if (payload.type === 'upload_complete') {
            setUploadStatus('complete');
            setUploadProgress(100);
            setUploadTimestamp(new Date());
          }
        }
      }
    };

    wsRef.current.onclose = () => {
      console.warn('WebSocket disconnected');
    };

    return () => {
      wsRef.current?.close();
    };
  }, [loadDisasters, fetchActivity, fetchReports, mapAnalysisStatus]);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    const currentEvent = events.find((event) => event.disaster_id === selectedEvent);
    if (!currentEvent) return;

    Promise.resolve().then(() => {
      setUploadStatus(mapUploadStatus(currentEvent.upload_status));
      setUploadProgress(currentEvent.progress_percentage || 0);

      if (currentEvent.status === 'Resolved' || currentEvent.upload_status === 'Reports Generated') {
        setAnalysisStatus('complete');
        setAnalysisProgress(100);
        setAnalysisStage('Analysis complete');
        return;
      }

      if (currentEvent.upload_status === 'Analysis Pending') {
        setAnalysisStatus('starting');
        setAnalysisStage('Waiting for analysis');
        pollAnalysisStatus(selectedEvent)
          .then((status) => {
            setAnalysisStatus(mapAnalysisStatus(status.analysis_status));
            setAnalysisProgress(status.analysis_progress || 0);
            setAnalysisStage(status.analysis_status_message || 'Processing');
          })
          .catch(() => {
            // Keep local analysis state if not started.
          });
      } else {
        setAnalysisStatus('idle');
        setAnalysisStage('Ready to run analysis');
        setAnalysisProgress(currentEvent.progress_percentage || 0);
      }
    });
  }, [events, selectedEvent, pollAnalysisStatus, mapUploadStatus, mapAnalysisStatus]);

  const currentEvent = events.find((event) => event.disaster_id === selectedEvent);
  const eventName = currentEvent?.event_name ?? 'Select an event';
  const eventStatus = currentEvent?.status?.toLowerCase() ?? 'idle';
  const eventsWithLocation = events.filter((event) => event.latitude && event.longitude);
  const mapCenter = eventsWithLocation.length ? [eventsWithLocation[0].latitude, eventsWithLocation[0].longitude] : [20, 0];

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFile({
      file,
      name: file.name,
      sizeMB: (file.size / 1024 / 1024).toFixed(1),
      preview: URL.createObjectURL(file),
    });
  };

  const handleUpload = () => {
    if (!selectedEvent || !selectedFile) return;
    setUploadStatus('uploading');
    setUploadProgress(0);
    setUploadTimestamp(null);
    setAnalysisStage('Uploading file...');

    const formData = new FormData();
    formData.append('image_type', fileType === 'image' ? 'Disaster-Image' : 'Metadata');
    formData.append('file', selectedFile.file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `/api/disasters/${selectedEvent}/upload-analyze`, true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentComplete = Math.round((event.loaded / event.total) * 100);
        setUploadProgress(percentComplete);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        setUploadProgress(100);
        setUploadStatus('complete');
        setUploadTimestamp(new Date());
        setAnalysisStage('Upload complete — analysis started');
        setToast({ title: 'Upload complete', message: 'Analysis is now running.', type: 'success' });
        fetchActivity();
        fetchReports();
        loadDisasters();
        startAnalysisPoll(selectedEvent);
      } else {
        handleUploadError();
      }
    };

    xhr.onerror = () => handleUploadError();

    xhr.send(formData);
  };

  const handleUploadError = () => {
    setUploadStatus('failed');
    setAnalysisStage('Upload failed. Ready to retry.');
    setToast({ title: 'Upload failed', message: 'Please check your connection and try again.', type: 'error' });
  };

  const startAnalysisPoll = async (disasterId) => {
    setAnalysisStatus('running');
    setAnalysisStage('Queued for analysis');
    setAnalysisProgress(0);

    const interval = window.setInterval(async () => {
      try {
        const status = await pollAnalysisStatus(disasterId);
        setAnalysisStage(status.analysis_status_message || 'Processing');
        setAnalysisProgress(status.analysis_progress || 0);

        if (status.analysis_status === 'Completed' || status.analysis_progress >= 100) {
          clearInterval(interval);
          setAnalysisStatus('complete');
          setAnalysisStage('Analysis complete');
          setAnalysisProgress(100);
          fetchReports();
          fetchActivity();
        }
      } catch {
        clearInterval(interval);
        setAnalysisStatus('failed');
        setAnalysisStage('Analysis error');
      }
    }, 1500);
  };

  const handleStartAnalysis = async () => {
    if (!selectedEvent || !['uploaded', 'complete'].includes(uploadStatus)) return;

    setAnalysisStatus('starting');
    setAnalysisStage('Starting analysis');

    const response = await fetch(`/api/disasters/${selectedEvent}/analysis`, {
      method: 'POST',
    });

    if (response.ok) {
      startAnalysisPoll(selectedEvent);
      fetchActivity();
      loadDisasters();
    } else {
      setAnalysisStatus('failed');
      setAnalysisStage('Failed to start analysis');
    }
  };

  const renderProgressBar = (value) => (
    <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '999px', overflow: 'hidden', height: '12px' }}>
      <div style={{ width: `${value}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))', transition: 'width 0.25s ease' }} />
    </div>
  );

  const renderStatusBadge = (status) => {
    const colors = {
      ongoing: 'var(--status-high)',
      monitoring: 'var(--status-medium)',
      resolved: 'var(--status-low)',
      complete: 'var(--status-low)',
      uploaded: 'var(--accent-secondary)',
      running: 'var(--status-high)',
      starting: 'var(--accent-primary)',
      failed: 'var(--status-critical)',
      idle: 'var(--text-secondary)',
    };

    return (
      <span style={{ padding: '0.35rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)', color: colors[status] || 'var(--text-secondary)', fontWeight: 600 }}>
        {status.replace(/-/g, ' ')}
      </span>
    );
  };

  const renderToast = () => {
    if (!toast) return null;
    return (
      <div style={{ position: 'fixed', right: '1.5rem', bottom: '1.5rem', zIndex: 50, minWidth: '320px', padding: '1rem 1.2rem', borderRadius: '16px', background: 'rgba(20, 26, 35, 0.95)', boxShadow: '0 18px 80px rgba(0,0,0,0.25)', color: 'white', display: 'grid', gap: '0.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong>{toast.title}</strong>
          <button onClick={() => setToast(null)} style={{ border: 'none', background: 'transparent', color: 'white', cursor: 'pointer' }}><X size={16} /></button>
        </div>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{toast.message}</p>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 400px' }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Upload & Analyze</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '680px' }}>
            Single workflow for event selection, imagery upload, analysis, and reporting — all in one place.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', width: 'min(480px, 100%)' }}>
          <div className="glass-panel" style={{ display: 'grid', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Current event</span>
            <strong>{eventName}</strong>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Status: {renderStatusBadge(eventStatus)}</span>
          </div>
          <div className="glass-panel" style={{ display: 'grid', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>System health</span>
            <strong>GPU 82% · CPU 42%</strong>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Live pipeline telemetry enabled</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 1fr) 3fr', gap: '1rem' }}>
        <aside className="glass-panel" style={{ minWidth: '240px' }}>
          <h3 style={{ marginBottom: '1rem' }}>Workflow Tabs</h3>
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.95rem 1rem',
                  borderRadius: '12px',
                  border: 'none',
                  background: activeTab === tab ? 'rgba(59, 130, 246, 0.12)' : 'transparent',
                  color: activeTab === tab ? 'white' : 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </aside>

        <section className="glass-panel" style={{ minHeight: '520px' }}>
          {activeTab === 'Quick Start' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                {[
                  { icon: Activity, label: 'Select event', value: '1 step' },
                  { icon: UploadCloud, label: 'Upload imagery', value: '2 files' },
                  { icon: Play, label: 'Run analysis', value: 'Auto pipeline' },
                  { icon: FileText, label: 'Generate report', value: 'Instant' },
                ].map((item) => (
                  <div key={item.label} className="glass-panel" style={{ padding: '1rem' }}>
                    <item.icon size={20} color="var(--accent-primary)" />
                    <p style={{ marginTop: '0.75rem', color: 'var(--text-secondary)' }}>{item.label}</p>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
              <div className="glass-panel">
                <h3 style={{ marginBottom: '1rem' }}>Action shortcuts</h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <button className="btn btn-primary" onClick={() => setActiveTab('Upload & Analyze')}>
                    <UploadCloud size={16} /> Start Upload & Analysis
                  </button>
                  <button className="btn btn-outline" onClick={() => setActiveTab('Live Disasters')}>
                    <MapPin size={16} /> Review Live Events
                  </button>
                  <button className="btn btn-outline" onClick={() => setActiveTab('Activity Feed')}>
                    <Bell size={16} /> Open Activity Feed
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Live Disasters' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              {(events.length ? events : [{ disaster_id: 0, event_name: 'No events available', location: '', disaster_type: '', status: 'idle', severity_level: '' }]).map((event) => (
                <div
                  key={event.disaster_id}
                  className="glass-panel"
                  style={{ padding: '1.25rem', borderLeft: `4px solid ${event.severity_level === 'Critical' ? 'var(--status-critical)' : event.severity_level === 'High' ? 'var(--status-high)' : 'var(--status-medium)'}` }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                    <div>
                      <h3 style={{ marginBottom: '0.35rem' }}>{event.event_name}</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{event.location} · {event.disaster_type}</p>
                    </div>
                    <div>{renderStatusBadge(event.status?.toLowerCase() || 'idle')}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Upload & Analyze' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="glass-panel">
                  <h3>Event selection</h3>
                  <select className="input-field" value={selectedEvent || ''} onChange={(e) => setSelectedEvent(Number(e.target.value))}>
                    {events.map((event) => (
                      <option key={event.disaster_id} value={event.disaster_id}>{event.event_name}</option>
                    ))}
                  </select>
                  <p style={{ marginTop: '0.75rem', color: 'var(--text-secondary)' }}>
                    Choose the event and upload a single imagery package to trigger analysis automatically.
                  </p>
                </div>

                <div className="glass-panel" style={{ display: 'grid', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <h3>Upload status</h3>
                      {renderStatusBadge(uploadStatus === 'uploading' ? 'running' : uploadStatus === 'complete' ? 'complete' : uploadStatus === 'failed' ? 'failed' : 'idle')}
                    </div>
                    <div style={{ marginBottom: '0.75rem' }}>
                      {renderProgressBar(uploadProgress)}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <span>{selectedFile ? selectedFile.name : 'No file selected'}</span>
                      <span>{uploadTimestamp ? `Uploaded ${uploadTimestamp.toLocaleTimeString()}` : 'Awaiting upload'}</span>
                    </div>
                  </div>
                  <button className={`btn ${uploadStatus === 'failed' ? 'btn-outline' : 'btn-primary'}`} onClick={handleUpload} disabled={!selectedEvent || !selectedFile || uploadStatus === 'uploading'}>
                    <UploadCloud size={16} /> 
                    {uploadStatus === 'uploading' ? 'Uploading...' : 
                     uploadStatus === 'failed' ? 'Retry Upload' : 
                     'Upload & Analyze'}
                  </button>
                </div>
              </div>

              <div className="glass-panel" style={{ display: 'grid', gap: '1rem', minHeight: '260px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4>{fileType === 'image' ? 'Disaster imagery' : 'Metadata package'}</h4>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                      Upload your pre/post event imagery or metadata file to power the automated reporting pipeline.
                    </p>
                  </div>
                  {selectedFile && (
                    <button onClick={() => setSelectedFile(null)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', border: 'none', background: 'transparent', color: 'var(--accent-primary)', cursor: 'pointer' }}>
                      <X size={16} /> Remove
                    </button>
                  )}
                </div>

                {selectedFile ? (
                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    <div style={{ width: '100%', height: '220px', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                      <img src={selectedFile.preview} alt="Selected upload" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{selectedFile.name}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{selectedFile.sizeMB} MB</span>
                    </div>
                  </div>
                ) : (
                  <label htmlFor="file-upload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', minHeight: '220px', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-sm)' }}>
                    <FileImage size={36} color="var(--accent-secondary)" />
                    <span style={{ color: 'var(--text-secondary)' }}>Choose a file to upload</span>
                    <input
                      id="file-upload"
                      type="file"
                      hidden
                      accept={fileType === 'image' ? 'image/*' : '.json,.geojson,.zip'}
                      onChange={handleFileSelect}
                    />
                  </label>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <button type="button" className={fileType === 'image' ? 'btn btn-primary' : 'btn btn-outline'} onClick={() => setFileType('image')}>
                    <UploadCloud size={14} /> Image Upload
                  </button>
                  <button type="button" className={fileType === 'metadata' ? 'btn btn-primary' : 'btn btn-outline'} onClick={() => setFileType('metadata')}>
                    <FileText size={14} /> Metadata Upload
                  </button>
                </div>
              </div>

              <div className="glass-panel" style={{ display: 'grid', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3>Analysis pipeline</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Automated stages run once imagery upload completes.</p>
                  </div>
                  <button className="btn btn-primary" onClick={handleStartAnalysis} disabled={!selectedEvent || uploadStatus !== 'complete' || analysisStatus === 'running'}>
                    <Play size={16} /> {analysisStatus === 'running' ? 'Processing...' : 'Start Analysis'}
                  </button>
                </div>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                    <span>Current stage</span>
                    <span>{analysisStage}</span>
                  </div>
                  {renderProgressBar(analysisProgress)}
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    <span>Elapsed</span>
                    <span>{analysisProgress === 100 ? 'Complete' : `${Math.round((analysisProgress / 100) * 5)} min`}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Results' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                {[
                  { title: 'Buildings analyzed', value: '847' },
                  { title: 'Accuracy', value: '92.4%' },
                  { title: 'Reports ready', value: reports.length.toString() },
                  { title: 'Critical alerts', value: '5' },
                ].map((card) => (
                  <div key={card.title} className="glass-panel" style={{ padding: '1rem' }}>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>{card.title}</p>
                    <strong style={{ fontSize: '1.6rem' }}>{card.value}</strong>
                  </div>
                ))}
              </div>
              <div className="glass-panel" style={{ display: 'grid', gap: '1rem' }}>
                <h3>Latest analysis summary</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Damage classification complete for {eventName}. The system identifies high-risk buildings, generates executive summaries, and prepares reports for review.</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.08)', borderRadius: 'var(--radius-sm)' }}>
                    <strong>Damage map</strong>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Ready to inspect in the global map tab.</p>
                  </div>
                  <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.08)', borderRadius: 'var(--radius-sm)' }}>
                    <strong>Report generation</strong>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>PDF reports and executive summaries are ready for download.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Global Map' && (
            <div style={{ minHeight: '520px', display: 'grid', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ marginBottom: 0 }}>Global disaster coverage</h3>
                  <p style={{ color: 'var(--text-secondary)', marginTop: '0.35rem' }}>View event locations, status, and severity across the globe.</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(120px, 1fr))', gap: '0.75rem', width: 'min(420px, 100%)' }}>
                  <div className="glass-panel" style={{ padding: '0.85rem' }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: '0.45rem' }}>Active events</p>
                    <strong>{events.length}</strong>
                  </div>
                  <div className="glass-panel" style={{ padding: '0.85rem' }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: '0.45rem' }}>Live coverage</p>
                    <strong>{events.filter((event) => event.upload_status === 'Analysis Pending' || event.upload_status === 'Reports Generated').length}</strong>
                  </div>
                  <div className="glass-panel" style={{ padding: '0.85rem' }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: '0.45rem' }}>Reports ready</p>
                    <strong>{reports.length}</strong>
                  </div>
                </div>
              </div>

              <div className="glass-panel" style={{ minHeight: '420px', padding: 0, overflow: 'hidden', borderRadius: 'var(--radius-lg)' }}>
                {eventsWithLocation.length ? (
                  <MapContainer center={mapCenter} zoom={2} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
                    <TileLayer
                      url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    {eventsWithLocation.map((event) => {
                      const severityColor = event.severity_level === 'Critical' ? '#ef4444' : event.severity_level === 'High' ? '#f97316' : event.severity_level === 'Medium' ? '#10b981' : '#60a5fa';
                      return (
                        <Marker key={event.disaster_id} position={[event.latitude, event.longitude]}>
                          <Popup>
                            <div style={{ color: '#111' }}>
                              <h3 style={{ margin: '0 0 6px 0', fontSize: '1rem' }}>{event.event_name}</h3>
                              <p style={{ margin: '0 0 4px 0', fontSize: '0.9rem' }}>{event.location}</p>
                              <p style={{ margin: 0, fontSize: '0.85rem' }}><strong>Status:</strong> {event.upload_status}</p>
                              <p style={{ margin: 0, fontSize: '0.85rem' }}><strong>Severity:</strong> {event.severity_level}</p>
                            </div>
                          </Popup>
                          <Circle center={[event.latitude, event.longitude]} pathOptions={{ color: severityColor, fillColor: severityColor, fillOpacity: 0.2 }} radius={400000} />
                        </Marker>
                      );
                    })}
                  </MapContainer>
                ) : (
                  <div style={{ height: '100%', display: 'grid', placeItems: 'center', padding: '2rem' }}>
                    <Globe2 size={64} color="var(--accent-primary)" />
                    <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>No event location data is available yet. Add an event to see global coverage here.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'Reports' && (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {reports.map((report) => (
                <div key={report.title} className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4>{report.title}</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{report.type} report · {report.date}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <span style={{ color: report.status === 'Published' ? 'var(--status-low)' : 'var(--accent-secondary)', fontWeight: 600 }}>{report.status}</span>
                    <button className="btn btn-outline">Download</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Activity Feed' && (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {(activity.length ? activity : [{ activity_id: 0, activity_type: 'Event', summary: 'No activity available', details: '', created_at: '' }]).map((item) => (
                <div key={item.activity_id} className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.12)', display: 'grid', placeItems: 'center' }}>
                    {item.activity_type === 'Analysis' && <CheckCircle size={18} color="var(--status-low)" />}
                    {item.activity_type === 'Upload' && <UploadCloud size={18} color="var(--accent-primary)" />}
                    {item.activity_type === 'Event' && <Activity size={18} color="var(--accent-secondary)" />}
                    {item.activity_type === 'Alert' && <AlertTriangle size={18} color="var(--status-critical)" />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600 }}>{item.summary}</p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{item.details}</p>
                  </div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{new Date(item.created_at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      {renderToast()}
    </div>
  );
}
