import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { haversine, RADIUS_DEFAULT } from './utils';

// ============== LocalStorage hook ==============
export function useLocalStorage(key, initial) {
  const [v, setV] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : initial; }
    catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }, [key, v]);
  return [v, setV];
}

// ============== Clock ==============
export function useClock(interval = 1000) {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), interval); return () => clearInterval(id); }, [interval]);
  return now;
}

// ============== Online status ==============
export function useOnlineStatus() {
  const [on, setOn] = useState(navigator.onLine);
  useEffect(() => {
    const a = () => setOn(true), b = () => setOn(false);
    window.addEventListener('online', a); window.addEventListener('offline', b);
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b); };
  }, []);
  return on;
}

// ============== Battery ==============
export function useBattery() {
  const [bat, setBat] = useState({ supported: false });
  useEffect(() => {
    if (!navigator.getBattery) return;
    let b;
    const upd = x => setBat({ supported: true, level: x.level, charging: x.charging });
    navigator.getBattery().then(x => { b = x; upd(x); x.addEventListener('levelchange', () => upd(x)); x.addEventListener('chargingchange', () => upd(x)); });
  }, []);
  return bat;
}

// ============== Weather (Open-Meteo, no key) ==============
export function useWeather(coords) {
  const [data, setData] = useState({ loading: false, error: null, current: null });
  useEffect(() => {
    if (!coords) return;
    const ctrl = new AbortController();
    setData(d => ({ ...d, loading: true }));
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&timezone=auto`, { signal: ctrl.signal })
      .then(r => r.json())
      .then(j => setData({ loading: false, error: null, current: j.current }))
      .catch(e => { if (e.name !== 'AbortError') setData({ loading: false, error: e.message, current: null }); });
    return () => ctrl.abort();
  }, [coords?.lat?.toFixed?.(2), coords?.lng?.toFixed?.(2)]);
  return data;
}

// ============== Geolocation ==============
export function useGeolocation({ highAccuracy = true } = {}) {
  const [state, setState] = useState({ coords: null, accuracy: null, speed: 0, heading: null, altitude: null, error: null, isTracking: false });
  const watchId = useRef(null);
  useEffect(() => {
    if (!('geolocation' in navigator)) { setState(s => ({ ...s, error: 'Geolocation not supported.' })); return; }
    const ok = p => {
      const { latitude, longitude, accuracy, speed, heading, altitude } = p.coords;
      setState({ coords: { lat: latitude, lng: longitude }, accuracy, speed: speed ?? 0, heading: heading ?? null, altitude, error: null, isTracking: true });
    };
    const err = e => setState(s => ({ ...s, error: e.message, isTracking: false }));
    watchId.current = navigator.geolocation.watchPosition(ok, err, { enableHighAccuracy: highAccuracy, maximumAge: 1000, timeout: 15000 });
    return () => { if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current); };
  }, [highAccuracy]);
  return state;
}

// ============== Alarm (WebAudio, no asset needed) ==============
export function useAlarm({ sound = 'classic', volume = 0.8, autoRepeat = true } = {}) {
  const ctxRef = useRef(null), oscRef = useRef(null), intRef = useRef(null);
  const [isRinging, setIsRinging] = useState(false);

  const playTone = useCallback(() => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!ctxRef.current) ctxRef.current = new AC();
    const ctx = ctxRef.current;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    const p = ({
      classic: { type:'square',   f1:880, f2:660, d:0.4 },
      chime:   { type:'sine',     f1:660, f2:880, d:0.6 },
      siren:   { type:'sawtooth', f1:440, f2:1100, d:0.8 }
    })[sound] || { type:'square', f1:880, f2:660, d:0.4 };
    osc.type = p.type;
    osc.frequency.setValueAtTime(p.f1, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(p.f2, ctx.currentTime + p.d);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + p.d);
    osc.start(); osc.stop(ctx.currentTime + p.d + 0.05);
    oscRef.current = osc;
  }, [sound, volume]);

  const start = useCallback(() => {
    setIsRinging(true); playTone();
    if (autoRepeat) intRef.current = setInterval(playTone, 1000);
    if ('vibrate' in navigator) navigator.vibrate([400, 200, 400, 200, 400]);
  }, [playTone, autoRepeat]);

  const stop = useCallback(() => {
    setIsRinging(false);
    if (intRef.current) clearInterval(intRef.current);
    intRef.current = null;
    try { oscRef.current?.stop(); } catch {}
    if ('vibrate' in navigator) navigator.vibrate(0);
  }, []);

  const snooze = useCallback((s = 30) => { stop(); setTimeout(start, s * 1000); }, [stop, start]);
  useEffect(() => () => stop(), [stop]);
  return { isRinging, start, stop, snooze };
}

// ============== Theme ==============
const ThemeCtx = createContext();
export const useTheme = () => useContext(ThemeCtx);
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('stt-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); localStorage.setItem('stt-theme', theme); }, [theme]);
  return <ThemeCtx.Provider value={{ theme, toggleTheme: () => setTheme(t => t === 'dark' ? 'light' : 'dark') }}>{children}</ThemeCtx.Provider>;
}

// ============== Settings ==============
const SettingsCtx = createContext();
export const useSettings = () => useContext(SettingsCtx);
const defaultSettings = {
  radius: RADIUS_DEFAULT, unit: 'metric', alarmSound: 'classic', alarmVolume: 0.8,
  vibration: true, notifications: true, autoRepeat: true, snoozeSeconds: 30,
  highAccuracy: true, showWeather: true, followUser: true
};
export function SettingsProvider({ children }) {
  const [settings, setSettings] = useLocalStorage('stt-settings', defaultSettings);
  const update = patch => setSettings(s => ({ ...s, ...patch }));
  const reset = () => setSettings(defaultSettings);
  return <SettingsCtx.Provider value={{ settings, update, reset }}>{children}</SettingsCtx.Provider>;
}

// ============== History + Profile ==============
const HistoryCtx = createContext();
export const useHistory = () => useContext(HistoryCtx);
export function HistoryProvider({ children }) {
  const [history, setHistory] = useLocalStorage('stt-history', []);
  const [profile, setProfile] = useLocalStorage('stt-profile', {
    name: 'Traveler', email: 'traveler@example.com', avatar: '',
    emergencyContact: '', bio: 'On a mission to see the world 🌍'
  });
  const addTrip = trip => setHistory(h => [{ id: crypto.randomUUID(), ...trip }, ...h].slice(0, 100));
  const removeTrip = id => setHistory(h => h.filter(t => t.id !== id));
  const clearHistory = () => setHistory([]);
  return <HistoryCtx.Provider value={{ history, addTrip, removeTrip, clearHistory, profile, setProfile }}>{children}</HistoryCtx.Provider>;
}

// ============== Location (composes geo + tracking + arrival detection) ==============
const LocationCtx = createContext();
export const useLocationCtx = () => useContext(LocationCtx);

export function LocationProvider({ children }) {
  const { settings } = useSettings();
  const { addTrip } = useHistory();
  const geo = useGeolocation({ highAccuracy: settings.highAccuracy });
  const [destination, setDestination] = useState(null);
  const [path, setPath] = useState([]);
  const [speedSamples, setSpeedSamples] = useState([]);
  const [maxSpeed, setMaxSpeed] = useState(0);
  const [distanceCovered, setDistanceCovered] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [arrived, setArrived] = useState(false);
  const tripSavedRef = useRef(false);

  useEffect(() => {
    if (!geo.coords) return;
    setPath(prev => {
      const last = prev[prev.length - 1];
      if (last) {
        const d = haversine(last, geo.coords);
        if (d > 1 && d < 500) setDistanceCovered(dc => dc + d);
      }
      return [...prev, { ...geo.coords, t: Date.now() }].slice(-500);
    });
    if (!startTime) setStartTime(Date.now());
    const sp = geo.speed ?? 0;
    setSpeedSamples(s => [...s.slice(-59), sp]);
    if (sp > maxSpeed) setMaxSpeed(sp);
  }, [geo.coords?.lat, geo.coords?.lng]); // eslint-disable-line

  const distanceRemaining = useMemo(
    () => (geo.coords && destination ? haversine(geo.coords, destination) : null),
    [geo.coords, destination]
  );

  const avgSpeed = useMemo(
    () => speedSamples.length ? speedSamples.reduce((a, b) => a + b, 0) / speedSamples.length : 0,
    [speedSamples]
  );

  useEffect(() => {
    if (distanceRemaining != null && distanceRemaining <= settings.radius) {
      if (!arrived) setArrived(true);
    } else if (arrived) setArrived(false);
  }, [distanceRemaining, settings.radius]); // eslint-disable-line

  useEffect(() => {
    if (arrived && !tripSavedRef.current && destination && startTime) {
      tripSavedRef.current = true;
      addTrip({ startedAt: startTime, endedAt: Date.now(), destination, distanceCovered, maxSpeed, avgSpeed, radius: settings.radius });
    }
  }, [arrived]); // eslint-disable-line

  const resetTrip = () => {
    setPath([]); setSpeedSamples([]); setMaxSpeed(0); setDistanceCovered(0);
    setStartTime(null); setArrived(false); tripSavedRef.current = false;
  };
  const clearDestination = () => { setDestination(null); resetTrip(); };

  return (
    <LocationCtx.Provider value={{
      geo, destination, setDestination, clearDestination,
      path, distanceRemaining, distanceCovered, avgSpeed, maxSpeed, speedSamples,
      startTime, arrived, resetTrip
    }}>
      {children}
    </LocationCtx.Provider>
  );
}