import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiBatteryCharging, FiZap, FiBellOff, FiBell, FiClock, FiVolume2 } from 'react-icons/fi';
import { WiDaySunny, WiNightClear, WiCloud, WiRain, WiSnow, WiThunderstorm, WiFog } from 'react-icons/wi';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler, Legend } from 'chart.js';

import { GlassCard, Skeleton, Button } from './components.jsx';
import { useBattery, useWeather, useClock, useLocationCtx, useSettings, useAlarm } from './context.jsx';
import { formatDistance, formatSpeed, formatETA, formatDuration, formatTime, formatDate, compass, RADIUS_MIN, RADIUS_MAX, ALARM_SOUNDS, TRAVEL_TIPS } from './utils';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler, Legend);

// ===== Speedometer =====
export function Speedometer({ current = 0, avg = 0, max = 0 }) {
  const kmh = parseFloat(formatSpeed(current));
  const pct = Math.min(kmh / 180, 1);
  const dash = 2 * Math.PI * 70 * 0.75;
  const offset = dash * (1 - pct);
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-48">
        <svg viewBox="0 0 200 200" className="w-full h-full -rotate-[135deg]">
          <circle cx="100" cy="100" r="70" stroke="rgba(255,255,255,0.1)" strokeWidth="14" fill="none" strokeDasharray={`${dash} 9999`} strokeLinecap="round" />
          <motion.circle cx="100" cy="100" r="70" fill="none" strokeWidth="14" strokeLinecap="round"
            stroke="url(#sg)" strokeDasharray={`${dash} 9999`}
            animate={{ strokeDashoffset: offset }} transition={{ duration: 0.4 }} />
          <defs>
            <linearGradient id="sg" x1="0" x2="1">
              <stop offset="0%" stopColor="#3279ff" />
              <stop offset="50%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold font-display">{kmh.toFixed(0)}</span>
          <span className="text-xs opacity-60">km/h</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 w-full mt-3 text-center">
        <div className="rounded-xl bg-white/5 py-2 border border-white/10">
          <p className="text-xs opacity-60">Average</p>
          <p className="font-semibold">{formatSpeed(avg)} km/h</p>
        </div>
        <div className="rounded-xl bg-white/5 py-2 border border-white/10">
          <p className="text-xs opacity-60">Max</p>
          <p className="font-semibold">{formatSpeed(max)} km/h</p>
        </div>
      </div>
    </div>
  );
}

// ===== Compass =====
export function Compass({ heading = 0 }) {
  const h = heading ?? 0;
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-40 rounded-full glass flex items-center justify-center">
        <div className="absolute inset-3 rounded-full border border-white/10" />
        <span className="absolute top-2 text-xs font-bold text-rose-400">N</span>
        <span className="absolute bottom-2 text-xs opacity-60">S</span>
        <span className="absolute left-2 text-xs opacity-60">W</span>
        <span className="absolute right-2 text-xs opacity-60">E</span>
        <motion.div animate={{ rotate: h }} transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="w-2 h-20" style={{ transformOrigin: '50% 100%' }}>
          <div className="w-2 h-10 mx-auto bg-gradient-to-t from-transparent to-rose-500 rounded-full" />
          <div className="w-2 h-10 mx-auto bg-gradient-to-b from-transparent to-brand-500 rounded-full" />
        </motion.div>
      </div>
      <p className="mt-2 text-sm font-medium">{Math.round(h)}° {compass(h)}</p>
    </div>
  );
}

// ===== Weather Card =====
const codeIcon = (c, day) => {
  if (c === 0) return day ? WiDaySunny : WiNightClear;
  if ([1,2,3].includes(c)) return WiCloud;
  if ([45,48].includes(c)) return WiFog;
  if ([51,53,55,61,63,65,80,81,82].includes(c)) return WiRain;
  if ([71,73,75,77,85,86].includes(c)) return WiSnow;
  if ([95,96,99].includes(c)) return WiThunderstorm;
  return WiCloud;
};
const codeLabel = c => ({0:'Clear',1:'Mainly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Fog',51:'Drizzle',53:'Drizzle',55:'Drizzle',61:'Rain',63:'Rain',65:'Heavy rain',71:'Snow',73:'Snow',75:'Heavy snow',80:'Showers',81:'Showers',82:'Showers',95:'Thunderstorm',96:'Thunderstorm',99:'Thunderstorm'}[c] || 'Weather');

