import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

// Code-split AgentPanel into a separate lazy-loaded JavaScript chunk
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

const RouteSuspenseFallback = () => (
  <div className="suspense-fallback" role="status" aria-live="polite">
    <Loader2 size={28} className="spin" />
    <p>Loading Agent Operations Console...</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <div className="app-shell">
            <NavBar />
            <main className="app-main">
              <Routes>
                <Route path="/" element={<LoginPage />} />

                <Route
                  path="/book"
                  element={
                    <ProtectedRoute>
                      <BookParcelPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/my-parcels"
                  element={
                    <ProtectedRoute>
                      <MyParcelsPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/agent"
                  element={
                    <ProtectedRoute allowedRoles={['agent']}>
                      <Suspense fallback={<RouteSuspenseFallback />}>
                        <AgentPanel />
                      </Suspense>
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            <footer className="app-footer">
              <div className="container app-footer__inner">
                <p>
                  <strong>SwiftParcel</strong> Logistics Network &bull; Reliable Courier Booking
                  &amp; Tracking
                </p>
                <p className="app-footer__sub">
                  AWDF (ITUE301) &bull; React + Express + MongoDB + JWT + NodeCache + EventEmitter
                </p>
              </div>
            </footer>
          </div>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
