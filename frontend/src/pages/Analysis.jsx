import { useState, useEffect } from 'react';
import { Play, Settings, Cpu, HardDrive, Download, AlertTriangle, MapPin } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function Analysis() {
  const [stage, setStage] = useState('configure'); // configure, processing, results
  const [progress, setProgress] = useState(0);
  const [processingStage, setProcessingStage] = useState('');

  // Start Analysis Handler
  const handleStartAnalysis = () => {
    setStage('processing');
    setProgress(0);
  };

  // Processing Simulation
  useEffect(() => {
    if (stage === 'processing') {
      const stages = [
        { name: 'Image Preprocessing', time: 2000, target: 15 },
        { name: 'Feature Extraction (MobileNetV3)', time: 3000, target: 35 },
        { name: 'Semantic Segmentation', time: 4000, target: 65 },
        { name: 'Damage Classification', time: 3000, target: 85 },
        { name: 'Entropy-Guided Refinement', time: 2000, target: 95 },
        { name: 'Generating Reports & Maps', time: 1000, target: 100 }
      ];

      let currentStageIdx = 0;
      
      const runStage = () => {
        if (currentStageIdx >= stages.length) {
          setTimeout(() => setStage('results'), 500);
          return;
        }

        const current = stages[currentStageIdx];
        setProcessingStage(current.name);
        
        let localProgress = 0;
        const step = (current.target - localProgress) / (current.time / 100);
        
        const interval = setInterval(() => {
          localProgress += step;
          if (localProgress >= current.target) {
            clearInterval(interval);
            setProgress(current.target);
            currentStageIdx++;
            runStage();
          } else {
            setProgress(Math.floor(localProgress));
          }
        }, 100);
      };
      
      runStage();
    }
  }, [stage]);

  // Recharts Data
  const damageData = [
    { name: 'No Damage', value: 45, color: 'var(--status-low)' },
    { name: 'Minor Damage', value: 123, color: 'var(--status-medium)' },
    { name: 'Major Damage', value: 234, color: 'var(--status-high)' },
    { name: 'Destroyed', value: 445, color: 'var(--status-critical)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Analysis & Damage Detection</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Configure ML parameters and run change detection on satellite imagery.</p>
        </div>
        {stage === 'results' && (
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-outline"><Download size={18} /> Export CSV</button>
            <button className="btn btn-primary"><Download size={18} /> Generate PDF Report</button>
          </div>
        )}
      </div>

      {/* CONFIGURE STAGE */}
      {stage === 'configure' && (
        <div className="glass-panel" style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Settings size={20} color="var(--accent-primary)" /> Configuration Parameters
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div className="input-group">
                <label className="input-label">Disaster Event</label>
                <select className="input-field"><option>Oahu Flash Floods (DIS-001)</option></select>
              </div>
              <div className="input-group">
                <label className="input-label">Processing Priority</label>
                <select className="input-field"><option>High Priority (GPU Cluster A)</option><option>Normal Priority</option></select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div className="input-group">
                <label className="input-label">Pre-Disaster Imagery</label>
                <select className="input-field"><option>Oahu_Pre_May20.tiff</option></select>
              </div>
              <div className="input-group">
                <label className="input-label">Post-Disaster Imagery</label>
                <select className="input-field"><option>Oahu_Post_May28.tiff</option></select>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)' }} />
                <div>
                  <div style={{ fontWeight: 500 }}>Enable RoI Scheduler</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Prioritizes processing near critical infrastructure (hospitals, schools)</div>
                </div>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)' }} />
                <div>
                  <div style={{ fontWeight: 500 }}>Enable Entropy Refinement</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Applies secondary ensemble models to high-uncertainty regions</div>
                </div>
              </label>
            </div>

            <button className="btn btn-primary" style={{ marginTop: '1rem', padding: '1rem' }} onClick={handleStartAnalysis}>
              <Play size={20} /> Start AI Analysis
            </button>
          </div>
        </div>
      )}

      {/* PROCESSING STAGE */}
      {stage === 'processing' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
          <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
            <div style={{ position: 'relative', width: '150px', height: '150px', margin: '0 auto 2rem' }}>
              {/* Circular Progress */}
              <svg viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="50" cy="50" r="45" fill="none" stroke="var(--bg-tertiary)" strokeWidth="8" />
                <circle cx="50" cy="50" r="45" fill="none" stroke="url(#gradient)" strokeWidth="8" strokeDasharray="283" strokeDashoffset={283 - (283 * progress) / 100} style={{ transition: 'stroke-dashoffset 0.1s linear' }} />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="var(--accent-primary)" />
                    <stop offset="100%" stopColor="var(--accent-secondary)" />
                  </linearGradient>
                </defs>
              </svg>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '2rem', fontWeight: 700 }}>
                {progress}%
              </div>
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{processingStage}</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Analyzing 847 buildings across 15 sq km...</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Cpu size={32} color="var(--accent-secondary)" />
              <div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>GPU Cluster Allocation</div>
                <div style={{ fontWeight: 600 }}>NVIDIA A100 (94% Load)</div>
              </div>
            </div>
            <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <HardDrive size={32} color="var(--status-low)" />
              <div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>VRAM Usage</div>
                <div style={{ fontWeight: 600 }}>34.2 GB / 40 GB</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RESULTS STAGE */}
      {stage === 'results' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '1.5rem' }}>
            
            {/* Overview & Metrics */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="glass-panel">
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Damage Distribution</h3>
                <div style={{ height: '200px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={damageData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                        {damageData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                  {damageData.map(d => (
                    <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><span style={{ width: '8px', height: '8px', borderRadius: '50%', background: d.color }}></span> {d.name}</span>
                      <span style={{ fontWeight: 600 }}>{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h3 style={{ fontSize: '1.1rem' }}>Performance Metrics</h3>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Overall Accuracy</span>
                    <span style={{ fontWeight: 600 }}>92.4%</span>
                  </div>
                  <div style={{ height: '4px', background: 'var(--bg-tertiary)', borderRadius: '2px' }}><div style={{ width: '92.4%', height: '100%', background: 'var(--accent-primary)' }}></div></div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Precision (F1-Score)</span>
                    <span style={{ fontWeight: 600 }}>89.8%</span>
                  </div>
                  <div style={{ height: '4px', background: 'var(--bg-tertiary)', borderRadius: '2px' }}><div style={{ width: '89.8%', height: '100%', background: 'var(--accent-secondary)' }}></div></div>
                </div>
              </div>
            </div>

            {/* Map / Visualizer Placeholder */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.1rem' }}>Geospatial Damage Map</h3>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <span style={{ fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--status-critical)' }}><AlertTriangle size={16} /> 3 Critical Infrastructure Alerts</span>
                </div>
              </div>
              <div style={{ flex: 1, background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', minHeight: '400px' }}>
                {/* Mocking a map view with a grid background and some points */}
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
                
                {/* Mock Buildings */}
                <div style={{ position: 'absolute', top: '30%', left: '40%', width: '12px', height: '12px', background: 'var(--status-critical)', borderRadius: '2px', boxShadow: '0 0 10px var(--status-critical)' }}></div>
                <div style={{ position: 'absolute', top: '32%', left: '42%', width: '16px', height: '12px', background: 'var(--status-critical)', borderRadius: '2px', boxShadow: '0 0 10px var(--status-critical)' }}></div>
                <div style={{ position: 'absolute', top: '45%', left: '60%', width: '14px', height: '14px', background: 'var(--status-high)', borderRadius: '2px' }}></div>
                <div style={{ position: 'absolute', top: '20%', left: '70%', width: '10px', height: '10px', background: 'var(--status-low)', borderRadius: '2px' }}></div>
                <div style={{ position: 'absolute', top: '60%', left: '30%', width: '20px', height: '15px', background: 'var(--status-medium)', borderRadius: '2px' }}></div>
                
                {/* Mock Infrastructure */}
                <div style={{ position: 'absolute', top: '30%', left: '41%', padding: '4px 8px', background: 'rgba(0,0,0,0.8)', border: '1px solid var(--glass-border)', borderRadius: '4px', fontSize: '0.75rem', transform: 'translate(-50%, -150%)', whiteSpace: 'nowrap', zIndex: 10 }}>
                  <span style={{ color: 'var(--status-critical)', fontWeight: 'bold' }}>Hospital</span> (Destroyed Buildings Nearby)
                </div>

                <div style={{ zIndex: 1, textAlign: 'center', color: 'var(--text-secondary)' }}>
                  <MapPin size={48} style={{ opacity: 0.2, margin: '0 auto 1rem' }} />
                  <p>Interactive Map Module Loading...</p>
                  <p style={{ fontSize: '0.875rem' }}>(Will integrate Leaflet.js in next phase)</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
