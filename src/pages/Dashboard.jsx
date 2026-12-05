import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Train,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Activity,
  Layers,
  ChevronRight,
  Filter,
  RefreshCw,
  Cpu,
  Radio
} from 'lucide-react';
import {
  AreaChart,
  Area,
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
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import CorridorBar from '../components/dashboard/CorridorBar';
import { getDashboardStats } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = async () => {
    setIsRefreshing(true);
    setError(null);
    try {
      const result = await getDashboardStats();
      setData(result);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Unable to connect to RailPulse backend API.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-semibold text-[#64748B]">Loading Zonal Operations Telemetry...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-white rounded border border-red-200 p-6 shadow-xs text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-[#DC2626] mx-auto" />
        <h2 className="text-sm font-bold text-[#0B1C30]">Backend Telemetry Unavailable</h2>
        <p className="text-xs text-[#64748B]">{error || 'Dashboard data could not be loaded.'}</p>
        <button
          onClick={loadData}
          className="inline-flex items-center gap-1.5 bg-[#142B4A] hover:bg-[#1E3E62] text-white text-xs font-semibold px-4 py-2 rounded"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Connection</span>
        </button>
      </div>
    );
  }

  const { stats, stations = [], hourlyTrends = [], punctualityBreakdown = [], recentTrains = [] } = data;

  return (
    <div className="space-y-6">
      {/* Subheader / Operations Banner */}
      <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-[#142B4A] text-white flex items-center justify-center font-bold">
            <Radio className="w-4 h-4 text-[#38BDF8] animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-[#0B1C30]">
                Southern Railway Operations Center
              </h1>
              <span className="bg-[#EFF4FF] text-[#2563EB] text-[10px] font-bold px-2 py-0.5 rounded border border-blue-200">
                ZONE-SR
              </span>
            </div>
            <p className="text-xs text-[#64748B]">
              Chennai Division Dispatch Quad (MAS • MS • TBM • CGL)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2 bg-[#F8FAFC] px-3 py-1.5 rounded border border-[#E2E8F0]">
            <Clock className="w-3.5 h-3.5 text-[#64748B]" />
            <span className="text-[#64748B]">Shift:</span>
            <strong className="text-[#0B1C30] font-semibold">{stats.shiftHours}</strong>
          </div>

          <div className="flex items-center gap-2 bg-[#F8FAFC] px-3 py-1.5 rounded border border-[#E2E8F0]">
            <Layers className="w-3.5 h-3.5 text-[#64748B]" />
            <span className="text-[#64748B]">Corridors:</span>
            <strong className="text-[#0B1C30] font-semibold">{stats.activeCorridors} Active</strong>
          </div>

          <button
            onClick={loadData}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 bg-[#EFF4FF] hover:bg-blue-100 text-[#2563EB] px-3 py-1.5 rounded font-semibold transition-all border border-blue-200 text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Sync (30s)</span>
          </button>
        </div>
      </div>

      {/* Corridor Visualizer */}
      <CorridorBar stations={stations} />

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Monitored"
          value={stats.activeRakes ?? stats.totalMonitored ?? 0}
          unit="Trains"
          change={`${stats.totalPredictions ?? 0} Predictions`}
          isPositive={true}
          subtitle="PostgreSQL Fleet Registry"
          icon={Train}
          badgeText="Active Runs"
        />

        <StatCard
          title="On-Time Regularity"
          value={stats.onTimeCount ?? 0}
          unit={`/ ${stats.activeRakes ?? stats.totalMonitored ?? 0}`}
          change={`${stats.punctualityRate ?? stats.punctualityPercentage ?? 0}% Efficiency`}
          isPositive={true}
          subtitle="ML Punctuality Rate"
          icon={CheckCircle2}
          badgeText={stats.mlPipelineOnline ? 'ML Ready' : 'Degraded'}
          badgeVariant="success"
        />

        <StatCard
          title="Advisory & Delayed"
          value={(stats.delayedCount ?? 0) + (stats.severelyDelayedCount ?? 0)}
          unit="Impacted"
          change={`${stats.severelyDelayedCount ?? 0} Severe`}
          isPositive={false}
          subtitle={`${stats.activeAlerts ?? 0} Active Alert Subs`}
          icon={AlertTriangle}
          badgeText="Action Req."
          badgeVariant="warning"
        />

        <StatCard
          title="Avg Predicted Latency"
          value={stats.avgPredictedLatency ?? stats.avgCorridorDelayMinutes ?? 0}
          unit="Mins"
          change={`Sync ${stats.lastUpdated || 'Live'}`}
          isPositive={true}
          subtitle="XGBoost Regressor + Classifier"
          icon={Clock}
          badgeText="XGBoost v1"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hourly Delay Peaks & Scheduled Runs */}
        <div className="lg:col-span-2 bg-white rounded border border-[#E2E8F0] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#0B1C30]">
                Train Delay Statistics & Hourly Trends
              </h2>
              <p className="text-xs text-[#64748B]">
                Scheduled volume vs delayed runs across current operating cycle
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#2563EB] bg-[#EFF4FF] px-2 py-0.5 rounded border border-blue-200">
              Chennai Central Corridor
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="schedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="delayGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="hour" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1C30',
                    borderColor: '#1E3E62',
                    borderRadius: '4px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="scheduled" name="Scheduled Trains" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#schedGrad)" />
                <Area type="monotone" dataKey="delayed" name="Delayed Runs" stroke="#EF4444" strokeWidth={2} fillOpacity={1} fill="url(#delayGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fleet Punctuality Breakdown */}
        <div className="bg-white rounded border border-[#E2E8F0] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-[#0B1C30]">
                  Fleet Punctuality Breakdown
                </h2>
                <p className="text-xs text-[#64748B]">
                  Punctuality distribution for {stats.activeRakes ?? stats.totalMonitored ?? 0} monitored trains
                </p>
              </div>
            </div>

            <div className="h-52 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={punctualityBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {punctualityBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name, entry) => [`${val} Rakes (${entry.payload.percentage}%)`, name]}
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

          {/* Legend Items */}
          <div className="space-y-2 pt-2 border-t border-[#F1F5F9] text-xs">
            {punctualityBreakdown.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                  <span className="text-[#44474C] font-medium">{item.name}</span>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-[#0B1C30] font-bold">{item.value}</span>
                  <span className="text-[#64748B]">({item.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Corridor Telemetry & Delay Predictions Table */}
      <div className="bg-white rounded border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F8FAFC]">
          <div>
            <h2 className="text-sm font-bold text-[#0B1C30]">
              Live Corridor Telemetry & Delay Predictions
            </h2>
            <p className="text-xs text-[#64748B]">
              Real-time synchronization with CRIS-COA dispatch stream
            </p>
          </div>
          <Link
            to="/monitoring"
            className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View Full Fleet ({stats.activeRakes ?? stats.totalMonitored ?? 0} Trains)</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#64748B] uppercase text-[11px] font-bold border-b border-[#E2E8F0]">
              <tr>
                <th className="py-3 px-4">Train No.</th>
                <th className="py-3 px-4">Train Name</th>
                <th className="py-3 px-4">Origin → Terminus</th>
                <th className="py-3 px-4">Sched. Arr</th>
                <th className="py-3 px-4">Predicted Arr</th>
                <th className="py-3 px-4">Variance</th>
                <th className="py-3 px-4">Active Model</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {recentTrains.map((train) => (
                <tr key={train.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-[#0B1C30]">
                    {train.number}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#0B1C30]">{train.name}</div>
                    <div className="text-[10px] text-[#64748B]">{train.priority}</div>
                  </td>
                  <td className="py-3 px-4 text-[#44474C]">
                    <div className="flex items-center gap-1 font-medium">
                      <span>{train.origin.code} ({train.origin.name.split(' ')[0]})</span>
                      <ArrowRight className="w-3 h-3 text-[#94A3B8]" />
                      <span>{train.destination.code} ({train.destination.name.split(' ')[0]})</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-[#44474C]">
                    {train.destination.schedArr}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold text-[#0B1C30]">
                    {train.destination.predArr}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">
                    <span className={train.delayMinutes > 15 ? 'text-[#EF4444]' : train.delayMinutes > 2 ? 'text-[#F59E0B]' : 'text-[#10B981]'}>
                      {train.delayVariance}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-medium border border-slate-200">
                      <Cpu className="w-3 h-3 text-[#2563EB]" />
                      {train.activeModel}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={train.status} delay={train.delayMinutes} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      to={`/trains/${train.id}`}
                      className="inline-flex items-center gap-1 bg-[#142B4A] hover:bg-[#1E3E62] text-white text-[11px] font-semibold px-2.5 py-1 rounded transition-all shadow-xs"
                    >
                      <span>Track</span>
                      <ChevronRight className="w-3 h-3" />
                    </Link>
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
