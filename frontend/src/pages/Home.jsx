import React, { useState, useEffect } from 'react';
import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8000"; 

const customStyles = `
  :root {
    --deep: #0A1A2F;
    --surface: #102A43;
    --surface-2: #16385A;
    --amber: #F5A623;
    --teal: #2DD4BF;
    --danger: #EF4444;
    --fog: #EAF2F8;
    --fog-dim: #8FA6BD;
  }
  body {
    background: var(--deep);
    color: var(--fog);
    font-family: 'Inter', sans-serif;
  }
  .font-display { font-family: 'Manrope', sans-serif; }
  .font-mono { font-family: 'IBM Plex Mono', monospace; }
  .water-grid {
    background-image: linear-gradient(rgba(45,212,191,0.05) 1px, transparent 1px), 
                      linear-gradient(90deg, rgba(45,212,191,0.05) 1px, transparent 1px);
    background-size: 32px 32px;
  }
  .card-border { border: 1px solid rgba(234,242,248,0.08); }
  
  @keyframes ripple {
    0% { transform: scale(0.8); opacity: 0.8; }
    100% { transform: scale(2.4); opacity: 0; }
  }
  .ripple { animation: ripple 2.4s ease-out infinite; }
  .ripple-2 { animation-delay: 0.8s; }
  .ripple-3 { animation-delay: 1.6s; }
  
  @keyframes rise {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-4px); }
  }
  .rise { animation: rise 3.5s ease-in-out infinite; }
  
  @media (prefers-reduced-motion: reduce) {
    .ripple, .rise { animation: none !important; }
  }
  ::selection { background: var(--amber); color: var(--deep); }
  input, textarea { background: var(--surface); }
  input::placeholder, textarea::placeholder { color: var(--fog-dim); }
`;

const INITIAL_REPORTS = [
  {
    id: 1,
    title: 'Water over MG Road underpass',
    description: 'Knee-deep near the signal, two stalled cars. Avoid until it clears.',
    user: '@arjun_k',
    location: '9.93°N, 76.26°E',
    time: '6 min ago',
    severity: 'Severe',
    color: 'var(--danger)',
    bgColor: 'bg-[var(--danger)]',
  },
  {
    id: 2,
    title: 'Drain backing up near Riverside Colony',
    description: 'Ankle-deep and climbing with the rain. Passable but slow.',
    user: '@meera.p',
    location: '9.94°N, 76.28°E',
    time: '22 min ago',
    severity: 'Rising',
    color: 'var(--amber)',
    bgColor: 'bg-[var(--amber)]',
  },
  {
    id: 3,
    title: 'Cleared up on Chackai Bridge road',
    description: 'Was flooded this morning, mostly drained now. Still slick.',
    user: '@rohit.t',
    location: '9.97°N, 76.29°E',
    time: '1 hr ago',
    severity: 'Receding',
    color: 'var(--teal)',
    bgColor: 'bg-[var(--teal)]',
  },
];

