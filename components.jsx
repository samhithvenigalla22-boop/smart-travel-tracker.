import { Component, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSun, FiMoon, FiCompass, FiMenu, FiX, FiSearch, FiMapPin } from 'react-icons/fi';
import { MapContainer, TileLayer, Marker, Circle, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useTheme, useOnlineStatus, useLocationCtx, useSettings } from './context.jsx';

// ===== Error Boundary =====
export class ErrorBoundary extends Component {
  state = { hasError: false, error: null };
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(e, i) { console.error(e, i); }
  render() {
    if (this.state.hasError) return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="glass p-8 rounded-3xl max-w-md text-center">
          <h2 className="text-2xl font-bold text-gradient mb-2">Something went wrong</h2>
          <p className="text-sm opacity-70 mb-4">{String(this.state.error?.message || this.state.error)}</p>
          <button onClick={() => location.reload()} className="px-5 py-2 rounded-xl bg-brand-600 text-white">Reload</button>
        </div>
      </div>
    );
    return this.props.children;
  }
}

// ===== UI primitives =====
export function GlassCard({ children, className = '', delay = 0, hover = true, ...rest }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay }}
      whileHover={hover ? { y: -3 } : undefined}
      className={`glass rounded-3xl p-5 transition-shadow hover:shadow-2xl ${className}`} {...rest}
    >
      {children}
    </motion.div>
  );
}

const btnVariants = {
  primary: 'bg-gradient-to-r from-brand-500 to-purple-500 text-white shadow-lg shadow-brand-500/30',
  ghost: 'bg-white/10 dark:bg-white/5 border border-white/20',
  danger: 'bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-lg shadow-rose-500/30',
  success: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30'
};
export function Button({ children, variant = 'primary', className = '', icon: Icon, ...rest }) {
  return (
    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-medium ${btnVariants[variant]} ${className}`} {...rest}>
      {Icon && <Icon className="text-lg" />}{children}
    </motion.button>
  );
}

export function Loader({ fullscreen = false, label = 'Loading…' }) {
  const c = (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-16 h-16">
        <motion.div className="absolute inset-0 rounded-full border-4 border-brand-500/30 border-t-brand-500" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} />
        <motion.div className="absolute inset-2 rounded-full border-4 border-purple-500/30 border-b-purple-500" animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }} />
      </div>
      <p className="text-sm opacity-70">{label}</p>
    </div>
  );
  return fullscreen ? <div className="min-h-[60vh] flex items-center justify-center">{c}</div> : c;
}

export const Skeleton = ({ className = '' }) => <div className={`shimmer rounded-xl bg-white/10 ${className}`} />;

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer">
      {label && <span className="text-sm opacity-80">{label}</span>}
      <button type="button" onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full transition-colors relative ${checked ? 'bg-brand-500' : 'bg-slate-400/40'}`}>
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </button>
    </label>
  );
}

export function PageTransition({ children, className = '' }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: 'easeOut' }} className={className}>
      {children}
    </motion.div>
  );
}

// ===== Navbar =====
const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/history',   label: 'History'   },
  { to: '/settings',  label: 'Settings'  },
  { to: '/profile',   label: 'Profile'   },
  { to: '/sos',       label: 'SOS'       }
];
export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const online = useOnlineStatus();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3">
      <nav className="glass rounded-2xl px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center text-white">
            <FiCompass />
          </motion.div>
          <span className="font-display font-bold text-lg">Smart<span className="text-gradient"> Travel</span></span>
        </Link>
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(l => (
            <NavLink key={l.to} to={l.to}
              className={({ isActive }) => `px-3 py-1.5 text-sm rounded-lg transition-colors ${isActive ? 'bg-brand-500/15 text-brand-600 dark:text-brand-400' : 'hover:bg-white/10'}`}>
              {l.label}
            </NavLink>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className={`hidden sm:inline-flex w-2 h-2 rounded-full ${online ? 'bg-emerald-500' : 'bg-rose-500'}`} title={online ? 'Online' : 'Offline'} />
          <button onClick={toggleTheme} className="p-2 rounded-xl bg-white/10 hover:bg-white/20" aria-label="Toggle theme">
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>
          <button onClick={() => setOpen(v => !v)} className="md:hidden p-2 rounded-xl bg-white/10">
            {open ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </nav>
      {open && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="md:hidden glass mt-2 rounded-2xl p-2 grid gap-1">
          {NAV_LINKS.map(l => (
            <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)}
              className={({ isActive }) => `px-3 py-2 rounded-lg text-sm ${isActive ? 'bg-brand-500/15 text-brand-600' : 'hover:bg-white/10'}`}>
              {l.label}
            </NavLink>
          ))}
        </motion.div>
      )}
    </header>
  );
}

