import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Train,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Zap,
  Activity,
  Gauge,
  Layers,
  Sparkles,
  RefreshCw,
  Compass,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Cpu
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import StatusBadge from '../components/common/StatusBadge';
import { getTrainDetails } from '../services/api';

export default function TrainDetails() {
  const { id } = useParams();
  const [train, setTrain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recomputing, setRecomputing] = useState(false);

  const fetchDetails = async () => {
    setError(null);
    try {
      const data = await getTrainDetails(id || '12637');
      setTrain(data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to load train telemetry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleRecompute = async () => {
    setRecomputing(true);
    await fetchDetails();
    setRecomputing(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-semibold text-[#64748B]">Loading Train Telemetry & Timeline...</span>
        </div>
      </div>
    );
  }

  if (error || !train) {
    return (
      <div className="bg-white rounded border border-red-200 p-6 shadow-xs text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-[#DC2626] mx-auto" />
        <h2 className="text-sm font-bold text-[#0B1C30]">Train Details Unavailable</h2>
        <p className="text-xs text-[#64748B]">{error || 'Train not found.'}</p>
        <Link to="/monitoring" className="inline-flex items-center gap-1.5 bg-[#142B4A] text-white text-xs font-semibold px-4 py-2 rounded">
          Back to Fleet Monitoring
        </Link>
      </div>
    );
  }

  // Speed vs Delay chart data from stops
  const speedDelayData = train.stops.map((s, idx) => ({
    station: `${s.code} (${s.name.split(' ')[0]})`,
    delay: s.delay,
    speed: idx === 2 ? 32 : idx === 0 ? 0 : 95 - idx * 2,
  }));

  return (
    <div className="space-y-6">
      {/* Back Button & Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/monitoring"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] bg-white px-3 py-1.5 rounded border border-[#E2E8F0] shadow-2xs transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Fleet Monitoring</span>
        </Link>

        <span className="text-[11px] font-mono text-[#64748B]">
          Telemetry Feed: CRIS-COA • 2.4s Live
        </span>
      </div>

      {/* Train Identity Banner */}
      <div className="bg-white rounded border border-[#E2E8F0] p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black text-[#0B1C30] tracking-tight">
                {train.number} / {train.name}
              </h1>
              <span className="bg-[#EFF4FF] text-[#1D4ED8] text-xs font-bold px-2 py-0.5 rounded border border-blue-200">
                {train.priority}
              </span>
              <StatusBadge status={train.status} delay={train.delayMinutes} />
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#44474C] font-medium">
              <span className="text-[#0B1C30] font-semibold">{train.origin.name} ({train.origin.code})</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8]" />
              <span className="text-[#0B1C30] font-semibold">{train.destination.name} ({train.destination.code})</span>
              <span className="text-[#94A3B8]">•</span>
              <span>Distance: {train.distance} km</span>
              <span className="text-[#94A3B8]">•</span>
              <span>SR Zonal Path: {train.route}</span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
              <div className="flex items-center gap-1.5">
                <Train className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>{train.coaches}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>Loco: {train.loco}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Max MPS: {train.maxMps} km/h</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRecompute}
              disabled={recomputing}
              className="bg-[#142B4A] hover:bg-[#1E3E62] text-white text-xs font-semibold px-4 py-2.5 rounded transition-all shadow-xs flex items-center gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${recomputing ? 'animate-spin' : ''}`} />
              <span>Re-compute Path</span>
            </button>
            <Link
              to={`/predict?train=${train.id}`}
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold px-4 py-2.5 rounded transition-all shadow-xs flex items-center gap-1.5"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Simulate AI</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 3 Key Operational Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Live Position */}
        <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Live Position
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-base font-bold text-[#0B1C30]">
              {train.currentLocation.station}
            </span>
            <span className="font-mono text-xs font-bold text-[#EF4444] bg-red-50 px-2 py-0.5 rounded border border-red-200">
              {train.delayVariance}
            </span>
          </div>
          <p className="mt-2 text-xs text-[#64748B]">
            {train.currentLocation.statusNote}
          </p>
        </div>

        {/* Card 2: Punctuality Index */}
        <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Punctuality Index
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-base font-bold text-[#0B1C30]">
              {train.fleetHealth}
            </span>
            <span className="text-xs font-semibold text-[#10B981] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Optimal Fleet Health
            </span>
          </div>
          <p className="mt-2 text-xs text-[#64748B]">
            -2.4% vs 30-day baseline • Recovery phase post-Chengalpattu
          </p>
        </div>

        {/* Card 3: Projected Arrival */}
        <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            {train.destination.code} Projected Arrival
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-base font-bold text-[#0B1C30] font-mono">
              {train.destination.predArr} IST
            </span>
            <span className="font-mono text-xs font-bold text-[#10B981] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              {train.recoveryPrediction}
            </span>
          </div>
          <p className="mt-2 text-xs text-[#64748B]">
            Sched: {train.destination.schedArr} • Predicted arrival variance +4m
          </p>
        </div>
      </div>

      {/* Route Timeline & Station-by-Station Table */}
      <div className="bg-white rounded border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <div>
            <h2 className="text-sm font-bold text-[#0B1C30]">
              Route Timeline & Delay Propagation
            </h2>
            <p className="text-xs text-[#64748B]">
              Real-time progression from source to destination with delta variance tracking
            </p>
          </div>
          <span className="text-[11px] font-semibold text-[#2563EB] bg-[#EFF4FF] px-2.5 py-0.5 rounded border border-blue-200">
            {train.stops.length} Corridor Waypoints
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#64748B] uppercase text-[11px] font-bold border-b border-[#E2E8F0]">
              <tr>
                <th className="py-3 px-4">Station / Waypoint</th>
                <th className="py-3 px-4">Platform</th>
                <th className="py-3 px-4">Scheduled (Arr / Dep)</th>
                <th className="py-3 px-4">Actual / Pred Dep</th>
                <th className="py-3 px-4">Delay Delta</th>
                <th className="py-3 px-4">Stop Dwell</th>
                <th className="py-3 px-4 text-right">Section Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {train.stops.map((stop, idx) => (
                <tr
                  key={stop.code}
                  className={`transition-colors ${
                    stop.status === 'Current' ? 'bg-[#EFF4FF]/60 font-semibold border-l-4 border-l-[#2563EB]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#0B1C30] text-xs">
                        {stop.code}
                      </span>
                      <span className="text-[#44474C] font-medium">
                        {stop.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-[#0B1C30]">
                    PF {stop.pf}
                  </td>
                  <td className="py-3 px-4 font-mono text-[#64748B]">
                    {stop.arr} / {stop.dep}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-[#0B1C30]">
                    {stop.actualDep}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">
                    <span className={stop.delay > 15 ? 'text-[#EF4444]' : stop.delay > 2 ? 'text-[#F59E0B]' : 'text-[#10B981]'}>
                      {stop.delay === 0 ? '0m' : `+${stop.delay}m`}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#64748B]">
                    {stop.duration}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      stop.status === 'Passed' ? 'bg-slate-100 text-slate-700' :
                      stop.status === 'Current' ? 'bg-[#2563EB] text-white animate-pulse' :
                      'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}>
                      {stop.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Analytics & ML Feature Determinants Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Speed vs Delay Propagation Chart */}
        <div className="bg-white rounded border border-[#E2E8F0] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#0B1C30]">
                Speed vs Delay Propagation
              </h2>
              <p className="text-xs text-[#64748B]">
                Track velocity (km/h) vs cumulative corridor delay variance (mins)
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#64748B] bg-slate-100 px-2 py-0.5 rounded border">
              Telemetry Profile
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={speedDelayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="station" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1C30',
                    borderColor: '#1E3E62',
                    borderRadius: '4px',
                    color: '#fff',
                    fontSize: '11px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Line type="monotone" dataKey="speed" name="Speed (km/h)" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="delay" name="Delay (mins)" stroke="#EF4444" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SHAP Feature Weights: Delay Determinants */}
        <div className="bg-white rounded border border-[#E2E8F0] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-[#0B1C30]">
                  Feature Weights: Delay Determinants
                </h2>
                <p className="text-xs text-[#64748B]">
                  SHAP explanation of machine learning feature contributions
                </p>
              </div>
              <span className="text-[11px] font-bold text-[#2563EB] bg-[#EFF4FF] px-2 py-0.5 rounded border border-blue-200">
                XGBoost v3
              </span>
            </div>

            <div className="space-y-3.5">
              {train.shapFactors.map((factor, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#44474C] font-medium truncate max-w-[280px]">
                      {factor.feature}
                    </span>
                    <span className={`font-mono font-bold text-xs ${
                      factor.direction === 'delay' ? 'text-[#EF4444]' : 'text-[#10B981]'
                    }`}>
                      {factor.unit}
                    </span>
                  </div>

                  {/* ML Feature Contribution Track Bar */}
                  <div className="w-full h-1.5 bg-[#E2E8F0] rounded-sm overflow-hidden">
                    <div
                      className={`h-full rounded-sm ${
                        factor.direction === 'delay' ? 'bg-[#EF4444]' : 'bg-[#10B981]'
                      }`}
                      style={{ width: `${Math.min(100, Math.abs(factor.impact) * 10)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0] text-xs text-[#64748B]">
            <strong className="text-[#0B1C30]">Dispatch Advisory:</strong> Preceding suburban traffic clearance at Tambaram Yard will unlock nominal line speed. 14 min recovery predicted post-Chengalpattu.
          </div>
        </div>
      </div>

      {/* Critical Bottleneck Analysis */}
      {train.bottlenecks && train.bottlenecks.length > 0 && (
        <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B1C30] mb-3">
            Critical Bottleneck Analysis
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {train.bottlenecks.map((b, i) => (
              <div key={i} className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0] text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-[#0B1C30]">{b.name}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    b.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                    b.severity === 'Moderate' ? 'bg-amber-100 text-amber-800' :
                    'bg-slate-100 text-slate-800'
                  }`}>
                    {b.impact}
                  </span>
                </div>
                <p className="text-[#64748B] text-[11px] mt-1">{b.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
