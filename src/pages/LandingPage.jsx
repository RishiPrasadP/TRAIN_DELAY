import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Train,
  BrainCircuit,
  Activity,
  ArrowRight,
  ShieldAlert,
  BarChart3,
  CheckCircle2,
  Clock,
  Sparkles,
  Zap,
  Radio,
  Layers,
  ChevronRight,
  Gauge,
  Sliders,
  Database,
  Building2
} from 'lucide-react';
import { predictDelay, getLiveTrains, getDashboardStats, getMLHealth, getMLModels } from '../services/api';

export default function LandingPage() {
  const navigate = useNavigate();

  // Live Fleet, Stations & ML Telemetry from Backend
  const [fleetTrains, setFleetTrains] = useState([]);
  const [corridorStations, setCorridorStations] = useState([]);
  const [dashStats, setDashStats] = useState(null);
  const [mlHealth, setMlHealth] = useState(null);
  const [mlModels, setMlModels] = useState(null);
  const [fleetLoading, setFleetLoading] = useState(true);

  // Quick Predictor State
  const [selectedTrain, setSelectedTrain] = useState('');
  const [weather, setWeather] = useState('Clear / Normal');
  const [signalStatus, setSignalStatus] = useState('Normal');
  const [isPredicting, setIsPredicting] = useState(false);
  const [predictError, setPredictError] = useState(null);
  const [quickResult, setQuickResult] = useState(null);

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [trainsRes, dashRes, healthRes, modelsRes] = await Promise.allSettled([
          getLiveTrains(),
          getDashboardStats(),
          getMLHealth(),
          getMLModels(),
        ]);
        if (trainsRes.status === 'fulfilled' && Array.isArray(trainsRes.value) && trainsRes.value.length > 0) {
          setFleetTrains(trainsRes.value);
          setSelectedTrain(trainsRes.value[0].number);
        }
        if (dashRes.status === 'fulfilled' && dashRes.value) {
          setDashStats(dashRes.value.stats || null);
          setCorridorStations((dashRes.value.stations || []).slice(0, 4));
        }
        if (healthRes.status === 'fulfilled' && healthRes.value) {
          setMlHealth(healthRes.value);
        }
        if (modelsRes.status === 'fulfilled' && modelsRes.value) {
          setMlModels(modelsRes.value);
        }
      } finally {
        setFleetLoading(false);
      }
    };
    loadInitial();
  }, []);

  const handleQuickPredict = async (e) => {
    e.preventDefault();
    if (!selectedTrain) return;
    setIsPredicting(true);
    setPredictError(null);
    const chosenTrain = fleetTrains.find(t => t.number === selectedTrain || t.id === selectedTrain);

    try {
      const res = await predictDelay({
        trainNumber: chosenTrain?.number || selectedTrain,
        trainName: chosenTrain?.name || 'Express Service',
        stationCode: chosenTrain?.destination?.code || 'TBM',
        currentDelay: chosenTrain?.delayMinutes || 0,
        weather: weather.includes('Rain') ? 'Heavy Rain' : 'Normal',
        signalHold: signalStatus === 'Interlocking Hold',
        timeSlot: 'Peak',
      });
      setQuickResult(res.data);
    } catch (err) {
      setPredictError(err.response?.data?.detail || err.message || 'Backend ML service unavailable.');
    } finally {
      setIsPredicting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B1C30] flex flex-col font-sans">
      {/* Top Telemetry Ticker */}
      <div className="bg-[#0e1c2f] text-[#77849c] py-2 px-4 border-b border-[#1E3E62]/40 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
            <span className="text-white font-semibold">LIVE NOC FEED:</span>
            <span className="text-[#94A3B8]">Southern Railway MAS Ops Division • Chennai Sub-Zonal Matrix</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-[11px] font-mono">
            <span className="flex items-center gap-1.5">
              <Train className="w-3.5 h-3.5 text-[#38BDF8]" /> Monitored Trains: <strong className="text-white font-bold">{dashStats?.activeRakes ?? '—'}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-[#10B981]" /> Punctuality Index: <strong className="text-[#10B981] font-bold">{dashStats ? `${dashStats.punctualityRate}%` : '—'}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#F59E0B]" /> Inference Latency: <strong className="text-white font-bold">{mlHealth?.inference_latency_avg ?? '—'}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#38BDF8]" /> Classifier ROC-AUC: <strong className="text-[#38BDF8] font-bold">{mlModels?.classification?.roc_auc ? `${(mlModels.classification.roc_auc * 100).toFixed(1)}%` : '—'}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-[#2563EB] text-white flex items-center justify-center font-bold shadow-md shadow-blue-600/30">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black tracking-tight text-[#0B1C30]">
                RailPulse<span className="text-[#2563EB]">AI</span>
              </span>
              <span className="text-[10px] font-bold text-[#64748B] tracking-wider uppercase -mt-0.5">
                Railway Intelligence
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#44474C]">
            <a href="#features" className="hover:text-[#2563EB] transition-colors">Features</a>
            <a href="#corridor" className="hover:text-[#2563EB] transition-colors">Corridor Radar</a>
            <a href="#pipeline" className="hover:text-[#2563EB] transition-colors">ML Architecture</a>
            <a href="#predictor" className="hover:text-[#2563EB] transition-colors">Delay Predictor</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="bg-[#142B4A] hover:bg-[#1E3E62] text-white text-xs font-semibold px-4 py-2 rounded transition-all shadow-sm flex items-center gap-1.5"
            >
              <span>Operations NOC</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC] to-[#EFF4FF] py-14 lg:py-20 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-[#EFF4FF] border border-blue-200 text-[#2563EB] px-3 py-1 rounded-full text-xs font-bold tracking-tight">
                <BrainCircuit className="w-4 h-4" />
                <span>CRIS-COA INTEGRATED ENSEMBLE ENGINE</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B1C30] tracking-tight leading-[1.15]">
                Predict Delays.<br />
                Plan Smarter.<br />
                <span className="text-[#2563EB]">Travel Better.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#44474C] max-w-xl leading-relaxed">
                Intelligent railway monitoring and delay forecasting platform powered by trained Random Forest and XGBoost Machine Learning pipelines on Indian Railways Delays and Open-Meteo weather telemetry.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/dashboard"
                  className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm px-5 py-3 rounded shadow-md shadow-blue-600/20 flex items-center gap-2 transition-all"
                >
                  <span>Explore Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/monitoring"
                  className="bg-white hover:bg-slate-50 border border-[#CBD5E1] text-[#0B1C30] font-semibold text-sm px-5 py-3 rounded shadow-xs flex items-center gap-2 transition-all"
                >
                  <Train className="w-4 h-4 text-[#2563EB]" />
                  <span>Track Live Fleet</span>
                </Link>
              </div>

              {/* Sub-features list */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E2E8F0] text-xs text-[#64748B]">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#2563EB]" />
                  <span>Sub-60s SSI Block Refresh</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#10B981]" />
                  <span>IMD Doppler Precipitation</span>
                </div>
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#F59E0B]" />
                  <span>Basin Bridge BBQ Topology</span>
                </div>
              </div>
            </div>

            {/* Right Card: Quick AI Delay Predictor */}
            <div id="predictor" className="lg:col-span-5">
              <div className="bg-white rounded-lg border border-[#CBD5E1] shadow-lg p-5 relative overflow-hidden">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded bg-[#00174B] text-[#b3d1fd] flex items-center justify-center font-bold">
                      <Sliders className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-[#0B1C30]">Quick AI Delay Predictor</h2>
                      <p className="text-[10px] text-[#64748B]">Instant Ensemble ML Inference</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-[#10B981] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Live Ingestion
                  </span>
                </div>

                <form onSubmit={handleQuickPredict} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#44474C] uppercase tracking-wider mb-1">
                      Select Express / Superfast Service
                    </label>
                    <select
                      value={selectedTrain}
                      onChange={(e) => {
                        setSelectedTrain(e.target.value);
                        setQuickResult(null);
                      }}
                      className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#0B1C30] font-medium focus:outline-none focus:border-[#2563EB]"
                    >
                      {fleetTrains.length === 0 ? (
                        <option value="">{fleetLoading ? 'Loading fleet from PostgreSQL...' : 'Backend offline — start FastAPI server'}</option>
                      ) : (
                        fleetTrains.map((t) => (
                          <option key={t.id} value={t.number}>
                            {t.number} — {t.name} ({t.origin.code} → {t.destination.code})
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#44474C] uppercase tracking-wider mb-1">
                        Weather Condition
                      </label>
                      <select
                        value={weather}
                        onChange={(e) => setWeather(e.target.value)}
                        className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs text-[#0B1C30] focus:outline-none focus:border-[#2563EB]"
                      >
                        <option value="Clear / Normal">Clear / Normal</option>
                        <option value="Light Rain (Wet Rail)">Light Rain (Wet Rail)</option>
                        <option value="Monsoon / Heavy Downpour">Heavy Monsoon Rain</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#44474C] uppercase tracking-wider mb-1">
                        Interlocking Aspect
                      </label>
                      <select
                        value={signalStatus}
                        onChange={(e) => setSignalStatus(e.target.value)}
                        className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-2.5 py-1.5 text-xs text-[#0B1C30] focus:outline-none focus:border-[#2563EB]"
                      >
                        <option value="Normal">Clear (Green)</option>
                        <option value="Caution">Caution (Single Yellow)</option>
                        <option value="Interlocking Hold">Interlocking Signal Hold</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isPredicting || fleetTrains.length === 0}
                    className="w-full bg-[#142B4A] hover:bg-[#1E3E62] disabled:opacity-60 text-white font-semibold py-2.5 rounded transition-all shadow-sm flex items-center justify-center gap-2 mt-2"
                  >
                    {isPredicting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Computing ML Features...</span>
                      </>
                    ) : (
                      <>
                        <BrainCircuit className="w-4 h-4 text-[#38BDF8]" />
                        <span>Run AI Delay Forecast</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Quick Result Outcome */}
                {predictError && (
                  <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                    {predictError}
                  </div>
                )}

                {quickResult && (
                  <div className="mt-4 pt-3 border-t border-[#E2E8F0] bg-[#EFF4FF] -mx-5 -mb-5 p-4 border-b rounded-b-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold text-[#142B4A] uppercase tracking-wider">
                        Prediction Outcome
                      </span>
                      <span className="text-[10px] font-bold text-[#2563EB] bg-blue-100 px-2 py-0.5 rounded">
                        Confidence {quickResult.confidenceScore}%
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-2xl font-black text-[#0B1C30] tabular-nums">
                          {quickResult.delayVariance}
                        </span>
                        <span className="text-xs text-[#64748B] ml-2 font-medium">
                          ({quickResult.classification})
                        </span>
                      </div>
                      <Link
                        to={`/trains/${quickResult.trainNumber}`}
                        className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
                      >
                        <span>Full Timeline</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    <p className="mt-2 text-[11px] text-[#44474C] bg-white p-2 rounded border border-blue-200">
                      <strong>AI Dispatch Action:</strong> {quickResult.recommendedDispatchAction}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Corridor Radar Section */}
      <section id="corridor" className="py-14 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold text-[#2563EB] uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
              Corridor Telemetry
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1C30] mt-2">
              MAS – MS – TBM – CGL Quad-Track Corridor Radar
            </h2>
            <p className="text-sm text-[#64748B] mt-2">
              Live monitoring Southern Railway’s critical high-density suburban and express arterial corridor in real-time.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {corridorStations.length === 0 ? (
              <div className="col-span-4 text-center text-xs text-[#64748B] py-6">
                Connect backend server to inspect live corridor station telemetry.
              </div>
            ) : (
            corridorStations.map((stn) => (
              <div
                key={stn.code}
                className="bg-[#F8FAFC] border border-[#E2E8F0] p-5 rounded hover:border-[#2563EB] transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl font-black text-[#0B1C30] tracking-tight group-hover:text-[#2563EB] transition-colors">
                    {stn.code}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                    stn.occupancy.includes('High') 
                      ? 'bg-amber-50 text-amber-800 border-amber-200' 
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}>
                    {stn.occupancy}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#44474C] mb-4">
                  {stn.name}
                </div>
                <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                  <span className="text-[#64748B]">Active Section Fleet:</span>
                  <strong className="text-[#0B1C30] font-bold">{stn.activeRuns} Rakes</strong>
                </div>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className="text-[#64748B]">SSI Ingestion Latency:</span>
                  <span className="text-[#2563EB] font-mono font-semibold">{stn.latency}</span>
                </div>
              </div>
            ))
            )}
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section id="features" className="py-16 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-[#2563EB] uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1C30] mt-2">
              Intelligent Rail Infrastructure Powered by AI
            </h2>
            <p className="text-sm text-[#64748B] mt-2">
              Eliminate speculative delays through high-density telemetry, multi-factor machine learning, and automated passenger notifications.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded border border-[#E2E8F0] shadow-sm hover:border-[#2563EB] transition-all">
              <div className="w-10 h-10 rounded bg-[#EFF4FF] text-[#2563EB] flex items-center justify-center mb-4">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0B1C30] mb-2">AI Delay Prediction</h3>
              <p className="text-xs text-[#64748B] leading-relaxed mb-4">
                XGBoost Regressor &amp; Classifier pipelines estimating arrival delay minutes and delay probability ({mlModels?.classification?.roc_auc ? `${(mlModels.classification.roc_auc * 100).toFixed(1)}% ROC-AUC` : 'evaluated on holdout data'}).
              </p>
              <Link to="/predict" className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1">
                <span>Inference Lab</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white p-6 rounded border border-[#E2E8F0] shadow-sm hover:border-[#2563EB] transition-all">
              <div className="w-10 h-10 rounded bg-[#ECFDF5] text-[#10B981] flex items-center justify-center mb-4">
                <Train className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0B1C30] mb-2">Real-Time Train Monitoring</h3>
              <p className="text-xs text-[#64748B] leading-relaxed mb-4">
                Live transponder tracking, block signal states, and dynamic delay trajectories for 140+ active rakes.
              </p>
              <Link to="/monitoring" className="text-xs font-semibold text-[#10B981] hover:underline flex items-center gap-1">
                <span>Fleet Telemetry</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white p-6 rounded border border-[#E2E8F0] shadow-sm hover:border-[#2563EB] transition-all">
              <div className="w-10 h-10 rounded bg-[#FFFBEB] text-[#F59E0B] flex items-center justify-center mb-4">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0B1C30] mb-2">Smart Passenger Alerts</h3>
              <p className="text-xs text-[#64748B] leading-relaxed mb-4">
                Automated dispatch alerts, interlocking fault warnings, and multi-channel SMS / station display broadcasts.
              </p>
              <Link to="/alerts" className="text-xs font-semibold text-[#F59E0B] hover:underline flex items-center gap-1">
                <span>Alerts Center</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white p-6 rounded border border-[#E2E8F0] shadow-sm hover:border-[#2563EB] transition-all">
              <div className="w-10 h-10 rounded bg-[#F8FAFC] text-[#142B4A] flex items-center justify-center mb-4 border border-slate-200">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0B1C30] mb-2">Historical Data Analytics</h3>
              <p className="text-xs text-[#64748B] leading-relaxed mb-4">
                Bottleneck detection, corridor efficiency heatmaps, and continuous SHAP-based feature importance audits.
              </p>
              <Link to="/analytics" className="text-xs font-semibold text-[#142B4A] hover:underline flex items-center gap-1">
                <span>Analytics Dashboard</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ML Pipeline Architecture */}
      <section id="pipeline" className="py-16 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-[#2563EB] uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
              System Pipeline
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1C30] mt-2">
              How RailPulse AI Works
            </h2>
            <p className="text-sm text-[#64748B] mt-2">
              From raw CRIS electronic interlocking logs to actionable dispatch directives in milliseconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            <div className="bg-[#F8FAFC] p-5 rounded border border-[#E2E8F0] flex flex-col justify-between">
              <div>
                <span className="text-xs font-mono font-bold text-[#2563EB] mb-2 block">PHASE 01</span>
                <h3 className="text-sm font-bold text-[#0B1C30] mb-1.5">Telemetry Ingestion</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Real-time ingestion of CRIS-COA timetable logs, GPS transponders, and electronic interlocking (SSI) signals every 2.4 seconds.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E2E8F0] text-[11px] text-[#2563EB] font-semibold">
                ✓ 48M+ Events Processed
              </div>
            </div>

            <div className="bg-[#F8FAFC] p-5 rounded border border-[#E2E8F0] flex flex-col justify-between">
              <div>
                <span className="text-xs font-mono font-bold text-[#2563EB] mb-2 block">PHASE 02</span>
                <h3 className="text-sm font-bold text-[#0B1C30] mb-1.5">Feature Engineering</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Dynamic computation of section headway margins, passenger boarding dwell delays, and IMD Doppler rain radar wet rail factors.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E2E8F0] text-[11px] text-[#2563EB] font-semibold">
                ✓ 42 Real-time Features
              </div>
            </div>

            <div className="bg-[#F8FAFC] p-5 rounded border border-[#E2E8F0] flex flex-col justify-between">
              <div>
                <span className="text-xs font-mono font-bold text-[#2563EB] mb-2 block">PHASE 03</span>
                <h3 className="text-sm font-bold text-[#0B1C30] mb-1.5">Ensemble ML Inference</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Dual-model inference combining Random Forest (historical patterns) and XGBoost v3 (real-time signal hold propagation).
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E2E8F0] text-[11px] text-[#2563EB] font-semibold">
                ✓ {mlHealth?.inference_latency_avg ? `${mlHealth.inference_latency_avg} Avg Inference` : 'Real-Time Inference'}
              </div>
            </div>

            <div className="bg-[#F8FAFC] p-5 rounded border border-[#E2E8F0] flex flex-col justify-between">
              <div>
                <span className="text-xs font-mono font-bold text-[#2563EB] mb-2 block">PHASE 04</span>
                <h3 className="text-sm font-bold text-[#0B1C30] mb-1.5">Proactive Action & Alerts</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Automated section loop dispatch recommendations, platform hold interventions, and SMS broadcast to passengers.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E2E8F0] text-[11px] text-[#10B981] font-semibold">
                ✓ Automated Resolution
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Scale Stats */}
      <section className="py-14 bg-[#0e1c2f] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <h3 className="text-xs font-bold text-[#38BDF8] uppercase tracking-wider">
              Operational Scale
            </h3>
            <h2 className="text-2xl font-black mt-1">
              Proven Reliability on Chennai's Densest Transit Corridors
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-4 rounded bg-[#00174B]/70 border border-blue-900/50">
              <span className="text-3xl lg:text-4xl font-black text-white tabular-nums">{dashStats?.totalPredictions ?? '—'}</span>
              <p className="text-xs text-[#94A3B8] mt-1 font-medium">Predictions Stored in PostgreSQL</p>
            </div>
            <div className="p-4 rounded bg-[#00174B]/70 border border-blue-900/50">
              <span className="text-3xl lg:text-4xl font-black text-[#10B981] tabular-nums">
                {mlModels?.classification?.roc_auc ? `${(mlModels.classification.roc_auc * 100).toFixed(1)}%` : '—'}
              </span>
              <p className="text-xs text-[#94A3B8] mt-1 font-medium">XGBoost Classifier ROC-AUC</p>
            </div>
            <div className="p-4 rounded bg-[#00174B]/70 border border-blue-900/50">
              <span className="text-3xl lg:text-4xl font-black text-[#38BDF8] tabular-nums">{mlHealth?.inference_latency_avg ?? '—'}</span>
              <p className="text-xs text-[#94A3B8] mt-1 font-medium">ML Inference Latency</p>
            </div>
            <div className="p-4 rounded bg-[#00174B]/70 border border-blue-900/50">
              <span className="text-3xl lg:text-4xl font-black text-[#F59E0B] tabular-nums">{dashStats?.activeRakes ?? '—'}</span>
              <p className="text-xs text-[#94A3B8] mt-1 font-medium">Registered Fleet Trains</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-[#0B192C] text-[#77849c] py-10 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded bg-[#2563EB] text-white flex items-center justify-center font-bold">
              <Activity className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold text-white tracking-tight">
              RailPulse AI — Southern Railway Division Dispatch & Passenger Information System
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[#94A3B8]">
            <Link to="/dashboard" className="hover:text-white transition-colors">Operations NOC</Link>
            <Link to="/monitoring" className="hover:text-white transition-colors">Fleet Monitoring</Link>
            <Link to="/predict" className="hover:text-white transition-colors">Inference Lab</Link>
            <Link to="/alerts" className="hover:text-white transition-colors">Alerts Gateway</Link>
            <Link to="/analytics" className="hover:text-white transition-colors">Analytics</Link>
            <Link to="/data-management" className="hover:text-white transition-colors">Datasets</Link>
          </div>

          <span className="text-[11px] text-slate-500">
            © 2024 RailPulse AI. Built for Modern High-Speed Rail Operations.
          </span>
        </div>
      </footer>
    </div>
  );
}
