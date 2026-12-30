import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import App from './App.jsx';
import AccountModal from './components/AccountModal.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import './styles.css';

function RecoveryRoute() {
  const navigate = useNavigate();
  return <AccountModal initialMode="update-password" onClose={() => navigate('/', { replace: true })} />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/trips" element={<ProtectedRoute><App initialView="trips" /></ProtectedRoute>} />
      <Route path="/saved" element={<ProtectedRoute><App initialView="saved" /></ProtectedRoute>} />
      <Route path="/account/recovery" element={<RecoveryRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </React.StrictMode>
);
