import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { getMLHealth, getAlerts } from '../../services/api';

export default function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mlLatency, setMlLatency] = useState('—');
  const [activeAlertsCount, setActiveAlertsCount] = useState(0);

  useEffect(() => {
    const loadShellTelemetry = async () => {
      try {
        const [health, alerts] = await Promise.all([getMLHealth(), getAlerts()]);
        if (health?.inference_latency_avg) {
          setMlLatency(health.inference_latency_avg);
        }
        if (Array.isArray(alerts)) {
          setActiveAlertsCount(alerts.filter(a => a.status !== 'ACKNOWLEDGED').length);
        }
      } catch {
        // Keep safe defaults when offline
      }
    };
    loadShellTelemetry();
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B1C30] flex">
      {/* Sidebar Navigation */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        mlLatency={mlLatency}
        activeAlertsCount={activeAlertsCount}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <Header onMenuClick={() => setSidebarOpen(true)} unreadAlertsCount={activeAlertsCount} />

        {/* Page Content */}
        <main className="flex-1 pt-16 px-4 md:px-6 py-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
