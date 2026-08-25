import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MainLayout } from './layouts/MainLayout';
import { PartnerLayout } from './layouts/PartnerLayout';
import { AdminLayout } from './layouts/AdminLayout';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

import { DashboardPage } from './pages/DashboardPage';
import { ScanPage } from './pages/ScanPage';
import { AssessmentResultPage } from './pages/AssessmentResultPage';
import { PartnerDiscoveryPage } from './pages/PartnerDiscoveryPage';
import { CreateRequestPage } from './pages/CreateRequestPage';
import { RequestTrackingPage } from './pages/RequestTrackingPage';
import { RewardsPage } from './pages/RewardsPage';

import { RecyclingAgentDashboardPage } from './pages/RecyclingAgentDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

// Protected Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({ children, roles }) => {
  const { user, loading, hasRole } = useAuth();
  if (loading) return <div className="p-10 text-center text-xs text-slate-500">Loading session...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !hasRole(roles as any)) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Main Consumer App Routes */}
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/scan" element={<ScanPage />} />
        <Route path="/assessment-result" element={<AssessmentResultPage />} />
        <Route path="/discover" element={<PartnerDiscoveryPage />} />
        <Route path="/create-request" element={<CreateRequestPage />} />
        <Route path="/requests" element={<DashboardPage />} />
        <Route path="/requests/:id" element={<RequestTrackingPage />} />
        <Route path="/rewards" element={<RewardsPage />} />
      </Route>

      {/* Recycling Agent Portal */}
      <Route element={<ProtectedRoute roles={['RECYCLING_AGENT', 'ADMIN']}><PartnerLayout /></ProtectedRoute>}>
        <Route path="/recycler/dashboard" element={<RecyclingAgentDashboardPage />} />
      </Route>

      {/* Admin Portal */}
      <Route element={<ProtectedRoute roles={['ADMIN']}><AdminLayout /></ProtectedRoute>}>
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
