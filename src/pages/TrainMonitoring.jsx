import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Train,
  Search,
  Filter,
  RefreshCw,
  Radio,
  Clock,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  ChevronRight,
  ShieldAlert,
  Zap,
  Activity,
  Gauge
} from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import { getLiveTrains } from '../services/api';

export default function TrainMonitoring() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedStation, setSelectedStation] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedType, setSelectedType] = useState('All');

  const fetchTrains = async () => {
    setIsRefreshing(true);
    setError(null);
    try {
      const result = await getLiveTrains({
        search,
        station: selectedStation,
        status: selectedStatus,
        type: selectedType
      });
      setTrains(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to load fleet records from PostgreSQL.');
      setTrains([]);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTrains();
  }, [search, selectedStation, selectedStatus, selectedType]);

  const counts = {
    all: trains.length,
    onTime: trains.filter(t => t.status === 'On-Time').length,
    delayed: trains.filter(t => t.status === 'Delayed').length,
    severe: trains.filter(t => t.status === 'Severely Delayed' || t.status === 'Severe').length,
  };

  return (
    <div className="space-y-6">
      {/* Top Telemetry Header */}
      <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-[#142B4A] text-white flex items-center justify-center font-bold">
            <Radio className="w-4 h-4 text-[#38BDF8] animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-[#0B1C30]">
                Live Fleet Telemetry & Signal Dispatch
              </h1>
              <span className="bg-[#EFF4FF] text-[#2563EB] text-[10px] font-bold px-2 py-0.5 rounded border border-blue-200">
                Zone: SR / MAS Division
              </span>
            </div>
            <p className="text-xs text-[#64748B]">
              Real-time GPS transponder feed, electronic interlocking status, and XGBoost AI delay trajectories
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-2 bg-[#F8FAFC] px-3 py-1.5 rounded border border-[#E2E8F0] font-mono">
            <Clock className="w-3.5 h-3.5 text-[#64748B]" />
            <span className="text-[#0B1C30] font-bold">14:32:05 IST</span>
            <span className="text-[#64748B]">• Sync: 15s</span>
          </div>

          <button
            onClick={fetchTrains}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 bg-[#142B4A] hover:bg-[#1E3E62] text-white px-3 py-1.5 rounded font-semibold transition-all shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Feed</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search train no. or name..."
              className="w-full bg-[#F8FAFC] pl-9 pr-3 py-2 text-xs text-[#0B1C30] placeholder:text-[#64748B] rounded border border-[#CBD5E1] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {/* Station Filter */}
          <div>
            <select
              value={selectedStation}
              onChange={(e) => setSelectedStation(e.target.value)}
              className="w-full bg-[#F8FAFC] px-3 py-2 text-xs text-[#0B1C30] rounded border border-[#CBD5E1] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="All">All Stations</option>
              <option value="MAS">Chennai Central (MAS)</option>
              <option value="MS">Chennai Egmore (MS)</option>
              <option value="TBM">Tambaram (TBM)</option>
              <option value="AJJ">Arakkonam (AJJ)</option>
              <option value="CGL">Chengalpattu (CGL)</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-[#F8FAFC] px-3 py-2 text-xs text-[#0B1C30] rounded border border-[#CBD5E1] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="On-Time">On-Time (±2m)</option>
              <option value="Delayed">Delayed (3-15m)</option>
              <option value="Severely Delayed">Severely Delayed (&gt;15m)</option>
            </select>
          </div>

          {/* Train Type */}
          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-[#F8FAFC] px-3 py-2 text-xs text-[#0B1C30] rounded border border-[#CBD5E1] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="All">All Types</option>
              <option value="Superfast Express">Superfast Express</option>
              <option value="Vande Bharat">Vande Bharat</option>
              <option value="Suburban EMU">Suburban EMU</option>
              <option value="Mail / Express">Mail / Express</option>
            </select>
          </div>
        </div>

        {/* Quick Filter Status Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F1F5F9] text-xs">
          <span className="text-[#64748B] font-semibold text-[11px] uppercase mr-1">Corridor Filter:</span>
          
          <button
            onClick={() => setSelectedStatus('All')}
            className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all ${
              selectedStatus === 'All'
                ? 'bg-[#142B4A] text-white shadow-xs'
                : 'bg-slate-100 text-[#44474C] hover:bg-slate-200'
            }`}
          >
            <span>All Active</span>
            <span className="font-mono bg-black/20 text-white px-1.5 py-0.2 rounded-full text-[10px]">
              {counts.all}
            </span>
          </button>

          <button
            onClick={() => setSelectedStatus('On-Time')}
            className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all ${
              selectedStatus === 'On-Time'
                ? 'bg-[#10B981] text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
            }`}
          >
            <span>On-Time</span>
            <span className="font-mono bg-emerald-700/20 px-1.5 py-0.2 rounded-full text-[10px]">
              {counts.onTime}
            </span>
          </button>

          <button
            onClick={() => setSelectedStatus('Delayed')}
            className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all ${
              selectedStatus === 'Delayed'
                ? 'bg-[#F59E0B] text-white shadow-xs'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
            }`}
          >
            <span>Delayed (3-15m)</span>
            <span className="font-mono bg-amber-700/20 px-1.5 py-0.2 rounded-full text-[10px]">
              {counts.delayed}
            </span>
          </button>

          <button
            onClick={() => setSelectedStatus('Severely Delayed')}
            className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all ${
              selectedStatus === 'Severely Delayed'
                ? 'bg-[#EF4444] text-white shadow-xs'
                : 'bg-red-50 text-red-800 hover:bg-red-100 border border-red-200'
            }`}
          >
            <span>Severely Delayed (&gt;15m)</span>
            <span className="font-mono bg-red-700/20 px-1.5 py-0.2 rounded-full text-[10px]">
              {counts.severe}
            </span>
          </button>
        </div>
      </div>

      {/* Interactive Corridor Track Schematic View */}
      <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]"></span>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B1C30]">
              Real-Time Block Interlocking Schematic (MAS – MS – TBM – CGL)
            </h2>
          </div>
          <span className="text-[10px] font-mono text-[#64748B]">
            SSI Interlock Refresh: 2.4s
          </span>
        </div>

        {/* Graphical track pipeline */}
        <div className="p-3 bg-[#0B192C] rounded-lg text-white">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-2 relative">
            {/* Track 1 Node: MAS */}
            <div className="flex flex-col items-center z-10">
              <span className="text-xs font-black text-[#38BDF8]">MAS</span>
              <span className="text-[9px] text-[#94A3B8]">Chennai Central</span>
              <div className="w-4 h-4 rounded-full bg-[#10B981] border-2 border-white mt-1 shadow-sm"></div>
              <span className="text-[10px] font-mono text-emerald-400 mt-1">Clear Green</span>
            </div>

            <div className="hidden md:flex flex-1 items-center justify-center relative">
              <div className="w-full h-1 bg-[#1E3E62]"></div>
              <div className="absolute bg-[#2563EB] text-white text-[9px] px-2 py-0.5 rounded font-mono flex items-center gap-1">
                <Train className="w-3 h-3" /> 20607 VB (128 km/h)
              </div>
            </div>

            {/* Track 2 Node: MS */}
            <div className="flex flex-col items-center z-10">
              <span className="text-xs font-black text-[#38BDF8]">MS</span>
              <span className="text-[9px] text-[#94A3B8]">Chennai Egmore</span>
              <div className="w-4 h-4 rounded-full bg-[#10B981] border-2 border-white mt-1"></div>
              <span className="text-[10px] font-mono text-emerald-400 mt-1">PF 4/5 Norm</span>
            </div>

            <div className="hidden md:flex flex-1 items-center justify-center relative">
              <div className="w-full h-1 bg-[#F59E0B]/60"></div>
              <div className="absolute bg-[#F59E0B] text-slate-900 text-[9px] font-bold px-2 py-0.5 rounded font-mono flex items-center gap-1">
                <Train className="w-3 h-3" /> 12637 SF (+18m)
              </div>
            </div>

            {/* Track 3 Node: TBM */}
            <div className="flex flex-col items-center z-10">
              <span className="text-xs font-black text-[#F59E0B]">TBM</span>
              <span className="text-[9px] text-[#94A3B8]">Tambaram</span>
              <div className="w-4 h-4 rounded-full bg-[#F59E0B] border-2 border-white mt-1"></div>
              <span className="text-[10px] font-mono text-amber-400 mt-1">Caution Pt 41</span>
            </div>

            <div className="hidden md:flex flex-1 items-center justify-center relative">
              <div className="w-full h-1 bg-[#EF4444]/60"></div>
              <div className="absolute bg-[#EF4444] text-white text-[9px] font-bold px-2 py-0.5 rounded font-mono flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> 16127 Held (+42m)
              </div>
            </div>

            {/* Track 4 Node: CGL */}
            <div className="flex flex-col items-center z-10">
              <span className="text-xs font-black text-[#EF4444]">CGL</span>
              <span className="text-[9px] text-[#94A3B8]">Chengalpattu</span>
              <div className="w-4 h-4 rounded-full bg-[#EF4444] border-2 border-white mt-1"></div>
              <span className="text-[10px] font-mono text-red-400 mt-1">Interlock Block 3B</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Telemetry Table */}
      <div className="bg-white rounded border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#64748B] uppercase text-[11px] font-bold border-b border-[#E2E8F0]">
              <tr>
                <th className="py-3 px-4">Train & Rake</th>
                <th className="py-3 px-4">Route Segment</th>
                <th className="py-3 px-4">Section Block Location</th>
                <th className="py-3 px-4">Sch / Pred Arrival</th>
                <th className="py-3 px-4">Delay Var</th>
                <th className="py-3 px-4">Speed</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Dispatch Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {error ? (
                <tr>
                  <td colSpan={8} className="py-8 px-4 text-center text-xs text-red-600">
                    {error}
                  </td>
                </tr>
              ) : trains.length === 0 && !loading ? (
                <tr>
                  <td colSpan={8} className="py-8 px-4 text-center text-xs text-[#64748B]">
                    No trains match the selected filters.
                  </td>
                </tr>
              ) : (
              trains.map((train) => (
                <tr key={train.id} className="hover:bg-[#F8FAFC] transition-colors">
                  {/* Train Identity */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        train.typeCode === 'VB' ? 'bg-blue-100 text-blue-800' :
                        train.typeCode === 'SF' ? 'bg-purple-100 text-purple-800' :
                        train.typeCode === 'EMU' ? 'bg-emerald-100 text-emerald-800' :
                        'bg-slate-100 text-slate-800'
                      }`}>
                        {train.typeCode}
                      </span>
                      <div>
                        <div className="font-mono font-bold text-[#0B1C30] flex items-center gap-1.5">
                          {train.number}
                        </div>
                        <div className="font-medium text-[#44474C] text-[11px] truncate max-w-[150px]">
                          {train.name}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Route Segment */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5 font-medium text-[#0B1C30]">
                      <span>{train.origin.code}</span>
                      <ArrowRight className="w-3 h-3 text-[#94A3B8]" />
                      <span>{train.destination.code}</span>
                    </div>
                    <div className="text-[10px] text-[#64748B] truncate max-w-[160px]">
                      {train.route}
                    </div>
                  </td>

                  {/* Section Block Location */}
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[#0B1C30] flex items-center gap-1">
                      {train.delayMinutes > 15 && <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444]" />}
                      <span>{train.currentLocation.station}</span>
                    </div>
                    <div className="text-[10px] text-[#64748B] font-mono">
                      {train.currentLocation.block}
                    </div>
                  </td>

                  {/* Sch / Pred Arrival */}
                  <td className="py-3.5 px-4 font-mono">
                    <div className="text-[#44474C]">
                      Sch: {train.destination.schedArr}
                    </div>
                    <div className="font-bold text-[#0B1C30]">
                      Pred: {train.destination.predArr}
                    </div>
                  </td>

                  {/* Delay Var */}
                  <td className="py-3.5 px-4 font-mono font-bold">
                    <span className={train.delayMinutes > 15 ? 'text-[#EF4444]' : train.delayMinutes > 2 ? 'text-[#F59E0B]' : 'text-[#10B981]'}>
                      {train.delayVariance}
                    </span>
                  </td>

                  {/* Speed */}
                  <td className="py-3.5 px-4 font-mono">
                    <span className={`font-semibold ${train.speed === 0 ? 'text-[#EF4444]' : 'text-[#0B1C30]'}`}>
                      {train.speed === 0 ? '0 Halted' : `${train.speed} km/h`}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4">
                    <StatusBadge status={train.status} delay={train.delayMinutes} />
                  </td>

                  {/* Dispatch Control Action */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {train.delayMinutes > 15 ? (
                        <Link
                          to={`/predict?train=${train.id}`}
                          className="bg-[#EF4444] hover:bg-[#DC2626] text-white text-[11px] font-semibold px-2.5 py-1 rounded transition-all shadow-xs flex items-center gap-1"
                        >
                          <Zap className="w-3 h-3" />
                          <span>AI Intervene</span>
                        </Link>
                      ) : (
                        <Link
                          to={`/trains/${train.id}`}
                          className="bg-[#142B4A] hover:bg-[#1E3E62] text-white text-[11px] font-semibold px-2.5 py-1 rounded transition-all shadow-xs flex items-center gap-1"
                        >
                          <span>Inspect</span>
                          <ChevronRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
