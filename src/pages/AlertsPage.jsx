import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BellRing,
  AlertTriangle,
  CheckCircle2,
  Radio,
  Send,
  Clock,
  ShieldAlert,
  ArrowRight,
  Filter,
  CheckCheck,
  Megaphone,
  X,
  RefreshCw,
  Layers,
  Sparkles
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import {
  getAlerts,
  acknowledgeAlert,
  broadcastAdvisory,
  getUserSubscriptions,
  createAlertSubscription,
  deleteAlertSubscription,
  getNotifications,
  isAuthenticated
} from '../services/api';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastTarget, setBroadcastTarget] = useState('All Corridors (MAS-CGL)');
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  // New subscription form state
  const [subTrain, setSubTrain] = useState('12637');
  const [subStation, setSubStation] = useState('TBM');
  const [subThreshold, setSubThreshold] = useState('15');
  const [subError, setSubError] = useState(null);
  const loggedIn = isAuthenticated();

  const loadAlertsData = async () => {
    setError(null);
    try {
      const feed = await getAlerts();
      setAlerts(Array.isArray(feed) ? feed : []);
      if (isAuthenticated()) {
        const [subs, notifs] = await Promise.all([getUserSubscriptions(), getNotifications()]);
        setSubscriptions(Array.isArray(subs) ? subs : []);
        setNotifications(Array.isArray(notifs) ? notifs : []);
      }
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Unable to load alerts from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlertsData();
  }, []);

  const handleCreateSubscription = async (e) => {
    e.preventDefault();
    setSubError(null);
    try {
      await createAlertSubscription({
        train_number: subTrain.trim(),
        station_code: subStation.trim().toUpperCase() || null,
        delay_threshold_minutes: Number(subThreshold || 15),
        notification_channel: 'in_app'
      });
      await loadAlertsData();
    } catch (err) {
      setSubError(err.response?.data?.detail || 'Could not create subscription. Ensure you are signed in.');
    }
  };

  const handleDeleteSubscription = async (id) => {
    try {
      await deleteAlertSubscription(id);
      setSubscriptions(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      setSubError(err.response?.data?.detail || 'Failed to delete subscription.');
    }
  };

  const handleAcknowledge = async (id) => {
    await acknowledgeAlert(id);
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'ACKNOWLEDGED' } : a));
  };

  const handleAcknowledgeAll = () => {
    setAlerts(prev => prev.map(a => ({ ...a, status: 'ACKNOWLEDGED' })));
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;
    setIsBroadcasting(true);
    await broadcastAdvisory({ message: broadcastMessage, target: broadcastTarget });
    setIsBroadcasting(false);
    setBroadcastSuccess(true);
    setTimeout(() => {
      setBroadcastSuccess(false);
      setShowBroadcastModal(false);
      setBroadcastMessage('');
    }, 1500);
  };

  const filteredAlerts = alerts.filter(a => {
    if (selectedFilter === 'ALL') return true;
    if (selectedFilter === 'CRITICAL') return a.severity === 'CRITICAL';
    if (selectedFilter === 'SIGNALS') return a.category.includes('Interlocking');
    if (selectedFilter === 'HEADWAY') return a.category.includes('Headway') || a.category.includes('Passenger');
    if (selectedFilter === 'WEATHER') return a.category.includes('Weather');
    return true;
  });

  const incidentStatsData = [
    { category: 'Signals', count: 14, color: '#EF4444' },
    { category: 'Headway', count: 18, color: '#F59E0B' },
    { category: 'Congestion', count: 12, color: '#3B82F6' },
    { category: 'Weather', count: 7, color: '#8B5CF6' },
    { category: 'Mechanical', count: 4, color: '#64748B' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded border border-[#E2E8F0] p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#EF4444] mb-1">
            <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-pulse"></span>
            <span>{alerts.filter(a => a.severity === 'CRITICAL').length} Critical Alerts • {alerts.length} Total Corridor Notices</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0B1C30] tracking-tight">
            Alerts & Operational Dispatch Center
          </h1>
          <p className="text-xs text-[#64748B] mt-1 max-w-3xl leading-relaxed">
            Real-time AI-triggered delay advisories, interlocking alerts, schedule deviation warnings, and automated passenger notifications across Southern Railway corridor network.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleAcknowledgeAll}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-[#0B1C30] border border-[#CBD5E1] text-xs font-semibold px-3 py-2 rounded shadow-2xs transition-all"
          >
            <CheckCheck className="w-4 h-4 text-[#10B981]" />
            <span>Acknowledge All</span>
          </button>

          <button
            onClick={() => setShowBroadcastModal(true)}
            className="flex items-center gap-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold px-4 py-2 rounded shadow-xs transition-all"
          >
            <Megaphone className="w-4 h-4" />
            <span>Broadcast Advisory</span>
          </button>
        </div>
      </div>

      {/* 4 Stat Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Active Feed Alerts
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl lg:text-3xl font-black text-[#0B1C30] font-mono">
              {alerts.length}
            </span>
            <span className="text-xs font-semibold text-[#10B981] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              PostgreSQL Feed
            </span>
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Derived from ML forecasts & delays
          </div>
        </div>

        <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Active Critical
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl lg:text-3xl font-black text-[#EF4444] font-mono">
              {alerts.filter(a => a.severity === 'CRITICAL').length}
            </span>
            <span className="text-xs font-semibold text-[#EF4444] bg-red-50 px-2 py-0.5 rounded border border-red-200">
              Delay &gt;15m
            </span>
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            High-priority dispatch review
          </div>
        </div>

        <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            My Subscriptions
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl lg:text-3xl font-black text-[#10B981] font-mono">
              {subscriptions.length}
            </span>
            <span className="text-xs font-semibold text-[#10B981] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              {loggedIn ? 'Authenticated' : 'Sign In Req.'}
            </span>
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Active threshold monitors
          </div>
        </div>

        <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            My Notifications
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl lg:text-3xl font-black text-[#2563EB] font-mono">
              {notifications.length}
            </span>
            <span className="text-xs font-semibold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              In-App / Log
            </span>
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Triggered passenger alerts
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded text-xs">
          {error}
        </div>
      )}

      {/* Passenger Alert Subscriptions Panel */}
      <div className="bg-white rounded border border-[#E2E8F0] p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
          <div>
            <h2 className="text-sm font-bold text-[#0B1C30]">Passenger Alert Subscriptions</h2>
            <p className="text-xs text-[#64748B]">Subscribe to automated threshold alerts stored in PostgreSQL</p>
          </div>
          {!loggedIn && (
            <Link to="/login" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Sign in to manage personal subscriptions →
            </Link>
          )}
        </div>

        {loggedIn && (
          <>
            <form onSubmit={handleCreateSubscription} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <input
                type="text"
                value={subTrain}
                onChange={(e) => setSubTrain(e.target.value)}
                placeholder="Train No. (e.g. 12637)"
                className="bg-[#F8FAFC] border border-[#CBD5E1] rounded px-3 py-2 text-[#0B1C30]"
                required
              />
              <input
                type="text"
                value={subStation}
                onChange={(e) => setSubStation(e.target.value)}
                placeholder="Station Code (e.g. TBM)"
                className="bg-[#F8FAFC] border border-[#CBD5E1] rounded px-3 py-2 text-[#0B1C30]"
              />
              <input
                type="number"
                min="1"
                max="180"
                value={subThreshold}
                onChange={(e) => setSubThreshold(e.target.value)}
                placeholder="Delay threshold (min)"
                className="bg-[#F8FAFC] border border-[#CBD5E1] rounded px-3 py-2 text-[#0B1C30]"
              />
              <button
                type="submit"
                className="bg-[#142B4A] hover:bg-[#1E3E62] text-white font-semibold px-4 py-2 rounded"
              >
                Add Subscription
              </button>
            </form>
            {subError && <div className="text-xs text-red-600">{subError}</div>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
              {subscriptions.map((sub) => (
                <div key={sub.id} className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0] flex items-center justify-between">
                  <div>
                    <div className="font-bold text-[#0B1C30]">#{sub.train_number} {sub.train_name}</div>
                    <div className="text-[#64748B]">Threshold: &gt;{sub.delay_threshold_minutes}m • Channel: {sub.notification_channel}</div>
                  </div>
                  <button
                    onClick={() => handleDeleteSubscription(sub.id)}
                    className="text-red-600 hover:text-red-800 font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Main Content Layout: Alert Cards (Left) + Analytics & Gateway (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Alerts Feed */}
        <div className="lg:col-span-8 space-y-4">
          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedFilter('ALL')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-all ${
                selectedFilter === 'ALL'
                  ? 'bg-[#142B4A] text-white shadow-xs'
                  : 'bg-white border border-[#CBD5E1] text-[#44474C] hover:bg-slate-50'
              }`}
            >
              All Alerts ({alerts.length})
            </button>
            <button
              onClick={() => setSelectedFilter('CRITICAL')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-all ${
                selectedFilter === 'CRITICAL'
                  ? 'bg-[#EF4444] text-white shadow-xs'
                  : 'bg-white border border-[#CBD5E1] text-[#44474C] hover:bg-slate-50'
              }`}
            >
              Critical & Severe
            </button>
            <button
              onClick={() => setSelectedFilter('SIGNALS')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-all ${
                selectedFilter === 'SIGNALS'
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'bg-white border border-[#CBD5E1] text-[#44474C] hover:bg-slate-50'
              }`}
            >
              Interlocking & Signals
            </button>
            <button
              onClick={() => setSelectedFilter('HEADWAY')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-all ${
                selectedFilter === 'HEADWAY'
                  ? 'bg-[#F59E0B] text-white shadow-xs'
                  : 'bg-white border border-[#CBD5E1] text-[#44474C] hover:bg-slate-50'
              }`}
            >
              Headway & Congestion
            </button>
            <button
              onClick={() => setSelectedFilter('WEATHER')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-all ${
                selectedFilter === 'WEATHER'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-white border border-[#CBD5E1] text-[#44474C] hover:bg-slate-50'
              }`}
            >
              Weather Disruption
            </button>
          </div>

          {/* Alert Cards Feed */}
          <div className="space-y-3">
            {filteredAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`bg-white rounded border p-4 shadow-xs transition-all ${
                  alert.status === 'ACKNOWLEDGED'
                    ? 'border-[#E2E8F0] opacity-80'
                    : alert.severity === 'CRITICAL'
                    ? 'border-red-300 ring-1 ring-red-100'
                    : 'border-[#CBD5E1]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${
                      alert.severity === 'CRITICAL' ? 'bg-red-100 text-red-800 border border-red-300' :
                      alert.severity === 'WARNING' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                      'bg-blue-100 text-blue-800 border border-blue-300'
                    }`}>
                      {alert.severity}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#0B1C30]">
                      #{alert.trainNumber}
                    </span>
                    <span className="text-xs font-semibold text-[#44474C]">
                      {alert.trainName}
                    </span>
                    <span className="text-[#94A3B8]">•</span>
                    <span className="text-xs text-[#64748B]">{alert.category}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#64748B] font-mono">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{alert.time}</span>
                  </div>
                </div>

                <h2 className="text-sm font-bold text-[#0B1C30]">
                  {alert.title}
                </h2>
                <div className="text-xs text-[#2563EB] font-medium mt-0.5">
                  Location: {alert.location}
                </div>

                <p className="text-xs text-[#44474C] mt-2 leading-relaxed">
                  {alert.details}
                </p>

                {/* AI Predicted Impact Banner */}
                <div className="mt-3 p-2.5 bg-[#EFF4FF] rounded border border-blue-200 text-xs">
                  <strong className="text-[#142B4A]">ML Predicted Impact:</strong>{' '}
                  <span className="text-[#0B1C30]">{alert.mlImpact}</span>
                </div>

                {/* Recommended Dispatch Directive */}
                <div className="mt-2 text-xs text-[#64748B]">
                  <strong className="text-[#0B1C30]">Recommended Directive:</strong>{' '}
                  {alert.recommendedAction}
                </div>

                {/* Bottom Actions */}
                <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-[#64748B] font-mono">
                    📢 {alert.passengersAlerted.toLocaleString()} passengers notified
                  </span>

                  <div className="flex items-center gap-2">
                    {alert.status === 'ACKNOWLEDGED' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#10B981] bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Acknowledged</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => handleAcknowledge(alert.id)}
                        className="bg-white hover:bg-slate-50 text-[#0B1C30] border border-[#CBD5E1] text-[11px] font-semibold px-3 py-1 rounded shadow-2xs transition-all"
                      >
                        Acknowledge
                      </button>
                    )}

                    <Link
                      to={`/predict?train=${alert.trainNumber}`}
                      className="bg-[#142B4A] hover:bg-[#1E3E62] text-white text-[11px] font-semibold px-3 py-1 rounded transition-all shadow-2xs"
                    >
                      AI Intervention
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Incident Distribution & Protocol Audit */}
        <div className="lg:col-span-4 space-y-6">
          {/* Incident Distribution Chart */}
          <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B1C30] mb-3">
              Incident Distribution
            </h2>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={incidentStatsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="category" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1C30',
                      borderColor: '#1E3E62',
                      borderRadius: '4px',
                      color: '#fff',
                      fontSize: '11px'
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {incidentStatsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Passenger Alert Gateway Status */}
          <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B1C30]">
              Passenger Alert Gateway
            </h2>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 bg-[#F8FAFC] rounded border border-[#E2E8F0] flex items-center justify-between">
                <span>IRCTC SMS Gateway</span>
                <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Online (99.8%)</span>
              </div>
              <div className="p-2.5 bg-[#F8FAFC] rounded border border-[#E2E8F0] flex items-center justify-between">
                <span>Station VDU Display Feed</span>
                <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Synchronized</span>
              </div>
              <div className="p-2.5 bg-[#F8FAFC] rounded border border-[#E2E8F0] flex items-center justify-between">
                <span>UTS Mobile App Push</span>
                <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Active (42ms)</span>
              </div>
            </div>
          </div>

          {/* Protocol Audit Trail */}
          <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B1C30]">
              Protocol Audit Trail
            </h2>
            <div className="space-y-2.5 text-xs text-[#64748B]">
              <div className="border-l-2 border-[#2563EB] pl-2.5">
                <span className="font-mono text-[10px] text-[#94A3B8]">14:31:10 IST</span>
                <p className="text-[#0B1C30] font-medium">Automatic Loop 2 Clearance Advisory sent for 16127.</p>
              </div>
              <div className="border-l-2 border-[#10B981] pl-2.5">
                <span className="font-mono text-[10px] text-[#94A3B8]">14:28:44 IST</span>
                <p className="text-[#0B1C30] font-medium">Arakkonam switch point test passed. Speed restriction lifted.</p>
              </div>
              <div className="border-l-2 border-[#F59E0B] pl-2.5">
                <span className="font-mono text-[10px] text-[#94A3B8]">14:15:02 IST</span>
                <p className="text-[#0B1C30] font-medium">Wet rail PSR 80 advisory broadcast across TBM-CGL section.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Broadcast Custom Advisory Modal */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-[#CBD5E1] shadow-2xl max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-[#2563EB]" />
                <h2 className="text-sm font-bold text-[#0B1C30]">
                  Broadcast Custom Advisory
                </h2>
              </div>
              <button
                onClick={() => setShowBroadcastModal(false)}
                className="text-[#64748B] hover:text-[#0B1C30]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {broadcastSuccess ? (
              <div className="p-6 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-[#10B981] mx-auto animate-bounce" />
                <h3 className="text-base font-bold text-[#0B1C30]">Advisory Broadcast Dispatched!</h3>
                <p className="text-xs text-[#64748B]">
                  Pushed to Station Displays, SMS Gateway, and Passenger Mobile Web.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendBroadcast} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-[#44474C] uppercase tracking-wider mb-1">
                    Corridor / Target Sector
                  </label>
                  <select
                    value={broadcastTarget}
                    onChange={(e) => setBroadcastTarget(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#0B1C30] font-medium focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="All Corridors (MAS-CGL)">All Corridors (MAS-CGL Quad Line)</option>
                    <option value="Tambaram (TBM) Sub-Section">Tambaram (TBM) Sub-Section</option>
                    <option value="Chengalpattu (CGL) Junction">Chengalpattu (CGL) Junction</option>
                    <option value="Chennai Central (MAS) Outer">Chennai Central (MAS) Outer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#44474C] uppercase tracking-wider mb-1">
                    Advisory Content
                  </label>
                  <textarea
                    rows={4}
                    value={broadcastMessage}
                    onChange={(e) => setBroadcastMessage(e.target.value)}
                    placeholder="Enter urgent dispatch advisory text or passenger delay notification..."
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded p-3 text-xs text-[#0B1C30] focus:border-[#2563EB] focus:outline-none"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={() => setShowBroadcastModal(false)}
                    className="bg-slate-100 hover:bg-slate-200 text-[#44474C] px-4 py-2 rounded font-semibold text-xs transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isBroadcasting}
                    className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-5 py-2 rounded font-semibold text-xs transition-all shadow-xs flex items-center gap-1.5"
                  >
                    {isBroadcasting ? (
                      <span>Dispatching...</span>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Broadcast Now</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
