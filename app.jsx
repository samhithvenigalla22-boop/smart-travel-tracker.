import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Suspense } from 'react';

import { ThemeProvider, SettingsProvider, HistoryProvider, LocationProvider } from './context.jsx';
import { Navbar, ErrorBoundary, Loader } from './components.jsx';
import { Landing, Dashboard, History, Settings, Profile, SOS } from './pages.jsx';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/"          element={<Landing />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/history"   element={<History />} />
        <Route path="/settings"  element={<Settings />} />
        <Route path="/profile"   element={<Profile />} />
        <Route path="/sos"       element={<SOS />} />
        <Route path="*"          element={<Landing />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <SettingsProvider>
          <HistoryProvider>
            <LocationProvider>
              <div className="min-h-screen flex flex-col">
                <Navbar />
                <main className="flex-1">
                  <Suspense fallback={<Loader fullscreen label="Loading experience…" />}>
                    <AnimatedRoutes />
                  </Suspense>
                </main>
                <footer className="text-center text-xs opacity-50 py-6">
                  © {new Date().getFullYear()} Smart Travel Tracker · Built with ❤️ in React
                </footer>
              </div>
            </LocationProvider>
          </HistoryProvider>
        </SettingsProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}