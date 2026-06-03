import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Save, ArrowLeft, MapPin } from 'lucide-react';

export default function NewEvent() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    event_name: '',
    disaster_type: 'Earthquake',
    location: '',
    latitude: '',
    longitude: '',
    event_date: '',
    event_time: '',
    severity_level: 'Medium',
    description: '',
    country: '',
    region: '',
    city: '',
    estimated_affected_population: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        event_name: formData.event_name,
        disaster_type: formData.disaster_type,
        location: formData.location,
        latitude: parseFloat(formData.latitude) || 0,
        longitude: parseFloat(formData.longitude) || 0,
        event_date: formData.event_date,
        event_time: formData.event_time || undefined,
        severity_level: formData.severity_level,
        description: formData.description,
        country: formData.country,
        region: formData.region,
        city: formData.city,
        estimated_affected_population: formData.estimated_affected_population ? parseInt(formData.estimated_affected_population, 10) : undefined,
      };

      const response = await fetch('/api/disasters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to create disaster event');
      }

      navigate('/events');
    } catch (error) {
      console.error('Saving event failed:', error);
      alert('Unable to save the disaster event. Please try again.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link to="/events" className="btn btn-outline" style={{ padding: '0.5rem', borderRadius: '50%' }}>
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h2 style={{ fontSize: '1.5rem' }}>Create New Disaster Event</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Enter the details of the disaster event to start tracking and analysis.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="input-group">
            <label className="input-label">Event Name <span style={{color: 'var(--status-critical)'}}>*</span></label>
            <input required type="text" className="input-field" placeholder="e.g. Oahu Flash Floods" 
              value={formData.event_name} onChange={e => setFormData({...formData, event_name: e.target.value})} />
          </div>
          
          <div className="input-group">
            <label className="input-label">Disaster Type <span style={{color: 'var(--status-critical)'}}>*</span></label>
            <select required className="input-field" value={formData.disaster_type} onChange={e => setFormData({...formData, disaster_type: e.target.value})}>
              <option value="Earthquake">Earthquake</option>
              <option value="Flood">Flood</option>
              <option value="Cyclone">Cyclone</option>
              <option value="Wildfire">Wildfire</option>
              <option value="Tsunami">Tsunami</option>
              <option value="Landslide">Landslide</option>
            </select>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--glass-border)', margin: '0.5rem 0' }}></div>

        <div className="input-group">
          <label className="input-label">Location (General Area) <span style={{color: 'var(--status-critical)'}}>*</span></label>
          <div style={{ display: 'flex', position: 'relative' }}>
            <MapPin size={18} color="var(--text-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input required type="text" className="input-field" style={{ width: '100%', paddingLeft: '2.5rem' }} placeholder="e.g. Hawaii, USA" 
              value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="input-group">
            <label className="input-label">Country</label>
            <input type="text" className="input-field" placeholder="e.g. United States" 
              value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} />
          </div>
          
          <div className="input-group">
            <label className="input-label">Region / State</label>
            <input type="text" className="input-field" placeholder="e.g. Hawaii" 
              value={formData.region} onChange={e => setFormData({...formData, region: e.target.value})} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="input-group">
            <label className="input-label">City</label>
            <input type="text" className="input-field" placeholder="e.g. Honolulu" 
              value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
          </div>
          
          <div className="input-group">
            <label className="input-label">Estimated Affected Population</label>
            <input type="number" className="input-field" placeholder="e.g. 15000" 
              value={formData.estimated_affected_population} onChange={e => setFormData({...formData, estimated_affected_population: e.target.value})} />
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--glass-border)', margin: '0.5rem 0' }}></div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="input-group">
            <label className="input-label">Event Date <span style={{color: 'var(--status-critical)'}}>*</span></label>
            <input required type="date" className="input-field" 
              value={formData.event_date} onChange={e => setFormData({...formData, event_date: e.target.value})} />
          </div>
          
          <div className="input-group">
            <label className="input-label">Event Time</label>
            <input type="time" className="input-field" 
              value={formData.event_time} onChange={e => setFormData({...formData, event_time: e.target.value})} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="input-group">
            <label className="input-label">Latitude <span style={{color: 'var(--status-critical)'}}>*</span></label>
            <input required type="number" step="any" className="input-field" placeholder="e.g. 21.3069" 
              value={formData.latitude} onChange={e => setFormData({...formData, latitude: e.target.value})} />
          </div>
          
          <div className="input-group">
            <label className="input-label">Longitude <span style={{color: 'var(--status-critical)'}}>*</span></label>
            <input required type="number" step="any" className="input-field" placeholder="e.g. -157.8583" 
              value={formData.longitude} onChange={e => setFormData({...formData, longitude: e.target.value})} />
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--glass-border)', margin: '0.5rem 0' }}></div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="input-group">
            <label className="input-label">Severity Level <span style={{color: 'var(--status-critical)'}}>*</span></label>
            <select required className="input-field" value={formData.severity_level} onChange={e => setFormData({...formData, severity_level: e.target.value})}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </div>

        <div className="input-group">
          <label className="input-label">Description / Notes</label>
          <textarea className="input-field" rows="4" placeholder="Add any initial observations or context..." 
            value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/events')}>Cancel</button>
          <button type="submit" className="btn btn-primary"><Save size={18} /> Save Event</button>
        </div>

      </form>
    </div>
  );
}
