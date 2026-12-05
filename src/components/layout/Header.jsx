import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Building2,
  LogIn,
  LogOut
} from 'lucide-react';
import { getMLHealth, isAuthenticated, logout } from '../../services/api';

export default function Header({ onMenuClick, unreadAlertsCount = 0 }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [mlStatus, setMlStatus] = useState({ online: false, text: 'Checking ML Pipeline...' });
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('railpulse_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const navigate = useNavigate();

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await getMLHealth();
        if (res && res.status === 'healthy') {
          setMlStatus({
            online: true,
            text: `ML Pipeline Online • Latency ${res.inference_latency_avg || '18ms'}`
          });
        } else {
          setMlStatus({ online: false, text: 'ML Pipeline Degraded' });
        }
      } catch (e) {
        setMlStatus({ online: false, text: 'Backend Offline' });
      }
    };
    checkHealth();
  }, []);

  const handleLogout = () => {
    logout();
    setUser(null);
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/monitoring?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 bg-white/95 backdrop-blur-md z-30 border-b border-[#E2E8F0] shadow-sm">
      <div className="h-16 px-4 md:px-6 flex items-center justify-between gap-4">
        {/* Left Section: Menu Toggle + Division Status */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded text-[#0B1C30] hover:bg-slate-100 transition-colors"
            aria-label="Toggle navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Hub Label */}
          <div className="hidden sm:flex items-center gap-2 bg-[#EFF4FF] text-[#0B1C30] px-3 py-1.5 rounded-full border border-blue-100">
            <Building2 className="w-4 h-4 text-[#2563EB]" />
            <span className="text-xs font-semibold tracking-tight">
              SR - Chennai Central MAS Ops Hub
            </span>
          </div>

          {/* Real-time ML Pipeline Pill */}
          <div className="hidden xl:flex items-center gap-2 bg-[#F8FAFC] px-3 py-1.5 rounded-full border border-[#E2E8F0]">
            <span className={`w-2 h-2 rounded-full ${mlStatus.online ? 'bg-[#10B981] animate-pulse' : 'bg-[#DC2626]'}`}></span>
            <span className="text-xs font-medium text-[#44474C]">
              {mlStatus.text}
            </span>
          </div>
        </div>

        {/* Right Section: Search + Alerts + User Profile */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Quick Search */}
          <form onSubmit={handleSearch} className="relative w-44 sm:w-64 lg:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search train no. e.g. 12637..."
              className="w-full bg-[#F1F5F9] pl-9 pr-3 py-1.5 text-xs text-[#0B1C30] placeholder:text-[#64748B] rounded border border-transparent focus:border-[#2563EB] focus:bg-white focus:outline-none transition-all"
            />
          </form>

          {/* Alerts Notification Button */}
          <button
            onClick={() => navigate('/alerts')}
            className="relative w-9 h-9 rounded bg-[#F1F5F9] hover:bg-[#E2E8F0] flex items-center justify-center text-[#0B1C30] transition-colors"
            title="Operational Alerts"
          >
            <Bell className="w-4 h-4 text-[#44474C]" />
            {unreadAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#EF4444] text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full leading-tight">
                {unreadAlertsCount}
              </span>
            )}
          </button>

          <div className="h-5 w-[1px] bg-[#E2E8F0] hidden sm:block"></div>

          {/* User Profile / Auth */}
          {isAuthenticated() && user ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-xs font-semibold text-[#0B1C30] leading-tight">
                  {user.full_name || user.email}
                </span>
                <span className="text-[10px] font-medium text-[#64748B] uppercase">
                  {user.role || 'Passenger'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="w-8 h-8 rounded-full bg-[#142B4A] hover:bg-[#1E3E62] text-white flex items-center justify-center font-bold text-xs ring-2 ring-slate-200"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-1.5 bg-[#142B4A] hover:bg-[#1E3E62] text-white text-xs font-semibold px-3 py-1.5 rounded transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