// ===== Map =====
const userIcon = L.divIcon({
  className: '',
  html: `<div style="width:18px;height:18px;border-radius:9999px;background:#3279ff;box-shadow:0 0 0 6px rgba(50,121,255,0.25), 0 0 0 14px rgba(50,121,255,0.12)"></div>`,
  iconSize: [18, 18], iconAnchor: [9, 9]
});
const destIcon = L.divIcon({
  className: '',
  html: `<div style="width:34px;height:34px;border-radius:9999px;background:linear-gradient(135deg,#a855f7,#ec4899);box-shadow:0 6px 16px rgba(168,85,247,0.5);display:flex;align-items:center;justify-content:center;color:white;font-size:18px">📍</div>`,
  iconSize: [34, 34], iconAnchor: [17, 17]
});

function ClickHandler({ onPick }) {
  useMapEvents({ click: e => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}
function Recenter({ coords, follow }) {
  const map = useMap();
  useState(); // no-op
  if (coords && follow) { try { map.setView([coords.lat, coords.lng], map.getZoom(), { animate: true }); } catch {} }
  return null;
}

export function MapView({ className = '' }) {
  const { geo, destination, setDestination, path } = useLocationCtx();
  const { settings } = useSettings();
  const center = geo.coords || { lat: 20, lng: 0 };

  return (
    <div className={`overflow-hidden rounded-3xl border border-white/10 ${className}`}>
      <MapContainer center={[center.lat, center.lng]} zoom={geo.coords ? 15 : 3} scrollWheelZoom style={{ height: '100%', width: '100%', minHeight: 380 }}>
        <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <ClickHandler onPick={setDestination} />
        <Recenter coords={geo.coords} follow={settings.followUser} />
        {geo.coords && <Marker position={[geo.coords.lat, geo.coords.lng]} icon={userIcon} />}
        {destination && (
          <>
            <Marker position={[destination.lat, destination.lng]} icon={destIcon} />
            <Circle center={[destination.lat, destination.lng]} radius={settings.radius}
              pathOptions={{ color: '#a855f7', weight: 2, fillColor: '#a855f7', fillOpacity: 0.12 }} />
            {geo.coords && (
              <Polyline positions={[[geo.coords.lat, geo.coords.lng], [destination.lat, destination.lng]]}
                pathOptions={{ color: '#3279ff', weight: 4, opacity: 0.8, dashArray: '8 8' }} />
            )}
          </>
        )}
        {path.length > 1 && (
          <Polyline positions={path.map(p => [p.lat, p.lng])} pathOptions={{ color: '#10b981', weight: 4, opacity: 0.7 }} />
        )}
      </MapContainer>
    </div>
  );
}

// ===== Search box (Nominatim) =====
export function SearchBox() {
  const { setDestination, clearDestination, destination } = useLocationCtx();
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const search = async e => {
    e?.preventDefault();
    if (!q.trim()) return;
    setLoading(true);
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(q)}`);
      setResults(await r.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const pick = r => {
    setDestination({ lat: parseFloat(r.lat), lng: parseFloat(r.lon), label: r.display_name });
    setResults([]);
    setQ(r.display_name.split(',').slice(0, 2).join(','));
  };

  return (
    <div className="relative">
      <form onSubmit={search} className="flex items-center gap-2">
        <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-white/40 dark:bg-white/5 border border-white/20">
          <FiSearch className="opacity-60" />
          <input type="text" placeholder="Search a destination…" className="flex-1 bg-transparent outline-none text-sm"
            value={q} onChange={e => setQ(e.target.value)} />
          {q && <button type="button" onClick={() => { setQ(''); setResults([]); }} className="opacity-60 hover:opacity-100"><FiX /></button>}
        </div>
        <button type="submit" disabled={loading} className="px-4 py-2 rounded-xl bg-brand-500 text-white text-sm">{loading ? '…' : 'Go'}</button>
      </form>
      {results.length > 0 && (
        <div className="absolute z-30 mt-2 w-full glass rounded-2xl p-2 max-h-72 overflow-auto">
          {results.map(r => (
            <button key={r.place_id} onClick={() => pick(r)} className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 flex gap-2">
              <FiMapPin className="mt-1 text-brand-500" />
              <span className="text-sm">{r.display_name}</span>
            </button>
          ))}
        </div>
      )}
      {destination && (
        <div className="mt-2 flex items-center justify-between text-xs opacity-70">
          <span>📍 {destination.label || `${destination.lat.toFixed(4)}, ${destination.lng.toFixed(4)}`}</span>
          <button onClick={clearDestination} className="text-rose-500 hover:underline">Clear</button>
        </div>
      )}
    </div>
  );
}