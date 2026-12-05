import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import TrainMonitoring from './pages/TrainMonitoring';
import TrainDetails from './pages/TrainDetails';
import PredictionPage from './pages/PredictionPage';
import AlertsPage from './pages/AlertsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import DataManagement from './pages/DataManagement';
import LoginPage from './pages/LoginPage';
import HistoryPage from './pages/HistoryPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Landing & Auth Portals */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Operational Console (With persistent Sidebar and Header) */}
        <Route
          path="/dashboard"
          element={
            <AppLayout>
              <Dashboard />
            </AppLayout>
          }
        />
        <Route
          path="/monitoring"
          element={
            <AppLayout>
              <TrainMonitoring />
            </AppLayout>
          }
        />
        <Route
          path="/trains"
          element={<Navigate to="/monitoring" replace />}
        />
        <Route
          path="/trains/:id"
          element={
            <AppLayout>
              <TrainDetails />
            </AppLayout>
          }
        />
        <Route
          path="/predict"
          element={
            <AppLayout>
              <PredictionPage />
            </AppLayout>
          }
        />
        <Route
          path="/alerts"
          element={
            <AppLayout>
              <AlertsPage />
            </AppLayout>
          }
        />
        <Route
          path="/analytics"
          element={
            <AppLayout>
              <AnalyticsPage />
            </AppLayout>
          }
        />
        <Route
          path="/data-management"
          element={
            <AppLayout>
              <DataManagement />
            </AppLayout>
          }
        />
        <Route
          path="/history"
          element={
            <AppLayout>
              <HistoryPage />
            </AppLayout>
          }
        />

        {/* Catch-all route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
