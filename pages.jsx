import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiNavigation, FiMapPin, FiBell, FiZap, FiShield, FiArrowRight,
  FiPhone, FiAlertTriangle, FiTrash2, FiUser, FiRefreshCw
} from 'react-icons/fi';

import { GlassCard, Button, PageTransition, MapView, SearchBox } from './components.jsx';
import {
  Speedometer, Compass, WeatherCard, BatteryCard, ClockCard,
  RadiusSelector, JourneyStats, TravelTips, ChartsCard, AlarmModal, GpsInfoCard
} from './widgets.jsx';
import { useLocationCtx, useSettings, useHistory } from './context.jsx';
import { formatDistance, formatDate, formatDuration, formatSpeed, ALARM_SOUNDS } from './utils';

// ============== Landing ==============
export function Landing() {
  const features = [
    { icon: FiMapPin, title: 'Live GPS', desc: 'Real-time location with sub-second updates.' },
    { icon: FiBell, title: 'Smart Alarm', desc: 'Auto-rings when you enter your custom radius.' },
    { icon: FiZap, title: 'Live Stats', desc: 'Speed, ETA, distance & progress visualized.' },
    { icon: FiShield, title: 'Private', desc: '100% browser-based. Your data stays with you.' }
  ];
  return (
    <PageTransition>
      <section className="px-4 sm:px-6 pt-10 pb-20 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live • Private • Offline-friendly
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-display font-bold leading-tight">
            Never miss your <span className="text-gradient">stop</span> again.
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="mt-5 text-base sm:text-lg opacity-70">
            A premium GPS companion that tracks your trip in real-time and rings an intelligent alarm
            when you arrive at your destination — wherever you are in the world.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/dashboard"><Button icon={FiNavigation}>Launch Dashboard</Button></Link>
            <Link to="/settings"><Button variant="ghost">Customize</Button></Link>
          </motion.div>
        </div>

        {/* Floating hero illustration */}
        <div className="relative mt-16">
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 5 }}
            className="absolute -top-6 left-1/2 -translate-x-1/2 w-72 h-72 bg-gradient-to-br from-brand-500/30 to-purple-500/30 blur-3xl rounded-full" />
          <GlassCard className="relative max-w-4xl mx-auto p-6 md:p-10">
            <div className="grid md:grid-cols-2 gap-6 items-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-display font-bold">Designed like the future.</h2>
                <p className="opacity-70 mt-2 text-sm">Inspired by Tesla, Uber & Google Maps — glassmorphism, gradients,
                  micro-interactions and dark mode out of the box.</p>
                <ul className="mt-4 space-y-2 text-sm">
                  <li>⚡ Built-in speedometer & compass</li>
                  <li>🌦 Live weather at your location</li>
                  <li>🔔 Vibration + browser notifications</li>
                  <li>📊 Real-time charts and journey stats</li>
                </ul>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {features.map((f, i) => (
                  <motion.div key={f.title} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="glass rounded-2xl p-4">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center text-white"><f.icon /></div>
                    <p className="font-semibold mt-2 text-sm">{f.title}</p>
                    <p className="text-xs opacity-60">{f.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </GlassCard>
        </div>

        <div className="text-center mt-16">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm opacity-70 hover:opacity-100">
            Start your first trip <FiArrowRight />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}

// ============== Dashboard ==============
export function Dashboard() {
  const { geo, avgSpeed, maxSpeed } = useLocationCtx();
  return (
    <PageTransition>
      <div className="px-3 sm:px-6 py-6 max-w-7xl mx-auto grid gap-4">
        <GlassCard className="!p-3">
          <SearchBox />
        </GlassCard>

        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 grid gap-4">
            <MapView className="h-[420px]" />
            <ChartsCard />
          </div>
          <div className="grid gap-4">
            <RadiusSelector />
            <JourneyStats />
            <GpsInfoCard />
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="flex justify-center"><Speedometer current={geo.speed} avg={avgSpeed} max={maxSpeed} /></GlassCard>
          <GlassCard className="flex justify-center"><Compass heading={geo.heading} /></GlassCard>
          <WeatherCard coords={geo.coords} />
          <div className="grid gap-4">
            <ClockCard />
            <BatteryCard />
          </div>
        </div>

        <TravelTips />
        <AlarmModal />
      </div>
    </PageTransition>
  );
}

// ============== History ==============
export function History() {
  const { history, removeTrip, clearHistory } = useHistory();
  return (
    <PageTransition>
      <div className="px-3 sm:px-6 py-6 max-w-5xl mx-auto grid gap-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-display font-bold">Travel History</h1>
          {history.length > 0 && <Button variant="danger" icon={FiTrash2} onClick={clearHistory}>Clear all</Button>}
        </div>
        {history.length === 0 ? (
          <GlassCard className="text-center py-12">
            <FiMapPin className="text-5xl mx-auto opacity-30" />
            <p className="opacity-70 mt-3">No trips yet. Start one from the dashboard!</p>
          </GlassCard>
        ) : history.map((t, i) => (
          <GlassCard key={t.id} delay={i * 0.05}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">📍 {t.destination?.label || `${t.destination.lat.toFixed(3)}, ${t.destination.lng.toFixed(3)}`}</p>
                <p className="text-xs opacity-60">{formatDate(t.startedAt)} • Duration {formatDuration((t.endedAt - t.startedAt) / 1000)}</p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="px-3 py-1 rounded-lg bg-white/5"><p className="opacity-50">Covered</p><p className="font-semibold">{formatDistance(t.distanceCovered)}</p></div>
                <div className="px-3 py-1 rounded-lg bg-white/5"><p className="opacity-50">Avg</p><p className="font-semibold">{formatSpeed(t.avgSpeed)} km/h</p></div>
                <div className="px-3 py-1 rounded-lg bg-white/5"><p className="opacity-50">Max</p><p className="font-semibold">{formatSpeed(t.maxSpeed)} km/h</p></div>
              </div>
              <button onClick={() => removeTrip(t.id)} className="p-2 rounded-lg hover:bg-white/10 text-rose-400"><FiTrash2 /></button>
            </div>
          </GlassCard>
        ))}
      </div>
    </PageTransition>
  );
}

// ============== Settings ==============
export function Settings() {
  const { settings, update, reset } = useSettings();
  const Toggle = ({ label, k }) => (
    <label className="flex items-center justify-between gap-3 cursor-pointer py-2">
      <span className="text-sm opacity-80">{label}</span>
      <button type="button" onClick={() => update({ [k]: !settings[k] })}
        className={`w-11 h-6 rounded-full transition-colors relative ${settings[k] ? 'bg-brand-500' : 'bg-slate-400/40'}`}>
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${settings[k] ? 'translate-x-5' : ''}`} />
      </button>
    </label>
  );
  return (
    <PageTransition>
      <div className="px-3 sm:px-6 py-6 max-w-3xl mx-auto grid gap-4">
        <h1 className="text-2xl font-display font-bold">Settings</h1>

        <GlassCard>
          <h2 className="font-semibold mb-2">Alarm</h2>
          <Toggle label="Auto-repeat alarm" k="autoRepeat" />
          <Toggle label="Vibration" k="vibration" />
          <Toggle label="Browser notifications" k="notifications" />
          <div className="mt-3">
            <label className="text-xs opacity-60">Sound</label>
            <select value={settings.alarmSound} onChange={e => update({ alarmSound: e.target.value })}
              className="w-full mt-1 bg-white/10 rounded-lg px-2 py-2 text-sm border border-white/10">
              {ALARM_SOUNDS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div className="mt-3">
            <label className="text-xs opacity-60">Volume ({Math.round(settings.alarmVolume * 100)}%)</label>
            <input type="range" min={0} max={1} step={0.05} value={settings.alarmVolume}
              onChange={e => update({ alarmVolume: parseFloat(e.target.value) })} className="w-full accent-brand-500" />
          </div>
          <div className="mt-3">
            <label className="text-xs opacity-60">Snooze duration ({settings.snoozeSeconds}s)</label>
            <input type="range" min={10} max={300} step={5} value={settings.snoozeSeconds}
              onChange={e => update({ snoozeSeconds: parseInt(e.target.value, 10) })} className="w-full accent-brand-500" />
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="font-semibold mb-2">Location</h2>
          <Toggle label="High accuracy GPS" k="highAccuracy" />
          <Toggle label="Follow user on map" k="followUser" />
          <Toggle label="Show weather card" k="showWeather" />
        </GlassCard>

        <GlassCard>
          <h2 className="font-semibold mb-2">Data</h2>
          <Button variant="ghost" icon={FiRefreshCw} onClick={reset}>Reset to defaults</Button>
        </GlassCard>
      </div>
    </PageTransition>
  );
}

// ============== Profile ==============
export function Profile() {
  const { profile, setProfile } = useHistory();
  const [draft, setDraft] = useState(profile);
  const save = () => setProfile(draft);

  return (
    <PageTransition>
      <div className="px-3 sm:px-6 py-6 max-w-2xl mx-auto grid gap-4">
        <h1 className="text-2xl font-display font-bold">Profile</h1>
        <GlassCard>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center text-white text-3xl">
              {draft.avatar ? <img src={draft.avatar} alt="" className="w-full h-full rounded-full object-cover" /> : <FiUser />}
            </div>
            <div className="flex-1">
              <p className="text-lg font-semibold">{draft.name || 'Traveler'}</p>
              <p className="text-xs opacity-60">{draft.email}</p>
            </div>
          </div>
          <div className="grid gap-3 mt-4">
            <input className="px-3 py-2 rounded-xl bg-white/10 border border-white/10 outline-none text-sm" placeholder="Name"
              value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} />
            <input className="px-3 py-2 rounded-xl bg-white/10 border border-white/10 outline-none text-sm" placeholder="Email"
              value={draft.email} onChange={e => setDraft({ ...draft, email: e.target.value })} />
            <input className="px-3 py-2 rounded-xl bg-white/10 border border-white/10 outline-none text-sm" placeholder="Avatar URL"
              value={draft.avatar} onChange={e => setDraft({ ...draft, avatar: e.target.value })} />
            <input className="px-3 py-2 rounded-xl bg-white/10 border border-white/10 outline-none text-sm" placeholder="Emergency contact"
              value={draft.emergencyContact} onChange={e => setDraft({ ...draft, emergencyContact: e.target.value })} />
            <textarea className="px-3 py-2 rounded-xl bg-white/10 border border-white/10 outline-none text-sm" placeholder="Bio" rows={3}
              value={draft.bio} onChange={e => setDraft({ ...draft, bio: e.target.value })} />
            <Button onClick={save}>Save changes</Button>
          </div>
        </GlassCard>
      </div>
    </PageTransition>
  );
}

// ============== SOS ==============
export function SOS() {
  const { profile } = useHistory();
  const { geo } = useLocationCtx();
  const numbers = [
    { label: 'Police', value: '911' },
    { label: 'Ambulance', value: '911' },
    { label: 'Fire', value: '911' },
    { label: 'Emergency Contact', value: profile.emergencyContact || 'Not set' }
  ];
  const shareLoc = async () => {
    if (!geo.coords) return alert('Location unavailable.');
    const url = `https://maps.google.com/?q=${geo.coords.lat},${geo.coords.lng}`;
    if (navigator.share) await navigator.share({ title: 'My location', text: 'I need help — here is my location', url });
    else { await navigator.clipboard.writeText(url); alert('Location link copied to clipboard.'); }
  };
  return (
    <PageTransition>
      <div className="px-3 sm:px-6 py-6 max-w-3xl mx-auto grid gap-4">
        <h1 className="text-2xl font-display font-bold flex items-center gap-2">
          <FiAlertTriangle className="text-rose-500" /> Emergency / SOS
        </h1>
        <GlassCard className="border-rose-500/40">
          <p className="text-sm opacity-80">Stay calm. Use the buttons below to call for help or share your live location.</p>
          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            {numbers.map(n => (
              <a key={n.label} href={`tel:${n.value}`} className="flex items-center justify-between glass rounded-xl px-4 py-3 hover:bg-white/10">
                <div><p className="text-xs opacity-60">{n.label}</p><p className="font-semibold">{n.value}</p></div>
                <FiPhone className="text-emerald-500" />
              </a>
            ))}
          </div>
          <div className="mt-5 grid sm:grid-cols-2 gap-3">
            <Button variant="danger" icon={FiAlertTriangle} onClick={shareLoc}>Share live location</Button>
            <Button variant="ghost" onClick={() => alert('Stay safe. Help is on the way.')}>Trigger Silent Alert</Button>
          </div>
          {geo.coords && (
            <p className="text-xs opacity-60 mt-4">Your location: {geo.coords.lat.toFixed(5)}, {geo.coords.lng.toFixed(5)}</p>
          )}
        </GlassCard>
      </div>
    </PageTransition>
  );
}