export default function Home() {
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [selectedFile, setSelectedFile] = useState(null); // Fixed missing state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    latitude: '',
    longitude: '',
  });

  // Fetch reports from API on component mount
  const fetchFloodReports = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/get-report/`);
      if (Array.isArray(response.data) && response.data.length > 0) {
        setReports(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch reports from backend:", error);
    }
  };

  useEffect(() => {
    fetchFloodReports();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Create multipart/form-data container
    const formDataPayload = new FormData();
    formDataPayload.append('title', formData.title);
    formDataPayload.append('description', formData.description || '');
    
    if (formData.latitude) formDataPayload.append('latitude', parseFloat(formData.latitude));
    if (formData.longitude) formDataPayload.append('longitude', parseFloat(formData.longitude));

    // Attach File Object if selected
    if (selectedFile) {
      formDataPayload.append('image', selectedFile); 
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/add-report/`, formDataPayload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      alert("Report posted successfully!");
      setFormData({ title: '', description: '', latitude: '', longitude: '' });
      setSelectedFile(null);
      
      // Refresh feed
      fetchFloodReports();
    } catch (error) {
      console.error("Upload error:", error.response?.data || error.message);
      alert("Failed to submit report. See browser console for validation details.");
    }
  };

  return (
    <div className="min-h-screen antialiased bg-[#0A1A2F] text-[#EAF2F8]">
      <style>{customStyles}</style>

      {/* NAV */}
      <header className="sticky top-0 z-50 backdrop-blur bg-[#0A1A2F]/90 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M12 2c3 4 7 8.5 7 12.5A7 7 0 0 1 5 14.5C5 10.5 9 6 12 2Z" fill="#2DD4BF" />
            </svg>
            <span className="font-display font-bold text-lg tracking-tight text-[var(--fog)]">
              FloodWatch
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm text-[var(--fog-dim)] font-medium">
            <a href="#map" className="hover:text-[var(--fog)] transition-colors">
              Live map
            </a>
            <a href="#feed" className="hover:text-[var(--fog)] transition-colors">
              Reports
            </a>
            <a href="#submit" className="hover:text-[var(--fog)] transition-colors">
              Submit a report
            </a>
          </nav>
          <a
            href="#submit"
            className="font-mono text-xs uppercase tracking-wider px-4 py-2 rounded-full bg-[var(--amber)] text-[#2B1A02] font-semibold hover:brightness-110 transition inline-block"
          >
            + New report
          </a>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden water-grid border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-24 grid md:grid-cols-2 gap-14 items-center">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--amber)] mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--amber)]"></span>
              {reports.length + 11} active reports · updated 3 min ago
            </div>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold leading-[1.05] text-[var(--fog)] tracking-tight">
              See the water before you drive into it.
            </h1>
            <p className="mt-6 text-lg text-[var(--fog-dim)] max-w-md leading-relaxed">
              Every pin on this map is a photo, a location, and a timestamp — filed by someone who saw the water rising near them, minutes ago.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-3">
              <a
                href="#submit"
                className="px-6 py-3.5 rounded-lg bg-[var(--amber)] text-[#2B1A02] font-semibold hover:brightness-110 transition text-center"
              >
                Report flooding →
              </a>
              <a
                href="#map"
                className="px-6 py-3.5 rounded-lg card-border text-[var(--fog)] font-semibold hover:bg-[var(--surface)] transition text-center"
              >
                View live map
              </a>
            </div>
          </div>

          {/* Pulse Map SVG */}
          <div className="rounded-2xl card-border bg-[var(--surface)] p-5 md:p-6 shadow-2xl shadow-black/40">
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--fog-dim)]">
                Nearby reports
              </span>
              <span className="font-mono text-xs text-[var(--teal)]">live</span>
            </div>
            <svg viewBox="0 0 400 280" className="w-full h-auto rounded-lg" style={{ background: '#0C2038' }}>
              <g stroke="rgba(234,242,248,0.07)" strokeWidth="1.5">
                <line x1="0" y1="70" x2="400" y2="70" />
                <line x1="0" y1="140" x2="400" y2="140" />
                <line x1="0" y1="210" x2="400" y2="210" />
                <line x1="100" y1="0" x2="100" y2="280" />
                <line x1="200" y1="0" x2="200" y2="280" />
                <line x1="300" y1="0" x2="300" y2="280" />
              </g>
              <g transform="translate(120,110)">
                <circle r="18" fill="none" stroke="#EF4444" strokeWidth="2" className="ripple" />
                <circle r="18" fill="none" stroke="#EF4444" strokeWidth="2" className="ripple ripple-2" />
                <circle r="6" fill="#EF4444" />
              </g>
              <g transform="translate(240,170)" className="rise">
                <circle r="16" fill="none" stroke="#F5A623" strokeWidth="2" className="ripple" />
                <circle r="5" fill="#F5A623" />
              </g>
              <g transform="translate(300,60)">
                <circle r="5" fill="#2DD4BF" />
              </g>
              <g transform="translate(80,220)">
                <circle r="5" fill="#2DD4BF" />
              </g>
            </svg>
            <div className="grid grid-cols-3 gap-2 mt-5 font-mono text-xs">
              <div className="rounded-lg p-2.5 border border-[var(--danger)]/30 bg-[var(--danger)]/10 text-center">
                <div className="text-[var(--danger)] font-medium">3</div>
                <div className="text-[var(--fog-dim)] mt-0.5">Severe</div>
              </div>
              <div className="rounded-lg p-2.5 border border-[var(--amber)]/30 bg-[var(--amber)]/10 text-center">
                <div className="text-[var(--amber)] font-medium">6</div>
                <div className="text-[var(--fog-dim)] mt-0.5">Rising</div>
              </div>
              <div className="rounded-lg p-2.5 border border-[var(--teal)]/30 bg-[var(--teal)]/10 text-center">
                <div className="text-[var(--teal)] font-medium">5</div>
                <div className="text-[var(--fog-dim)] mt-0.5">Receding</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE MAP ANCHOR */}
      <section id="map" className="max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-20">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--teal)]">
              Live map
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-bold mt-2 text-[var(--fog)] tracking-tight">
              Every report, plotted by latitude and longitude
            </h2>
          </div>
        </div>
        <div className="rounded-2xl card-border bg-[var(--surface)] aspect-[16/7] flex items-center justify-center text-[var(--fog-dim)] font-mono text-sm p-4 text-center">
          [ Map view renders FloodReport.latitude / longitude here — e.g. Leaflet or Mapbox GL ]
        </div>
      </section>

      {/* FEED */}
      <section id="feed" className="border-y border-white/5 bg-[var(--surface)]/30">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-20">
          <span className="font-mono text-xs uppercase tracking-widest text-[var(--amber)]">
            Reports
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-bold mt-2 text-[var(--fog)] tracking-tight mb-10">
            Filed by people nearby
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {reports.map((report) => (
              <article
                key={report.id}
                className="rounded-xl card-border bg-[var(--surface)] overflow-hidden hover:bg-[var(--surface-2)] transition-colors"
              >
                <div className="aspect-[4/3] bg-[#0C2038] flex items-center justify-center text-[var(--fog-dim)] font-mono text-xs">
                  {report.image ? (
                    <img 
                      src={report.image.startsWith('http') ? report.image : `${API_BASE_URL}${report.image}`} 
                      alt={report.title} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    'No Image Uploaded'
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`w-2 h-2 rounded-full ${report.bgColor || 'bg-[var(--amber)]'}`}></span>
                    <span
                      className="font-mono text-xs uppercase tracking-wider"
                      style={{ color: report.color || 'var(--amber)' }}
                    >
                      {report.severity || 'Reported'}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-[var(--fog)]">{report.title}</h3>
                  <p className="mt-1.5 text-sm text-[var(--fog-dim)] leading-relaxed">
                    {report.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between font-mono text-xs text-[var(--fog-dim)]">
                    <span>{report.user || '@anonymous'}</span>
                    <span>{report.latitude && report.longitude ? `${report.latitude}°N, ${report.longitude}°E` : report.location}</span>
                  </div>
                  <div className="mt-1 font-mono text-xs text-[var(--fog-dim)]">{report.time || 'Recently'}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SUBMIT FORM */}
      <section id="submit" className="max-w-3xl mx-auto px-6 md:px-10 py-20 md:py-28">
        <span className="font-mono text-xs uppercase tracking-widest text-[var(--amber)]">
          Submit a report
        </span>
        <h2 className="font-display text-3xl md:text-4xl font-bold mt-3 text-[var(--fog)] tracking-tight">
          What are you seeing right now?
        </h2>
        <p className="mt-3 text-[var(--fog-dim)] leading-relaxed">
          Takes under a minute. Your report goes live on the map immediately.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          <div>
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--fog-dim)]">
              Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="e.g. Water over MG Road underpass"
              className="mt-2 w-full px-4 py-3 rounded-lg card-border text-[var(--fog)] focus:outline-none focus:ring-2 focus:ring-[var(--amber)]"
              required
            />
          </div>

          <div>
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--fog-dim)]">
              Description
            </label>
            <textarea
              rows="4"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="How deep is it? Is it rising or draining? Anything blocked?"
              className="mt-2 w-full px-4 py-3 rounded-lg card-border text-[var(--fog)] focus:outline-none focus:ring-2 focus:ring-[var(--amber)] resize-none"
            ></textarea>
          </div>

          <div>
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--fog-dim)]">
              Upload Photo
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="mt-2 block w-full text-sm text-[var(--fog-dim)] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[var(--surface-2)] file:text-[var(--fog)] hover:file:bg-[var(--amber)] hover:file:text-[#2B1A02] transition cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--fog-dim)]">
                Latitude
              </label>
              <input
                type="text"
                name="latitude"
                value={formData.latitude}
                onChange={handleInputChange}
                placeholder="9.9312"
                className="mt-2 w-full px-4 py-3 rounded-lg card-border text-[var(--fog)] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[var(--amber)]"
              />
            </div>
            <div>
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--fog-dim)]">
                Longitude
              </label>
              <input
                type="text"
                name="longitude"
                value={formData.longitude}
                onChange={handleInputChange}
                placeholder="76.2673"
                className="mt-2 w-full px-4 py-3 rounded-lg card-border text-[var(--fog)] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[var(--amber)]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-lg bg-[var(--amber)] text-[#2B1A02] font-semibold hover:brightness-110 transition cursor-pointer"
          >
            Post report
          </button>
          <p className="text-center font-mono text-xs text-[var(--fog-dim)]">
            Posted as your logged-in account · visible to everyone nearby
          </p>
        </form>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2c3 4 7 8.5 7 12.5A7 7 0 0 1 5 14.5C5 10.5 9 6 12 2Z" fill="#2DD4BF" />
            </svg>
            <span className="font-display font-bold text-[var(--fog)]">FloodWatch</span>
          </div>
          <p className="font-mono text-xs text-[var(--fog-dim)]">
            © 2026 FloodWatch · Report it. Route around it.
          </p>
        </div>
      </footer>
    </div>
  );
}