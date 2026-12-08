import React, { lazy, Suspense, useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import Dashboard from './pages/Dashboard';
import ParcelDetailsPage from './pages/ParcelDetailsPage';
import TrackShipmentPage from './pages/TrackShipmentPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import { LoadingState } from './components/UI';

const AdminDashboard=lazy(()=>import('./pages/AdminDashboard'));
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

function PageRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname} className="route-page" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.18 }}>
        <Routes location={location}>
          <Route path="/" element={<LoginPage />} />
          <Route path="/dashboard" element={<ProtectedRoute role="customer"><Dashboard /></ProtectedRoute>} />
          <Route path="/book" element={<ProtectedRoute role="customer"><BookParcelPage /></ProtectedRoute>} />
          <Route path="/my-parcels" element={<ProtectedRoute role="customer"><MyParcelsPage /></ProtectedRoute>} />
          <Route path="/parcels/:trackingId" element={<ProtectedRoute role="customer"><ParcelDetailsPage /></ProtectedRoute>} />
          <Route path="/track" element={<TrackShipmentPage />} />
          <Route path="/track/:trackingId" element={<TrackShipmentPage />} />
          <Route path="/notifications" element={<ProtectedRoute role="customer"><NotificationsPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/agent" element={<ProtectedRoute role="agent"><Suspense fallback={<LoadingState label="Loading operations…" />}><AgentPanel /></Suspense></ProtectedRoute>} />
          <Route path="/agent/parcels" element={<ProtectedRoute role="agent"><Suspense fallback={<LoadingState label="Loading parcel management…" />}><AgentPanel /></Suspense></ProtectedRoute>} />
          <Route path="/agent/hubs" element={<ProtectedRoute role="agent"><Suspense fallback={<LoadingState label="Loading hub management…" />}><AgentPanel /></Suspense></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute role="admin"><Suspense fallback={<LoadingState/>}><AdminDashboard/></Suspense></ProtectedRoute>}/><Route path="*" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  const [reduceMotion, setReduceMotion] = useState(() => {
    try {
      return Boolean(JSON.parse(localStorage.getItem('swiftparcel-preferences') || '{}').reduceMotion);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const updatePreferences = event => setReduceMotion(Boolean(event.detail?.reduceMotion));
    window.addEventListener('swiftparcel-preferences-change', updatePreferences);
    return () => window.removeEventListener('swiftparcel-preferences-change', updatePreferences);
  }, []);

  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'never'}>
      <div className="app-shell">
        <NavBar />
        <main className="main-content"><PageRoutes /></main>
      </div>
    </MotionConfig>
  );
}
