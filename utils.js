// ===== Constants =====
export const APP_NAME = 'Smart Travel Tracker';
export const RADIUS_MIN = 100;
export const RADIUS_MAX = 5000;
export const RADIUS_DEFAULT = 500;
export const TRAVEL_TIPS = [
  'Keep a portable charger handy for long trips.',
  'Save offline maps before entering low-signal areas.',
  'Hydrate often — even on short rides.',
  'Share your live trip with a trusted contact.',
  'Take breaks every 2 hours while driving.',
  'Carry a small first-aid kit in your bag.',
  'Always have local emergency numbers saved.'
];
export const ALARM_SOUNDS = [
  { id: 'classic', label: 'Classic Beep' },
  { id: 'chime',   label: 'Soft Chime'   },
  { id: 'siren',   label: 'Siren'        }
];

// ===== Geo math =====
export function haversine(a, b) {
  if (!a || !b) return 0;
  const R = 6371000, toRad = d => d * Math.PI / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat/2)**2 + Math.cos(toRad(a.lat))*Math.cos(toRad(b.lat))*Math.sin(dLng/2)**2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export function bearing(a, b) {
  if (!a || !b) return 0;
  const toRad = d => d * Math.PI / 180, toDeg = r => r * 180 / Math.PI;
  const y = Math.sin(toRad(b.lng-a.lng)) * Math.cos(toRad(b.lat));
  const x = Math.cos(toRad(a.lat))*Math.sin(toRad(b.lat)) - Math.sin(toRad(a.lat))*Math.cos(toRad(b.lat))*Math.cos(toRad(b.lng-a.lng));
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

// ===== Formatters =====
export const formatDistance = m => m == null || isNaN(m) ? '—' : m < 1000 ? `${Math.round(m)} m` : `${(m/1000).toFixed(2)} km`;
export const formatSpeed = mps => mps == null || isNaN(mps) ? '0' : (mps * 3.6).toFixed(1);
export const formatDuration = s => {
  if (!s || s < 0) return '—';
  s = Math.round(s);
  const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), sec = s%60;
  return h > 0 ? `${h}h ${m}m` : m > 0 ? `${m}m ${sec}s` : `${sec}s`;
};
export const formatETA = (d, sp) => (!d || !sp || sp < 0.5) ? '—' : formatDuration(d / sp);
export const formatTime = (d = new Date()) => d.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit', second:'2-digit' });
export const formatDate = (d = new Date()) => new Date(d).toLocaleDateString([], { day:'numeric', month:'short', year:'numeric' });
export const compass = deg => ['N','NE','E','SE','S','SW','W','NW'][Math.round(((deg ?? 0) % 360) / 45) % 8];