export function WeatherCard({ coords }) {
  const { loading, error, current } = useWeather(coords);
  if (loading || !current) return <GlassCard><h3 className="text-sm opacity-60 mb-2">Weather</h3><Skeleton className="h-20" /></GlassCard>;
  if (error) return <GlassCard><h3 className="text-sm opacity-60 mb-2">Weather</h3><p className="text-xs opacity-60">Couldn't load weather.</p></GlassCard>;
  const Icon = codeIcon(current.weather_code, current.is_day);
  return (
    <GlassCard>
      <h3 className="text-sm opacity-60 mb-2">Weather</h3>
      <div className="flex items-center gap-3">
        <Icon className="text-5xl text-amber-400" />
        <div>
          <p className="text-3xl font-bold">{Math.round(current.temperature_2m)}°C</p>
          <p className="text-xs opacity-60">{codeLabel(current.weather_code)}</p>
        </div>
      </div>
      <div className="grid grid-cols-3 mt-3 text-center text-xs">
        <div><p className="opacity-50">Feels</p><p className="font-medium">{Math.round(current.apparent_temperature)}°</p></div>
        <div><p className="opacity-50">Humidity</p><p className="font-medium">{current.relative_humidity_2m}%</p></div>
        <div><p className="opacity-50">Wind</p><p className="font-medium">{Math.round(current.wind_speed_10m)} km/h</p></div>
      </div>
    </GlassCard>
  );
}

