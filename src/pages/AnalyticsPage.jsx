import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  TrendingUp,
  BarChart3,
  BrainCircuit,
  Layers,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Filter,
  Download,
  Calendar
} from 'lucide-react';
import { getAnalyticsData } from '../services/api';

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [timeframe, setTimeframe] = useState('7d');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const data = await getAnalyticsData(timeframe);
        setAnalytics(data);
      } catch (err) {
        setError(err.response?.data?.detail || err.message || 'Unable to load analytics from backend API.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [timeframe]);

  const handleExportCsv = () => {
    if (!analytics?.corridorPerformance) return;
    const rows = [
      ['Corridor', 'Punctuality (%)', 'Avg Delay (min)', 'Sample Count'],
      ...analytics.corridorPerformance.map((c) => [
        `"${c.corridor}"`,
        c.punctuality,
        c.avgDelay,
        c.volume,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `railpulse_analytics_${timeframe}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-semibold text-[#64748B]">Loading Analytics Engine...</span>
        </div>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="bg-white rounded border border-red-200 p-6 shadow-xs text-center space-y-2">
        <AlertTriangle className="w-8 h-8 text-[#DC2626] mx-auto" />
        <h2 className="text-sm font-bold text-[#0B1C30]">Analytics Engine Unavailable</h2>
        <p className="text-xs text-[#64748B]">{error || 'Analytics data missing.'}</p>
      </div>
    );
  }

  const {
    corridorPerformance = [],
    modelAccuracy = [],
    delayCauses = [],
    ensembleAucPct = 98.1,
    regressionR2 = 0.939,
    regressionMae = 1.48
  } = analytics;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded border border-[#E2E8F0] p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#2563EB] mb-1">
            <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-pulse"></span>
            <span>Historical Telemetry & Model Evaluation Hub</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0B1C30] tracking-tight">
            Railway Analytics & Delay Root Cause Intelligence
          </h1>
          <p className="text-xs text-[#64748B] mt-1 max-w-3xl leading-relaxed">
            Multi-factor retrospective evaluation covering corridor punctuality scores, machine learning model accuracy trajectories, and operational bottleneck distributions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-[#F1F5F9] rounded p-1 text-xs font-semibold text-[#44474C]">
            <button
              onClick={() => setTimeframe('24h')}
              className={`px-3 py-1 rounded transition-colors ${timeframe === '24h' ? 'bg-white text-[#0B1C30] shadow-xs' : 'hover:text-[#0B1C30]'}`}
            >
              24 Hours
            </button>
            <button
              onClick={() => setTimeframe('7d')}
              className={`px-3 py-1 rounded transition-colors ${timeframe === '7d' ? 'bg-white text-[#0B1C30] shadow-xs' : 'hover:text-[#0B1C30]'}`}
            >
              7 Days
            </button>
            <button
              onClick={() => setTimeframe('30d')}
              className={`px-3 py-1 rounded transition-colors ${timeframe === '30d' ? 'bg-white text-[#0B1C30] shadow-xs' : 'hover:text-[#0B1C30]'}`}
            >
              30 Days
            </button>
          </div>

          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 bg-[#142B4A] hover:bg-[#1E3E62] text-white text-xs font-semibold px-3 py-2 rounded transition-all shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Grid 1: Model Accuracy Trajectory + Delay Causes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ML Model Accuracy Trajectory */}
        <div className="lg:col-span-8 bg-white rounded border border-[#E2E8F0] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#0B1C30]">
                Dual-Model Accuracy Trajectory (ROC-AUC)
              </h2>
              <p className="text-xs text-[#64748B]">
                Evaluated Random Forest vs XGBoost performance (MAE: {regressionMae}m • R²: {regressionR2})
              </p>
            </div>
            <span className="text-xs font-bold text-[#10B981] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              XGBoost ROC-AUC: {ensembleAucPct}%
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={modelAccuracy} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis domain={[94, 100]} stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip
                  formatter={(val) => [`${val}%`, 'Accuracy']}
                  contentStyle={{
                    backgroundColor: '#0B1C30',
                    borderColor: '#1E3E62',
                    borderRadius: '4px',
                    color: '#fff',
                    fontSize: '11px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Line type="monotone" dataKey="ensemble" name="Dual-Model Ensemble" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="xgboost" name="XGBoost v3 (Signal Telemetry)" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="randomForest" name="Random Forest (Timetable Base)" stroke="#F59E0B" strokeWidth={1.5} strokeDasharray="3 3" dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Delay Root Cause Breakdown */}
        <div className="lg:col-span-4 bg-white rounded border border-[#E2E8F0] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-[#0B1C30]">
                  Delay Root Causes
                </h2>
                <p className="text-xs text-[#64748B]">
                  Telemetry-attributed delay factors
                </p>
              </div>
            </div>

            <div className="h-44 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={delayCauses}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="percentage"
                  >
                    {delayCauses.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name, entry) => [`${val}% (${entry.payload.count} Incidents)`, name]}
                    contentStyle={{
                      backgroundColor: '#0B1C30',
                      borderColor: '#1E3E62',
                      borderRadius: '4px',
                      color: '#fff',
                      fontSize: '11px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#F1F5F9] text-xs">
            {delayCauses.map((item) => (
              <div key={item.cause} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                  <span className="text-[#44474C] font-medium truncate max-w-[170px]">{item.cause}</span>
                </div>
                <span className="font-mono font-bold text-[#0B1C30]">{item.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Grid 2: Corridor Punctuality Comparison Table & Chart */}
      <div className="bg-white rounded border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F8FAFC]">
          <div>
            <h2 className="text-sm font-bold text-[#0B1C30]">
              Corridor Efficiency & Punctuality Breakdown
            </h2>
            <p className="text-xs text-[#64748B]">
              Sub-zonal operational speed and scheduled adherence by corridor segment
            </p>
          </div>
          <span className="text-[11px] font-semibold text-[#2563EB] bg-[#EFF4FF] px-2.5 py-0.5 rounded border border-blue-200">
            6 Track Subdivisions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#64748B] uppercase text-[11px] font-bold border-b border-[#E2E8F0]">
              <tr>
                <th className="py-3 px-4">Corridor Subdivision</th>
                <th className="py-3 px-4">Punctuality Score</th>
                <th className="py-3 px-4">Avg Predicted Delay</th>
                <th className="py-3 px-4">Active Volume</th>
                <th className="py-3 px-4">Efficiency Rating</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {corridorPerformance.map((c) => (
                <tr key={c.corridor} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-4 font-semibold text-[#0B1C30]">
                    {c.corridor}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">
                    <span className={c.punctuality >= 90 ? 'text-[#10B981]' : c.punctuality >= 80 ? 'text-[#F59E0B]' : 'text-[#EF4444]'}>
                      {c.punctuality}%
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[#44474C]">
                    +{c.avgDelay} min
                  </td>
                  <td className="py-3 px-4 font-mono text-[#0B1C30]">
                    {c.volume} Rakes / 24h
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      c.punctuality >= 90 ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                      c.punctuality >= 80 ? 'bg-amber-50 text-amber-800 border border-amber-200' :
                      'bg-red-50 text-red-800 border border-red-200'
                    }`}>
                      {c.punctuality >= 90 ? 'High Throughput' : c.punctuality >= 80 ? 'Moderate Slack' : 'Bottleneck'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <a
                      href="#/monitoring"
                      onClick={(e) => { e.preventDefault(); window.location.href = '/monitoring'; }}
                      className="text-[#2563EB] hover:text-[#1D4ED8] font-semibold text-[11px]"
                    >
                      Inspect Fleet →
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
