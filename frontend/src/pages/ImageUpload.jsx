import { useState } from 'react';
import { UploadCloud, FileImage, X, CheckCircle, AlertCircle } from 'lucide-react';

function UploadBox({ title, type, image, setImage, extraContent, onFileDrop }) {
  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
      <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{title}</h3>
      
      {extraContent}

      <div 
        onDragOver={e => e.preventDefault()}
        onDrop={e => onFileDrop(e, type)}
        style={{ 
          border: '2px dashed var(--glass-border)', 
          borderRadius: 'var(--radius-md)', 
          padding: '2rem', 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center',
          gap: '1rem',
          textAlign: 'center',
          background: 'rgba(255,255,255,0.02)',
          cursor: 'pointer',
          flex: 1,
          transition: 'all var(--transition-fast)'
        }}
        onClick={() => document.getElementById(`file-upload-${type}`).click()}
      >
        <input 
          type="file" 
          id={`file-upload-${type}`} 
          hidden 
          accept="image/jpeg, image/png, image/tiff" 
          onChange={e => onFileDrop(e, type)}
        />
        
        {!image ? (
          <>
            <UploadCloud size={48} color="var(--accent-primary)" style={{ opacity: 0.8 }} />
            <div>
              <p style={{ fontWeight: 500, marginBottom: '0.25rem' }}>Click or drag image to upload</p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Supports JPG, PNG, TIFF (Max 100MB)</p>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>
            <div style={{ position: 'relative', width: '100%', height: '200px', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
              <img src={image.preview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <button 
                onClick={(e) => { e.stopPropagation(); setImage(null); }}
                style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', background: 'rgba(0,0,0,0.6)', border: 'none', color: 'white', borderRadius: '50%', padding: '0.25rem', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
              <FileImage size={24} color="var(--accent-secondary)" />
              <div style={{ flex: 1, textAlign: 'left', overflow: 'hidden' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: 500, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{image.name}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{image.size} &bull; 1024x1024</p>
              </div>
              <CheckCircle size={20} color="var(--status-low)" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ImageUpload() {
  const [selectedEvent, setSelectedEvent] = useState('');
  const [preImage, setPreImage] = useState(null);
  const [postImage, setPostImage] = useState(null);
  const [postDate, setPostDate] = useState('');
  
  const [uploadStatus, setUploadStatus] = useState('idle'); // idle, uploading, complete

  const mockEvents = [
    { id: 'DIS-001', name: 'Oahu Flash Floods' },
    { id: 'DIS-002', name: 'Magnitude 6.4 Earthquake' },
    { id: 'DIS-003', name: 'California Wildfires' }
  ];

  const handleFileDrop = (e, type) => {
    e.preventDefault();
    const file = e.dataTransfer ? e.dataTransfer.files[0] : e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const imgObj = {
        file,
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
        preview: URL.createObjectURL(file)
      };
      if (type === 'pre') setPreImage(imgObj);
      else setPostImage(imgObj);
    }
  };

  const handleUpload = () => {
    if (!selectedEvent || !preImage || !postImage || !postDate) return;
    
    setUploadStatus('uploading');
    
    // Simulate upload delay
    setTimeout(() => {
      setUploadStatus('complete');
    }, 2500);
  };

  const UploadBox = ({ title, type, image, setImage, extraContent }) => (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
      <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{title}</h3>
      
      {extraContent}

      <div 
        onDragOver={e => e.preventDefault()}
        onDrop={e => handleFileDrop(e, type)}
        style={{ 
          border: '2px dashed var(--glass-border)', 
          borderRadius: 'var(--radius-md)', 
          padding: '2rem', 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center',
          gap: '1rem',
          textAlign: 'center',
          background: 'rgba(255,255,255,0.02)',
          cursor: 'pointer',
          flex: 1,
          transition: 'all var(--transition-fast)'
        }}
        onClick={() => document.getElementById(`file-upload-${type}`).click()}
      >
        <input 
          type="file" 
          id={`file-upload-${type}`} 
          hidden 
          accept="image/jpeg, image/png, image/tiff" 
          onChange={e => handleFileDrop(e, type)}
        />
        
        {!image ? (
          <>
            <UploadCloud size={48} color="var(--accent-primary)" style={{ opacity: 0.8 }} />
            <div>
              <p style={{ fontWeight: 500, marginBottom: '0.25rem' }}>Click or drag image to upload</p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Supports JPG, PNG, TIFF (Max 100MB)</p>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>
            <div style={{ position: 'relative', width: '100%', height: '200px', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
              <img src={image.preview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <button 
                onClick={(e) => { e.stopPropagation(); setImage(null); }}
                style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', background: 'rgba(0,0,0,0.6)', border: 'none', color: 'white', borderRadius: '50%', padding: '0.25rem', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
              <FileImage size={24} color="var(--accent-secondary)" />
              <div style={{ flex: 1, textAlign: 'left', overflow: 'hidden' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: 500, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{image.name}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{image.size} &bull; 1024x1024</p>
              </div>
              <CheckCircle size={20} color="var(--status-low)" />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Upload Satellite Imagery</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Upload pre and post disaster high-resolution satellite imagery for damage analysis.</p>
      </div>

      {uploadStatus === 'complete' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--status-low)', padding: '1rem', borderRadius: 'var(--radius-sm)', color: 'var(--status-low)' }}>
          <CheckCircle size={24} />
          <div>
            <h4 style={{ fontWeight: 600 }}>Upload Completed Successfully!</h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Images have been securely stored and processing has been queued.</p>
          </div>
        </div>
      )}

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="input-group" style={{ marginBottom: 0, maxWidth: '400px' }}>
          <label className="input-label">Select Associated Disaster Event</label>
          <select className="input-field" value={selectedEvent} onChange={e => setSelectedEvent(e.target.value)}>
            <option value="" disabled>-- Select Event --</option>
            {mockEvents.map(event => (
              <option key={event.id} value={event.id}>{event.id}: {event.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', flex: 1 }}>
        <UploadBox 
          title="Pre-Disaster Image" 
          type="pre" 
          image={preImage} 
          setImage={setPreImage} 
          onFileDrop={handleFileDrop}
        />
        
        <UploadBox 
          title="Post-Disaster Image" 
          type="post" 
          image={postImage} 
          setImage={setPostImage} 
          onFileDrop={handleFileDrop}
          extraContent={
            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <label className="input-label" style={{ fontSize: '0.75rem' }}>Image Capture Date <span style={{color: 'var(--status-critical)'}}>*</span></label>
              <input type="date" className="input-field" style={{ padding: '0.5rem' }} value={postDate} onChange={e => setPostDate(e.target.value)} />
            </div>
          }
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button 
          className="btn btn-primary" 
          disabled={!selectedEvent || !preImage || !postImage || !postDate || uploadStatus === 'uploading'}
          style={{ width: '250px', opacity: (!selectedEvent || !preImage || !postImage || !postDate) ? 0.5 : 1 }}
          onClick={handleUpload}
        >
          {uploadStatus === 'uploading' ? 'Uploading & Processing...' : 'Upload Images'}
        </button>
      </div>

    </div>
  );
}
