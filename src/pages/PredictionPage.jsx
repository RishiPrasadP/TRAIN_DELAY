import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  BrainCircuit,
  Cpu,
  Layers,
  Sparkles,
  Sliders,
  Calendar,
  Clock,
  Train,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Zap,
  Activity,
  Gauge,
  Info,
  Radio
} from 'lucide-react';
import { predictDelay, getLiveTrains, getStations, getMLModels, getMLHealth } from '../services/api';

export default function PredictionPage() {
  const [searchParams] = useSearchParams();
  const initialTrainId = searchParams.get('train') || '12637';

  // Live Trains, Stations & ML Metadata from Database / FastAPI
  const [trainsList, setTrainsList] = useState([]);
  const [stationsList, setStationsList] = useState([]);
  const [mlModels, setMlModels] = useState(null);
  const [mlHealth, setMlHealth] = useState(null);
  const [fleetLoading, setFleetLoading] = useState(true);
  const [fleetError, setFleetError] = useState(null);

  // Form State
  const [selectedTrainId, setSelectedTrainId] = useState(initialTrainId);
  const [targetStationCode, setTargetStationCode] = useState('');
  const [journeyDate, setJourneyDate] = useState(new Date().toISOString().split('T')[0]);
  const [priorDelay, setPriorDelay] = useState('0');
  const [modelType, setModelType] = useState('XGBoost Regressor + XGBoost Classifier');
  const [weather, setWeather] = useState('Normal');
  const [signalHold, setSignalHold] = useState(false);
  const [timeSlot, setTimeSlot] = useState('Peak (21:40)');
  const [isInferencing, setIsInferencing] = useState(false);
  const [predictionError, setPredictionError] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);

  useEffect(() => {
    const loadFleet = async () => {
      try {
        const [trainsRes, stationsRes, modelsRes, healthRes] = await Promise.allSettled([
          getLiveTrains(),
          getStations(),
          getMLModels(),
          getMLHealth(),
        ]);
        if (trainsRes.status === 'fulfilled' && Array.isArray(trainsRes.value) && trainsRes.value.length > 0) {
          setTrainsList(trainsRes.value);
          const matched = trainsRes.value.find(t => t.id === initialTrainId || t.number === initialTrainId);
          if (!matched) {
            setSelectedTrainId(trainsRes.value[0].number);
          }
        } else if (trainsRes.status === 'rejected') {
          setFleetError(trainsRes.reason?.response?.data?.detail || trainsRes.reason?.message || 'Unable to load trains from PostgreSQL.');
        }

        if (stationsRes.status === 'fulfilled' && Array.isArray(stationsRes.value) && stationsRes.value.length > 0) {
          setStationsList(stationsRes.value);
          const tbm = stationsRes.value.find(s => s.code === 'TBM');
          setTargetStationCode(tbm ? tbm.code : stationsRes.value[0].code);
        }
        if (modelsRes.status === 'fulfilled') setMlModels(modelsRes.value);
        if (healthRes.status === 'fulfilled') setMlHealth(healthRes.value);
      } catch (err) {
        setFleetError(err.response?.data?.detail || err.message || 'Unable to load trains from PostgreSQL.');
      } finally {
        setFleetLoading(false);
      }
    };
    loadFleet();
  }, [initialTrainId]);

  const selectedTrain = trainsList.find(t => t.id === selectedTrainId || t.number === selectedTrainId) || trainsList[0] || null;

  const handleRunInference = async (e) => {
    e.preventDefault();
    if (!selectedTrain) return;
    setIsInferencing(true);
    setPredictionError(null);

    try {
      const slotHour = timeSlot.includes('08:00') ? '08:00' : timeSlot.includes('14:00') ? '14:00' : timeSlot.includes('23:30') ? '23:30' : '21:40';
      const res = await predictDelay({
        trainNumber: selectedTrain.number,
        trainName: selectedTrain.name,
        currentDelay: Number(priorDelay || 0),
        stationCode: targetStationCode || selectedTrain.destination?.code || 'TBM',
        scheduledArrival: slotHour,
        journeyDate,
        modelType,
        weather,
        signalHold,
        timeSlot,
      });

      if (res && res.data) {
        setPredictionResult(res.data);
      }
    } catch (err) {
      setPredictionError(err.response?.data?.detail || err.message || 'Prediction request failed.');
    } finally {
      setIsInferencing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded border border-[#E2E8F0] p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#2563EB] mb-1">
              <span className={`w-2 h-2 rounded-full ${mlHealth?.models_loaded ? 'bg-[#10B981]' : 'bg-[#2563EB]'} animate-pulse`}></span>
              <span>
                {mlHealth?.models_loaded ? `ML Engine Ready • Latency ${mlHealth.inference_latency_avg}` : 'Checking ML Inference Engine...'}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[#0B1C30] tracking-tight">
              AI Delay Prediction Engine • Machine Learning Inference Lab
            </h1>
            <p className="text-xs text-[#64748B] mt-1 max-w-3xl leading-relaxed">
              {mlModels?.disclaimer || 'XGBoost Regression and Classification pipelines trained on Indian Railways Delays and Open-Meteo weather telemetry.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="bg-[#00174B] text-[#b3d1fd] px-3 py-1.5 rounded font-mono font-semibold flex items-center gap-1.5 border border-blue-900/50">
              <BrainCircuit className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>MAE: {mlModels?.regression?.mae ?? '—'}m • R²: {mlModels?.regression?.r2 ?? '—'}</span>
            </span>
            <span className="bg-[#EFF4FF] text-[#2563EB] px-3 py-1.5 rounded font-medium border border-blue-200">
              ROC-AUC: {mlModels?.classification?.roc_auc ?? '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Parameters Form (Left) + Outcome Card (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form */}
        <div className="lg:col-span-5 bg-white rounded border border-[#E2E8F0] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#2563EB]" />
              <h2 className="text-sm font-bold text-[#0B1C30]">
                Telemetry Inputs & Parameters
              </h2>
            </div>
            <span className="text-[10px] font-bold text-[#10B981] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              REALTIME SYNC
            </span>
          </div>

          <form onSubmit={handleRunInference} className="space-y-4 text-xs">
            {/* Train Selector */}
            <div>
              <label className="block text-[11px] font-semibold text-[#44474C] uppercase tracking-wider mb-1">
                Train Identity & Corridor
              </label>
              <select
                value={selectedTrainId}
                onChange={(e) => setSelectedTrainId(e.target.value)}
                disabled={fleetLoading || trainsList.length === 0}
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#0B1C30] font-semibold focus:border-[#2563EB] focus:outline-none"
              >
                {trainsList.length === 0 ? (
                  <option value="">{fleetLoading ? 'Loading fleet from database...' : 'No trains available'}</option>
                ) : (
                  trainsList.map((t) => (
                    <option key={t.id || t.number} value={t.number}>
                      #{t.number} — {t.name} ({t.origin?.code || 'MAS'} → {t.destination?.code || 'MDU'})
                    </option>
                  ))
                )}
              </select>
            </div>

            {fleetError && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded text-xs">
                {fleetError}
              </div>
            )}

            {/* Source & Destination Nodes */}
            {selectedTrain && (
              <div className="grid grid-cols-2 gap-3 p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
                <div>
                  <span className="text-[10px] text-[#64748B] uppercase font-bold">Source Node</span>
                  <div className="font-bold text-[#0B1C30] text-xs mt-0.5">{selectedTrain.origin?.name} ({selectedTrain.origin?.code})</div>
                  <div className="text-[10px] text-[#64748B]">Type: {selectedTrain.type}</div>
                </div>
                <div>
                  <span className="text-[10px] text-[#64748B] uppercase font-bold">Destination Node</span>
                  <div className="font-bold text-[#0B1C30] text-xs mt-0.5">{selectedTrain.destination?.name} ({selectedTrain.destination?.code})</div>
                  <div className="text-[10px] text-[#64748B]">Distance: {selectedTrain.distance || 0} km</div>
                </div>
              </div>
            )}

            {/* Target Station & Prior Observed Delay */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#44474C] uppercase tracking-wider mb-1">
                  Target Station
                </label>
                <select
                  value={targetStationCode}
                  onChange={(e) => setTargetStationCode(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-2.5 py-1.5 text-[#0B1C30] focus:border-[#2563EB] focus:outline-none"
                >
                  {stationsList.length > 0 ? (
                    stationsList.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} — {s.name}
                      </option>
                    ))
                  ) : (
                    <option value="">{fleetLoading ? 'Loading stations from PostgreSQL...' : 'No stations loaded'}</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#44474C] uppercase tracking-wider mb-1">
                  Prior Observed Delay (min)
                </label>
                <input
                  type="number"
                  min="0"
                  max="360"
                  value={priorDelay}
                  onChange={(e) => setPriorDelay(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-2.5 py-1.5 text-[#0B1C30] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            {/* Departure Slot & Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#44474C] uppercase tracking-wider mb-1">
                  Journey Date
                </label>
                <input
                  type="date"
                  value={journeyDate}
                  onChange={(e) => setJourneyDate(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-2.5 py-1.5 text-[#0B1C30] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#44474C] uppercase tracking-wider mb-1">
                  Departure Slot
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-2.5 py-1.5 text-[#0B1C30] focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="Peak (21:40)">Peak (21:40)</option>
                  <option value="Morning Peak (08:00)">Morning Peak (08:00)</option>
                  <option value="Off-Peak (14:00)">Off-Peak (14:00)</option>
                  <option value="Night (23:30)">Night (23:30)</option>
                </select>
              </div>
            </div>

            {/* Weather & Interlocking Signal Aspect */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#44474C] uppercase tracking-wider mb-1">
                  Weather Dynamics
                </label>
                <select
                  value={weather}
                  onChange={(e) => setWeather(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-2.5 py-1.5 text-[#0B1C30] focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="Normal">Clear Sky</option>
                  <option value="Light Rain">Light Rain / Wet Rail</option>
                  <option value="Heavy Rain">Heavy Monsoon (+8m)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#44474C] uppercase tracking-wider mb-1">
                  Signal / Interlocking
                </label>
                <select
                  value={signalHold ? 'Hold' : 'Clear'}
                  onChange={(e) => setSignalHold(e.target.value === 'Hold')}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-2.5 py-1.5 text-[#0B1C30] focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="Hold">Signal Hold at TBM (+14m)</option>
                  <option value="Clear">Clear Green Aspect</option>
                </select>
              </div>
            </div>

            {/* Model Architecture Selection */}
            <div>
              <label className="block text-[11px] font-semibold text-[#44474C] uppercase tracking-wider mb-1">
                ML Model Architecture
              </label>
              <select
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded px-3 py-2 text-xs text-[#0B1C30] font-medium focus:border-[#2563EB] focus:outline-none"
              >
                <option value="Dual-Model Ensemble (RF 0.46 : XGB 0.54)">Dual-Model Ensemble (Random Forest + XGBoost v3)</option>
                <option value="Random Forest Regressor">Random Forest Regressor (Historical Pattern Base)</option>
                <option value="XGBoost v3.2">XGBoost v3.2 (Gradient Boosted Real-Time Dynamic)</option>
              </select>
            </div>

            {/* Inference Submit Button */}
            <button
              type="submit"
              disabled={isInferencing}
              className="w-full bg-[#142B4A] hover:bg-[#1E3E62] text-white font-semibold py-2.5 rounded transition-all shadow-sm flex items-center justify-center gap-2 mt-4"
            >
              {isInferencing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Running ML Pipeline Inference...</span>
                </>
              ) : (
                <>
                  <BrainCircuit className="w-4 h-4 text-[#38BDF8]" />
                  <span>Execute ML Inference Pipeline</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Prediction Outcome */}
        <div className="lg:col-span-7 space-y-6">
          {predictionError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded text-xs text-red-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{predictionError}</span>
            </div>
          )}

          {!predictionResult ? (
            <div className="bg-white rounded border border-[#E2E8F0] p-8 shadow-xs text-center space-y-3">
              <BrainCircuit className="w-10 h-10 text-[#2563EB] mx-auto opacity-80" />
              <h2 className="text-sm font-bold text-[#0B1C30]">Ready for Live ML Delay Prediction</h2>
              <p className="text-xs text-[#64748B] max-w-md mx-auto">
                Select a train, target junction, weather parameters, and prior observed delay, then run the XGBoost inference pipeline to generate a statistical delay forecast.
              </p>
            </div>
          ) : (
          <div className="bg-white rounded border border-[#E2E8F0] p-5 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div>
                <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                  Inference Result (Statistical ML Estimate — Not Official NTES Update)
                </span>
                <h2 className="text-base font-bold text-[#0B1C30]">
                  Prediction Outcome: #{predictionResult.trainNumber} {predictionResult.trainName} ({predictionResult.stationCode})
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-[#2563EB] bg-[#EFF4FF] px-2.5 py-1 rounded border border-blue-200">
                Confidence {predictionResult.confidenceScore}%
              </span>
            </div>

            {/* Primary Result Banner */}
            <div className="p-4 bg-[#F8FAFC] rounded border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-medium text-[#64748B]">
                  Predicted Arrival Delay Variance:
                </span>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="text-3xl font-black text-[#0B1C30] font-mono">
                    {predictionResult.delayVariance}
                  </span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded border uppercase ${
                    predictionResult.predictedDelayMinutes > 15 
                      ? 'bg-red-50 text-red-800 border-red-200' 
                      : predictionResult.predictedDelayMinutes > 2 
                      ? 'bg-amber-50 text-amber-800 border-amber-200' 
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}>
                    {predictionResult.classification}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px] text-[#64748B]">Active Model Architecture</span>
                <div className="font-semibold text-xs text-[#0B1C30] mt-0.5">
                  {predictionResult.modelUsed}
                </div>
              </div>
            </div>

            {/* Probability Breakdown Distribution (Binary XGBoost Classifier Output) */}
            <div>
              <span className="text-xs font-bold text-[#0B1C30] uppercase tracking-wider block mb-2">
                XGBoost Binary Classification Probability (&gt; 15 min Threshold)
              </span>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-[#ECFDF5] rounded border border-[#A7F3D0]">
                  <span className="text-[10px] font-bold text-[#065F46] uppercase">On-Time (&le; 15 min)</span>
                  <div className="text-xl font-black text-[#065F46] font-mono mt-1">
                    {predictionResult.probabilityDistribution.onTime}%
                  </div>
                </div>

                <div className="p-3 bg-[#FEF2F2] rounded border border-[#FECACA]">
                  <span className="text-[10px] font-bold text-[#991B1B] uppercase">Delayed (&gt; 15 min)</span>
                  <div className="text-xl font-black text-[#991B1B] font-mono mt-1">
                    {predictionResult.probabilityDistribution.delayed ?? 0}%
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Contributions (SHAP bars) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-[#0B1C30] uppercase tracking-wider">
                  Key Contributing Feature Weights (SHAP Values)
                </span>
                <span className="text-[10px] text-[#64748B]">Impact Delta</span>
              </div>

              <div className="space-y-3">
                {predictionResult.featureContributions.map((fc, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#44474C] font-medium">{fc.feature}</span>
                      <span className={`font-mono font-bold ${
                        fc.direction === 'delay' ? 'text-[#EF4444]' : 'text-[#10B981]'
                      }`}>
                        {fc.unit}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#E2E8F0] rounded-sm overflow-hidden">
                      <div
                        className={`h-full rounded-sm ${
                          fc.direction === 'delay' ? 'bg-[#EF4444]' : 'bg-[#10B981]'
                        }`}
                        style={{ width: `${Math.min(100, Math.abs(fc.impact) * 9)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Dispatch Directive */}
            <div className="p-4 bg-[#EFF4FF] rounded border border-blue-200">
              <div className="flex items-center gap-2 mb-1.5">
                <Zap className="w-4 h-4 text-[#2563EB]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#142B4A]">
                  Recommended Operational Dispatch Directive
                </h3>
              </div>
              <p className="text-xs text-[#0B1C30] leading-relaxed">
                {predictionResult.recommendedDispatchAction}
              </p>
            </div>
          </div>
          )}
        </div>
      </div>

      {/* Active Model Telemetry & Feature Boundary Audit */}
      <div className="bg-white rounded border border-[#E2E8F0] p-5 shadow-xs">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B1C30] mb-3">
          Model Lineage &amp; Input Feature Boundaries
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-[#0B1C30]">Regression Model</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                {mlHealth?.models_loaded ? 'Loaded' : 'Pending'}
              </span>
            </div>
            <p className="text-[#64748B]">{mlModels?.regression?.selected_model || 'XGBoost Regressor'}</p>
          </div>

          <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-[#0B1C30]">Classification Model</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                ROC-AUC {mlModels?.classification?.roc_auc ?? '—'}
              </span>
            </div>
            <p className="text-[#64748B]">{mlModels?.classification?.selected_model || 'XGBoost Classifier'}</p>
          </div>

          <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-[#0B1C30]">Weather Inputs</span>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                {predictionResult?.dataAvailability?.weather_telemetry ? 'Active' : 'Form Input'}
              </span>
            </div>
            <p className="text-[#64748B]">Temperature, rainfall, humidity &amp; wind vector passed to 21-feature builder.</p>
          </div>

          <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-[#0B1C30]">Prediction Notice</span>
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                Statistical ML
              </span>
            </div>
            <p className="text-[#64748B]">Forecasts estimate delay probability and are not official NTES live positions.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
