import { useState, useEffect } from 'react';
import { Terminal, Activity, Server, Database, RefreshCw, AlertCircle, CheckCircle, Info } from 'lucide-react';

export default function Logs() {
  const initialLogs = [
    { id: 1, time: '2026-06-01 10:14:22', type: 'INFO', module: 'System', message: 'System startup sequence initiated.' },
    { id: 2, time: '2026-06-01 10:14:25', type: 'SUCCESS', module: 'Database', message: 'Connected to PostgreSQL database successfully.' },
    { id: 3, time: '2026-06-01 10:15:01', type: 'INFO', module: 'Auth', message: 'User Jane Doe (Analyst) logged in.' },
    { id: 4, time: '2026-06-01 10:20:12', type: 'INFO', module: 'ImageProcessor', message: 'Started preprocessing for DIS-001 (Oahu).' },
    { id: 5, time: '2026-06-01 10:21:45', type: 'WARNING', module: 'GPU_Node_1', message: 'VRAM usage exceeded 85%. Throttling secondary tasks.' },
    { id: 6, time: '2026-06-01 10:25:30', type: 'ERROR', module: 'API_Gateway', message: 'Failed to fetch weather data for Tokyo region. Timeout.' },
    { id: 7, time: '2026-06-01 10:30:00', type: 'SUCCESS', module: 'Analyzer', message: 'Analysis completed for DIS-001. Accuracy: 92.4%.' },
  ];

  const [logs, setLogs] = useState(initialLogs);
  const [isLive, setIsLive] = useState(true);

  useEffect(() => {
    if (isLive) {
      const interval = setInterval(() => {
        const newLog = {
          id: Date.now(),
          time: new Date().toISOString().replace('T', ' ').substring(0, 19),
          type: 'INFO',
          module: 'Heartbeat',
          message: `System health check passed. Active workers: 4.`
        };
        setLogs(prev => [...prev, newLog]);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isLive]);

  const getLogColor = (type) => {
    switch(type) {
      case 'INFO': return 'var(--accent-primary)';
      case 'SUCCESS': return 'var(--status-low)';
      case 'WARNING': return 'var(--status-medium)';
      case 'ERROR': return 'var(--status-critical)';
      default: return 'var(--text-secondary)';
    }
  };

  const getLogIcon = (type) => {
    switch(type) {
      case 'INFO': return <Info size={16} color="var(--accent-primary)" />;
      case 'SUCCESS': return <CheckCircle size={16} color="var(--status-low)" />;
      case 'WARNING': return <AlertCircle size={16} color="var(--status-medium)" />;
      case 'ERROR': return <AlertCircle size={16} color="var(--status-critical)" />;
      default: return <Info size={16} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', height: 'calc(100vh - 120px)' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>System Logs & Monitoring</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Real-time terminal output and hardware monitoring.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: isLive ? 'var(--status-low)' : 'var(--text-secondary)', cursor: 'pointer', fontWeight: 500 }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: isLive ? 'var(--status-low)' : 'var(--text-secondary)', boxShadow: isLive ? '0 0 8px var(--status-low)' : 'none' }}></div>
            Live Monitoring
            <input type="checkbox" hidden checked={isLive} onChange={() => setIsLive(!isLive)} />
          </label>
          <button className="btn btn-outline" style={{ padding: '0.5rem 1rem' }} onClick={() => setLogs([])}>Clear Logs</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '1.5rem', flex: 1, minHeight: 0 }}>
        
        {/* Hardware Monitoring Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', overflowY: 'auto' }}>
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Server size={18} color="var(--accent-primary)" /> Server Load
            </h3>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>CPU (32 Cores)</span>
                <span style={{ fontWeight: 600 }}>42%</span>
              </div>
              <div style={{ height: '6px', background: 'var(--bg-tertiary)', borderRadius: '3px' }}><div style={{ width: '42%', height: '100%', background: 'var(--accent-primary)' }}></div></div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>RAM (128 GB)</span>
                <span style={{ fontWeight: 600 }}>68%</span>
              </div>
              <div style={{ height: '6px', background: 'var(--bg-tertiary)', borderRadius: '3px' }}><div style={{ width: '68%', height: '100%', background: 'var(--status-medium)' }}></div></div>
            </div>
          </div>

          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Activity size={18} color="var(--accent-secondary)" /> GPU Cluster
            </h3>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Node 1 (A100)</span>
                <span style={{ fontWeight: 600, color: 'var(--status-critical)' }}>92%</span>
              </div>
              <div style={{ height: '6px', background: 'var(--bg-tertiary)', borderRadius: '3px' }}><div style={{ width: '92%', height: '100%', background: 'var(--status-critical)' }}></div></div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Node 2 (A100)</span>
                <span style={{ fontWeight: 600 }}>14%</span>
              </div>
              <div style={{ height: '6px', background: 'var(--bg-tertiary)', borderRadius: '3px' }}><div style={{ width: '14%', height: '100%', background: 'var(--accent-secondary)' }}></div></div>
            </div>
          </div>

          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Database size={18} color="var(--status-low)" /> Database
            </h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Status</span>
              <span style={{ color: 'var(--status-low)', fontWeight: 600 }}>Healthy</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Connections</span>
              <span>124 / 500</span>
            </div>
          </div>
        </div>

        {/* Terminal Logs */}
        <div className="glass-panel" style={{ padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#090a0f' }}>
          <div style={{ padding: '0.75rem 1.5rem', background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Terminal size={18} color="var(--text-secondary)" />
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>system_console.log</span>
            {isLive && <RefreshCw size={14} color="var(--status-low)" style={{ marginLeft: 'auto', animation: 'spin 2s linear infinite' }} />}
          </div>
          
          <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontFamily: 'monospace', fontSize: '0.85rem' }}>
            {logs.map((log) => (
              <div key={log.id} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>[{log.time}]</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', width: '80px', color: getLogColor(log.type), fontWeight: 'bold' }}>
                  {getLogIcon(log.type)} {log.type}
                </span>
                <span style={{ color: '#8b5cf6', width: '120px' }}>[{log.module}]</span>
                <span style={{ color: log.type === 'ERROR' ? 'var(--status-critical)' : 'var(--text-primary)', wordBreak: 'break-all' }}>{log.message}</span>
              </div>
            ))}
            <div id="log-end"></div>
          </div>
        </div>

      </div>

      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
