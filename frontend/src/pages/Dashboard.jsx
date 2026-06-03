import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Activity, AlertTriangle, Building, ShieldAlert,
  TrendingUp, TrendingDown, Search, Filter, Play,
  FileText, Globe2, Eye, MapPin, Map as MapIcon, RefreshCw, Plus
} from 'lucide-react';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');
  const [filterSeverity, setFilterSeverity] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [stats, setStats] = useState({ total: 0, ongoing: 0, analyzed: 0, alerts: 0 });
  const [activity, setActivity] = useState([]);
  const wsRef = useRef(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [eventsRes, reportsRes, activityRes] = await Promise.all([
        fetch('/api/disasters'),
        fetch('/api/reports'),
        fetch('/api/activity')
      ]);

      const eventsData = await eventsRes.json();
      const reportsData = await reportsRes.json();
      const activityData = await activityRes.json();

      setEvents(eventsData);
      setReports(reportsData.slice(0, 5));
      setActivity(activityData.slice(0, 5));

      setStats({
        total: eventsData.length,
        ongoing: eventsData.filter(e => e.status === 'Ongoing' || e.status === 'Monitoring').length,
        analyzed: 14250, // Mocked overall
        alerts: eventsData.filter(e => e.severity_level === 'Critical').length
      });
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();

    wsRef.current = new WebSocket('ws://localhost:8000/ws/notifications');
    wsRef.current.onmessage = (event) => {
      const payload = JSON.parse(event.data);
      if (['analysis_update', 'upload_update', 'analysis_complete', 'upload_complete', 'report_uploaded'].includes(payload.type)) {
        fetchDashboardData();
      }
    };

    return () => wsRef.current?.close();
  }, [fetchDashboardData]);

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'Critical': return 'var(--status-critical)';
      case 'High': return 'var(--status-high)';
      case 'Medium': return 'var(--status-medium)';
      case 'Low': return 'var(--status-low)';
      default: return 'var(--text-secondary)';
    }
  };

  const filteredEvents = events.filter(e => {
    const matchType = filterType === 'All' || e.disaster_type === filterType;
    const matchSeverity = filterSeverity === 'All' || e.severity_level === filterSeverity;
    const matchSearch = e.event_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        e.location?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchType && matchSeverity && matchSearch;
  });

  const eventsWithLocation = filteredEvents.filter((event) => event.latitude && event.longitude);
  const mapCenter = eventsWithLocation.length ? [eventsWithLocation[0].latitude, eventsWithLocation[0].longitude] : [20, 0];

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          {[1,2,3,4].map(i => <div key={i} className="glass-panel" style={{ height: '120px', flex: 1, animation: 'pulse 1.5s infinite' }}></div>)}
        </div>
        <div className="glass-panel" style={{ height: '400px', animation: 'pulse 1.5s infinite' }}></div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header & Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>Unified Intelligence</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Real-time global monitoring, live AI analysis, and aggregated reports. 
            <span style={{ marginLeft: '0.5rem', color: 'var(--accent-secondary)' }}>
              Last updated: {lastUpdated.toLocaleTimeString()}
            </span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div className="input-group" style={{ marginBottom: 0, flexDirection: 'row', alignItems: 'center', background: 'rgba(11, 14, 20, 0.6)', borderRadius: 'var(--radius-sm)', padding: '0 1rem' }}>
            <Search size={18} color="var(--text-secondary)" />
            <input 
              type="text" 
              placeholder="Search location or event..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', padding: '0.75rem', outline: 'none' }} 
            />
          </div>
          <select className="input-field" value={filterType} onChange={e => setFilterType(e.target.value)} style={{ marginBottom: 0 }}>
            <option value="All">All Types</option>
            <option value="Flood">Flood</option>
            <option value="Earthquake">Earthquake</option>
            <option value="Wildfire">Wildfire</option>
            <option value="Cyclone">Cyclone</option>
          </select>
          <select className="input-field" value={filterSeverity} onChange={e => setFilterSeverity(e.target.value)} style={{ marginBottom: 0 }}>
            <option value="All">All Severity</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <Link to="/events/new" className="btn btn-primary"><Plus size={16} /> New Event</Link>
        </div>
      </div>

      {/* Stats */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
        {[
          { title: 'Total Events', value: stats.total, icon: AlertTriangle, color: 'var(--accent-primary)' },
          { title: 'Active / Ongoing', value: stats.ongoing, icon: Activity, color: 'var(--status-high)' },
          { title: 'Buildings Analyzed', value: stats.analyzed.toLocaleString(), icon: Building, color: 'var(--accent-secondary)' },
          { title: 'Critical Alerts', value: stats.alerts, icon: ShieldAlert, color: 'var(--status-critical)' },
        ].map(stat => (
          <div key={stat.title} className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: `rgba(255,255,255,0.05)`, padding: '12px', borderRadius: '12px' }}>
              <stat.icon size={24} color={stat.color} />
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>{stat.title}</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stat.value}</h3>
            </div>
          </div>
        ))}
      </section>

      {/* Main Grid: Map & Timeline */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        
        {/* Global Map */}
        <section className="glass-panel" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden', minHeight: '400px' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Globe2 size={18} color="var(--accent-primary)" />
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Global Overview</h3>
            </div>
          </div>
          <div style={{ flex: 1 }}>
            {eventsWithLocation.length ? (
              <MapContainer center={mapCenter} zoom={3} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                {eventsWithLocation.map((event) => {
                  const severityColor = getSeverityColor(event.severity_level);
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
                      <Circle center={[event.latitude, event.longitude]} pathOptions={{ color: severityColor, fillColor: severityColor, fillOpacity: 0.2 }} radius={200000} />
                    </Marker>
                  );
                })}
              </MapContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'var(--text-secondary)' }}>
                <MapIcon size={48} opacity={0.5} style={{ marginBottom: '1rem' }} />
                <p>No geographic data available matching filters.</p>
              </div>
            )}
          </div>
        </section>

        {/* Real-time Activity Timeline */}
        <section className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '500px', overflowY: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Activity size={18} color="var(--status-low)" />
            <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Live Activity Feed</h3>
          </div>
          {activity.length === 0 ? <p style={{ color: 'var(--text-secondary)' }}>No recent activity.</p> : activity.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '1rem', padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-primary)', marginTop: '0.4rem' }}></div>
              <div>
                <p style={{ fontSize: '0.9rem', fontWeight: 500, margin: '0 0 0.25rem 0' }}>{item.summary}</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0 0 0.25rem 0' }}>{item.details}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{new Date(item.created_at).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </section>
      </div>

      {/* Bottom Grid: Events & Reports */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        
        {/* Recent Events List */}
        <section className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Recent Events</h3>
            <Link to="/events" style={{ fontSize: '0.85rem' }}>View All &rarr;</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {filteredEvents.slice(0, 5).map(event => (
              <div key={event.disaster_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-sm)', borderLeft: `4px solid ${getSeverityColor(event.severity_level)}` }}>
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.25rem' }}>{event.event_name}</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{event.location} &bull; {event.disaster_type}</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                  <span style={{ padding: '0.2rem 0.5rem', borderRadius: '12px', fontSize: '0.7rem', fontWeight: 600, background: `rgba(255,255,255,0.1)`, color: getSeverityColor(event.severity_level) }}>
                    {event.severity_level}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{event.upload_status}</span>
                </div>
              </div>
            ))}
            {filteredEvents.length === 0 && <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>No events found.</p>}
          </div>
        </section>

        {/* Recent Reports */}
        <section className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Latest AI Reports</h3>
            <Link to="/reports" style={{ fontSize: '0.85rem' }}>View Library &rarr;</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {reports.map((report, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <FileText size={20} color="var(--accent-secondary)" />
                  <div>
                    <h4 style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.25rem' }}>{report.report_title}</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{report.report_type} &bull; {new Date(report.generated_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <button className="btn btn-outline" style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem' }}>View</button>
              </div>
            ))}
            {reports.length === 0 && <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>No reports generated yet.</p>}
          </div>
        </section>

      </div>
    </div>
  );
}

