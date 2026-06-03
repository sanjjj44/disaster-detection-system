import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import { Search, Filter, Plus, Activity, Zap, Droplet, Building, ShieldAlert } from 'lucide-react';
import L from 'leaflet';

// Fix for default marker icons in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Mock Data
const infrastructure = [
  { id: 1, name: 'St. Jude General Hospital', type: 'Hospital', lat: 21.3069, lng: -157.8583, status: 'Minor', color: '#eab308' },
  { id: 2, name: 'Honolulu Power Substation', type: 'Power', lat: 21.3120, lng: -157.8650, status: 'Critical', color: '#ef4444' },
  { id: 3, name: 'Waikiki Elementary School', type: 'School', lat: 21.2790, lng: -157.8180, status: 'No Damage', color: '#10b981' },
  { id: 4, name: 'Main Water Treatment Plant', type: 'Water', lat: 21.3250, lng: -157.8700, status: 'Major', color: '#f97316' },
];

export default function Infrastructure() {
  const [activeFilter, setActiveFilter] = useState('All');

  const getIconForType = (type) => {
    switch(type) {
      case 'Hospital': return <Activity size={16} />;
      case 'Power': return <Zap size={16} />;
      case 'Water': return <Droplet size={16} />;
      default: return <Building size={16} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: 'calc(100vh - 120px)' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Critical Infrastructure</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Monitor and assess damage to critical facilities.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-primary"><Plus size={18} /> Add Facility</button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ display: 'flex', gap: '1.5rem', flex: 1, overflow: 'hidden' }}>
        
        {/* Left Sidebar - List */}
        <div className="glass-panel" style={{ width: '350px', display: 'flex', flexDirection: 'column', padding: '1rem', overflow: 'hidden' }}>
          <div className="input-group" style={{ marginBottom: '1rem', flexDirection: 'row', alignItems: 'center', background: 'rgba(11, 14, 20, 0.6)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-sm)', padding: '0 0.75rem' }}>
            <Search size={16} color="var(--text-secondary)" />
            <input type="text" placeholder="Search facilities..." style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', padding: '0.75rem', flex: 1, outline: 'none', fontSize: '0.875rem' }} />
            <Filter size={16} color="var(--text-secondary)" style={{ cursor: 'pointer' }} />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
            {['All', 'Hospital', 'Power', 'Water', 'School'].map(filter => (
              <button 
                key={filter} 
                onClick={() => setActiveFilter(filter)}
                style={{ background: activeFilter === filter ? 'rgba(59, 130, 246, 0.2)' : 'transparent', border: `1px solid ${activeFilter === filter ? 'var(--accent-primary)' : 'var(--glass-border)'}`, color: activeFilter === filter ? 'var(--accent-primary)' : 'var(--text-secondary)', padding: '0.25rem 0.75rem', borderRadius: '12px', fontSize: '0.75rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                {filter}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingRight: '0.5rem' }}>
            {infrastructure.filter(i => activeFilter === 'All' || i.type === activeFilter).map(facility => (
              <div key={facility.id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-sm)', padding: '1rem', cursor: 'pointer', transition: 'background var(--transition-fast)' }} onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <h4 style={{ fontWeight: 600, fontSize: '0.9rem' }}>{facility.name}</h4>
                  {facility.status === 'Critical' && <ShieldAlert size={16} color="var(--status-critical)" />}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                  {getIconForType(facility.type)} {facility.type}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: facility.color }}></span>
                  <span style={{ fontSize: '0.8rem', color: facility.color, fontWeight: 500 }}>{facility.status} Damage</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side - Map */}
        <div className="glass-panel" style={{ flex: 1, padding: 0, overflow: 'hidden', borderRadius: 'var(--radius-md)' }}>
          <MapContainer center={[21.3069, -157.8583]} zoom={13} style={{ height: '100%', width: '100%' }}>
            {/* Dark theme map tiles */}
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
            
            {infrastructure.map(facility => (
              <div key={facility.id}>
                <Marker position={[facility.lat, facility.lng]}>
                  <Popup>
                    <div style={{ color: '#000' }}>
                      <h3 style={{ margin: '0 0 5px 0', fontSize: '14px' }}>{facility.name}</h3>
                      <p style={{ margin: '0 0 5px 0', fontSize: '12px' }}>Type: {facility.type}</p>
                      <p style={{ margin: 0, fontSize: '12px', color: facility.color, fontWeight: 'bold' }}>Status: {facility.status} Damage</p>
                    </div>
                  </Popup>
                </Marker>
                {facility.status !== 'No Damage' && (
                  <Circle 
                    center={[facility.lat, facility.lng]} 
                    pathOptions={{ color: facility.color, fillColor: facility.color, fillOpacity: 0.2 }} 
                    radius={400} 
                  />
                )}
              </div>
            ))}
          </MapContainer>
        </div>

      </div>
    </div>
  );
}