// ===== Battery Card =====
export function BatteryCard() {
  const b = useBattery();
  if (!b.supported) return <GlassCard><h3 className="text-sm opacity-60 mb-2">Battery</h3><p className="text-xs opacity-60">Battery API not supported.</p></GlassCard>;
  const pct = Math.round((b.level ?? 0) * 100);
  return (
    <GlassCard>
      <div className="flex items-center justify-between"><h3 className="text-sm opacity-60">Battery</h3>{b.charging && <FiBatteryCharging className="text-emerald-500" />}</div>
      <p className="text-3xl font-bold mt-1">{pct}%</p>
      <div className="mt-2 h-2 rounded-full bg-white/10 overflow-hidden">
        <div className={`h-full ${pct > 30 ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs opacity-60 mt-2">{b.charging ? 'Charging' : 'On battery'}</p>
    </GlassCard>
  );
}

// ===== Clock Card =====
export function ClockCard() {
  const now = useClock();
  return (
    <GlassCard>
      <h3 className="text-sm opacity-60 mb-2">Local Time</h3>
      <p className="text-3xl font-bold font-display tracking-wider">{formatTime(now)}</p>
      <p className="text-xs opacity-60 mt-1">{formatDate(now)}</p>
    </GlassCard>
  );
}

// ===== Radius Selector =====
export function RadiusSelector() {
  const { settings, update } = useSettings();
  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm opacity-60">Alarm Radius</h3>
        <span className="text-sm font-bold text-gradient">{formatDistance(settings.radius)}</span>
      </div>
      <input type="range" min={RADIUS_MIN} max={RADIUS_MAX} step={50} value={settings.radius}
        onChange={e => update({ radius: parseInt(e.target.value, 10) })} className="w-full accent-brand-500" />
      <div className="flex justify-between text-xs opacity-60 mt-1">
        <span>{formatDistance(RADIUS_MIN)}</span>
        <span>{formatDistance(RADIUS_MAX)}</span>
      </div>
    </GlassCard>
  );
}

// ===== Journey Stats =====
export function JourneyStats() {
  const { distanceRemaining, distanceCovered, avgSpeed, startTime } = useLocationCtx();
  const elapsed = startTime ? (Date.now() - startTime) / 1000 : 0;
  const progress = (!distanceRemaining || !distanceCovered) ? 0 : Math.min(100, (distanceCovered / (distanceRemaining + distanceCovered)) * 100);
  const stats = [
    { label: 'Remaining', value: formatDistance(distanceRemaining) },
    { label: 'Covered',   value: formatDistance(distanceCovered) },
    { label: 'ETA',       value: formatETA(distanceRemaining, avgSpeed) },
    { label: 'Elapsed',   value: formatDuration(elapsed) }
  ];
  return (
    <GlassCard>
      <h3 className="text-sm opacity-60 mb-3">Journey Statistics</h3>
      <div className="grid grid-cols-2 gap-3">
        {stats.map(s => (
          <div key={s.label} className="rounded-xl bg-white/5 p-3 border border-white/10">
            <p className="text-xs opacity-60">{s.label}</p>
            <p className="font-semibold text-lg">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-4">
        <div className="flex justify-between text-xs opacity-60 mb-1"><span>Progress</span><span>{progress.toFixed(0)}%</span></div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-brand-500 to-purple-500 transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </GlassCard>
  );
}

// ===== Travel Tips =====
export function TravelTips() {
  const [i, setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI(v => (v + 1) % TRAVEL_TIPS.length), 6000); return () => clearInterval(id); }, []);
  return (
    <GlassCard>
      <div className="flex items-center gap-2 mb-2"><FiZap className="text-amber-400" /><h3 className="text-sm opacity-60">Travel Tip</h3></div>
      <div className="h-12 relative">
        <AnimatePresence mode="wait">
          <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="absolute text-sm">
            {TRAVEL_TIPS[i]}
          </motion.p>
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}

// ===== Charts =====
export function ChartsCard() {
  const { speedSamples, path } = useLocationCtx();
  const opts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { x: { display: false }, y: { ticks: { color: 'rgba(150,150,170,0.7)' }, grid: { color: 'rgba(150,150,170,0.1)' } } }
  };
  const speedData = {
    labels: speedSamples.map((_, i) => i),
    datasets: [{ label: 'Speed km/h', data: speedSamples.map(s => (s * 3.6).toFixed(1)),
      borderColor: '#3279ff', backgroundColor: 'rgba(50,121,255,0.2)', borderWidth: 2, tension: 0.4, fill: true, pointRadius: 0 }]
  };
  // cumulative distance for the path
  const distSeries = [];
  let acc = 0;
  for (let i = 1; i < path.length; i++) {
    const dx = (path[i].lat - path[i-1].lat) * 111000;
    const dy = (path[i].lng - path[i-1].lng) * 111000;
    acc += Math.sqrt(dx*dx + dy*dy);
    distSeries.push((acc / 1000).toFixed(3));
  }
  const distData = {
    labels: distSeries.map((_, i) => i),
    datasets: [{ label: 'Distance km', data: distSeries,
      borderColor: '#a855f7', backgroundColor: 'rgba(168,85,247,0.2)', borderWidth: 2, tension: 0.4, fill: true, pointRadius: 0 }]
  };
  return (
    <GlassCard>
      <h3 className="text-sm opacity-60 mb-3">Live Analytics</h3>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <p className="text-xs opacity-50 mb-1">Speed over time</p>
          <div className="h-40"><Line data={speedData} options={opts} /></div>
        </div>
        <div>
          <p className="text-xs opacity-50 mb-1">Distance over time</p>
          <div className="h-40"><Line data={distData} options={opts} /></div>
        </div>
      </div>
    </GlassCard>
  );
}

// ===== Alarm Modal =====
export function AlarmModal() {
  const { arrived, destination, clearDestination } = useLocationCtx();
  const { settings, update } = useSettings();
  const { isRinging, start, stop, snooze } = useAlarm({
    sound: settings.alarmSound, volume: settings.alarmVolume, autoRepeat: settings.autoRepeat
  });

  useEffect(() => {
    if (arrived) {
      start();
      if (settings.notifications && 'Notification' in window) {
        if (Notification.permission === 'granted') {
          new Notification('You have arrived!', { body: 'Destination reached.', icon: '/favicon.ico' });
        } else if (Notification.permission !== 'denied') {
          Notification.requestPermission();
        }
      }
    } else { stop(); }
  }, [arrived]); // eslint-disable-line

  if (!arrived) return null;

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <motion.div initial={{ scale: 0.85, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
          className="glass rounded-3xl p-6 max-w-sm w-full text-center">
          <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1 }}
            className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-rose-500 to-purple-500 flex items-center justify-center text-white text-3xl">
            <FiBell />
          </motion.div>
          <h2 className="text-2xl font-bold font-display mt-4">You're almost there!</h2>
          <p className="text-sm opacity-70 mt-1">Within {formatDistance(settings.radius)} of your destination.</p>

          <div className="grid grid-cols-3 gap-2 mt-5">
            <Button variant="danger" onClick={() => { stop(); clearDestination(); }} icon={FiBellOff}>Stop</Button>
            <Button variant="ghost" onClick={() => snooze(settings.snoozeSeconds)} icon={FiClock}>Snooze</Button>
            <Button variant="success" onClick={isRinging ? stop : start} icon={FiBell}>{isRinging ? 'Mute' : 'Ring'}</Button>
          </div>

          <div className="mt-4 grid gap-2 text-left">
            <label className="text-xs opacity-70 flex items-center gap-2"><FiVolume2 /> Volume</label>
            <input type="range" min={0} max={1} step={0.05} value={settings.alarmVolume}
              onChange={e => update({ alarmVolume: parseFloat(e.target.value) })} className="accent-brand-500" />
            <label className="text-xs opacity-70 mt-1">Sound</label>
            <select value={settings.alarmSound} onChange={e => update({ alarmSound: e.target.value })}
              className="bg-white/10 rounded-lg px-2 py-1 text-sm border border-white/10">
              {ALARM_SOUNDS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ===== GPS Info Card =====
export function GpsInfoCard() {
  const { geo } = useLocationCtx();
  return (
    <GlassCard>
      <h3 className="text-sm opacity-60 mb-3">GPS Status</h3>
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-xl bg-white/5 p-2 border border-white/10">
          <p className="opacity-50">Accuracy</p>
          <p className="font-semibold">{geo.accuracy ? `${Math.round(geo.accuracy)} m` : '—'}</p>
        </div>
        <div className="rounded-xl bg-white/5 p-2 border border-white/10">
          <p className="opacity-50">Altitude</p>
          <p className="font-semibold">{geo.altitude != null ? `${Math.round(geo.altitude)} m` : '—'}</p>
        </div>
        <div className="rounded-xl bg-white/5 p-2 border border-white/10">
          <p className="opacity-50">Heading</p>
          <p className="font-semibold">{geo.heading != null ? `${Math.round(geo.heading)}°` : '—'}</p>
        </div>
      </div>
      {geo.error && <p className="text-xs text-rose-400 mt-3">⚠ {geo.error}</p>}
    </GlassCard>
  );
}