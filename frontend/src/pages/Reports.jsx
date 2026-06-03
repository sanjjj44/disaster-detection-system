import { useState } from 'react';
import { FileText, Download, Share2, Trash2, CheckSquare, Square, Eye, FilePieChart, Map as MapIcon, BarChart } from 'lucide-react';

export default function Reports() {
  const [activeTab, setActiveTab] = useState('list'); // 'list' or 'builder'
  
  // Builder Form State
  const [sections, setSections] = useState({
    stats: true, metrics: true, map: true, infrastructure: false, recommendations: false
  });
  
  const mockReports = [
    { id: 'REP-01', title: 'Oahu Flash Floods Summary', type: 'Executive Summary', disaster: 'Oahu Flash Floods', date: '2026-05-29', author: 'Jane Doe', status: 'Ready' },
    { id: 'REP-02', title: 'Tokyo EQ Infrastructure Impact', type: 'Infrastructure Focus', disaster: 'Magnitude 6.4 Earthquake', date: '2026-05-22', author: 'Jane Doe', status: 'Ready' },
    { id: 'REP-03', title: 'California Wildfires GIS Data', type: 'GeoJSON Export', disaster: 'California Wildfires', date: '2026-05-18', author: 'System Auto', status: 'Ready' },
  ];

  const toggleSection = (key) => setSections({...sections, [key]: !sections[key]});

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Reports & Export</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Generate, view, and export comprehensive damage assessment reports.</p>
        </div>
        
        {/* Tabs */}
        <div style={{ display: 'flex', background: 'var(--bg-secondary)', padding: '0.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border)' }}>
          <button 
            onClick={() => setActiveTab('list')}
            style={{ padding: '0.5rem 1.5rem', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer', fontWeight: 500, transition: 'all var(--transition-fast)', background: activeTab === 'list' ? 'var(--accent-primary)' : 'transparent', color: activeTab === 'list' ? '#fff' : 'var(--text-secondary)' }}
          >
            Generated Reports
          </button>
          <button 
            onClick={() => setActiveTab('builder')}
            style={{ padding: '0.5rem 1.5rem', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer', fontWeight: 500, transition: 'all var(--transition-fast)', background: activeTab === 'builder' ? 'var(--accent-primary)' : 'transparent', color: activeTab === 'builder' ? '#fff' : 'var(--text-secondary)' }}
          >
            Report Builder
          </button>
        </div>
      </div>

      {activeTab === 'list' && (
        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--glass-border)' }}>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Title</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Type</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Disaster Event</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Generated Date</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Author</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.875rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockReports.map((report, index) => (
                <tr key={report.id} style={{ borderBottom: index < mockReports.length - 1 ? '1px solid var(--glass-border)' : 'none', transition: 'background var(--transition-fast)' }} onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <FileText size={18} color="var(--accent-secondary)" /> {report.title}
                    </div>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>
                    <span style={{ padding: '0.25rem 0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>{report.type}</span>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{report.disaster}</td>
                  <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>{report.date}</td>
                  <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>{report.author}</td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      {report.type !== 'GeoJSON Export' && (
                        <button style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }} title="Preview">
                          <Eye size={18} />
                        </button>
                      )}
                      <button style={{ background: 'transparent', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', padding: '4px' }} title="Download">
                        <Download size={18} />
                      </button>
                      <button style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }} title="Share">
                        <Share2 size={18} />
                      </button>
                      <button style={{ background: 'transparent', border: 'none', color: 'var(--status-critical)', cursor: 'pointer', padding: '4px' }} title="Delete">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'builder' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
          
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Configure Report</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div className="input-group">
                <label className="input-label">Disaster Event</label>
                <select className="input-field"><option>Oahu Flash Floods (DIS-001)</option></select>
              </div>
              <div className="input-group">
                <label className="input-label">Analysis Target</label>
                <select className="input-field"><option>Latest Analysis (May 29, 2026)</option></select>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Report Type</label>
              <select className="input-field">
                <option>Executive Summary (1-2 pages)</option>
                <option>Detailed Analysis (5-10 pages)</option>
                <option>Infrastructure Impact Report</option>
                <option>GeoJSON Technical Export</option>
                <option>CSV Data Export</option>
              </select>
            </div>

            <div className="input-group">
              <label className="input-label">Report Title</label>
              <input type="text" className="input-field" defaultValue="Oahu Flash Floods Damage Assessment" />
            </div>

            <div className="input-group">
              <label className="input-label">Description / Executive Notes</label>
              <textarea className="input-field" rows="4" placeholder="Add introductory remarks..."></textarea>
            </div>

            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary"><FileText size={18} /> Generate Report</button>
            </div>
          </div>

          <div className="glass-panel" style={{ height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Include Sections</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { key: 'stats', label: 'Damage Statistics', icon: FilePieChart },
                { key: 'metrics', label: 'Performance Metrics', icon: BarChart },
                { key: 'map', label: 'Damage Map Visualization', icon: MapIcon },
                { key: 'infrastructure', label: 'Infrastructure Analysis', icon: MapIcon },
                { key: 'recommendations', label: 'AI Recommendations', icon: FileText }
              ].map(section => (
                <div 
                  key={section.key}
                  onClick={() => toggleSection(section.key)}
                  style={{ 
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                    padding: '1rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                    background: sections[section.key] ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${sections[section.key] ? 'var(--accent-primary)' : 'var(--glass-border)'}`
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: sections[section.key] ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                    <section.icon size={18} />
                    <span style={{ fontWeight: 500 }}>{section.label}</span>
                  </div>
                  {sections[section.key] ? <CheckSquare size={20} color="var(--accent-primary)" /> : <Square size={20} color="var(--text-secondary)" />}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
