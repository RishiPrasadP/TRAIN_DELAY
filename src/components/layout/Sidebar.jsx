import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Train,
  BrainCircuit,
  Route,
  BellRing,
  LineChart,
  Database,
  History,
  Activity,
  Layers,
  Sparkles,
  ExternalLink,
  X
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose, mlLatency = '—', activeAlertsCount = 0 }) {
  const navItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Train Monitoring', path: '/monitoring', icon: Train },
    { name: 'AI Delay Predictions', path: '/predict', icon: BrainCircuit },
    { name: 'Prediction History', path: '/history', icon: History },
    { name: 'Train Details', path: '/trains/12637', icon: Route },
    {
      name: 'Alerts & Notifications',
      path: '/alerts',
      icon: BellRing,
      badge: activeAlertsCount > 0 ? String(activeAlertsCount) : null,
      badgeColor: 'bg-[#EF4444]'
    },
    { name: 'Analytics', path: '/analytics', icon: LineChart },
    { name: 'Data Management', path: '/data-management', icon: Database },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-[#0e1c2f] text-[#77849c] z-50 flex flex-col justify-between border-r border-[#1E3E62]/40 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col">
          {/* Header Brand */}
          <div className="h-16 flex items-center justify-between px-4 bg-[#0e1c2f] border-b border-[#1E3E62]/30">
            <NavLink to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded bg-[#2563EB] text-white flex items-center justify-center font-bold shadow-md shadow-blue-900/30">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-white text-base leading-tight tracking-tight group-hover:text-blue-400 transition-colors">
                  RailPulse AI
                </span>
                <span className="text-[10px] font-semibold text-[#77849c] uppercase tracking-wider">
                  SR Division Dispatch
                </span>
              </div>
            </NavLink>
            <button
              onClick={onClose}
              className="lg:hidden p-1 text-slate-400 hover:text-white rounded"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Section Live Status Banner */}
          <div className="px-3.5 py-3">
            <div className="bg-[#00174b] text-white px-3 py-2 rounded flex items-center justify-between border border-blue-900/40">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-pulse"></span>
                <span className="text-xs font-semibold text-[#d3e4ff] tracking-tight">MAS CORE SEC-1</span>
              </div>
              <span className="font-mono text-xs font-bold text-[#b3d1fd]">{mlLatency}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1 px-3 mt-1">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#2563EB] text-white font-semibold shadow-sm'
                      : 'text-[#94A3B8] hover:bg-[#213145] hover:text-white'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-4 h-4 stroke-[1.8]" />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className={`${item.badgeColor || 'bg-blue-600'} text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full`}>
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Public Landing Link */}
          <div className="px-3 mt-4 pt-4 border-t border-[#1E3E62]/30">
            <NavLink
              to="/"
              className="flex items-center gap-2.5 px-3.5 py-2 rounded text-xs font-medium text-slate-400 hover:bg-[#213145] hover:text-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Landing Portal</span>
            </NavLink>
          </div>
        </div>

        {/* Footer Division Status Info */}
        <div className="p-3 bg-[#00174b]/80 m-3 rounded border border-blue-900/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#b3d1fd]" />
              <span className="text-[11px] font-bold text-[#d3e4ff] uppercase tracking-wider">SR ZONAL NOC</span>
            </div>
            <span className="text-[10px] font-bold text-[#10B981] bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/40">
              24/7 LIVE
            </span>
          </div>
          <div className="mt-1.5 text-[#77849c] text-xs font-normal leading-snug">
            MAS – MS – TBM – CGL Quad Fast Track Active
          </div>
        </div>
      </aside>
    </>
  );
}
