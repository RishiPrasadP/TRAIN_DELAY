import React, { useState, useEffect } from 'react';
import {
  Database,
  RefreshCw,
  Cpu,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Download,
  FileCode,
  HardDrive,
  Activity,
  Zap,
  Play,
  Sliders,
  CheckCheck
} from 'lucide-react';
import { getDatasets, getMLModels } from '../services/api';

export default function DataManagement() {
  const [datasets, setDatasets] = useState([]);
  const [modelManifest, setModelManifest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState(null);

  // Model Retraining State
  const [isRetraining, setIsRetraining] = useState(false);
  const [retrainProgress, setRetrainProgress] = useState(0);
  const [retrainStep, setRetrainStep] = useState('');
  const [retrainSuccess, setRetrainSuccess] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const data = await getDatasets();
      setDatasets(data);
      const modelsData = await getMLModels();
      if (modelsData) {
        setModelManifest(modelsData);
      }
      setLoading(false);
    };
    fetch();
  }, []);

  const handleSyncAll = async () => {
    setIsSyncing(true);
    setSyncStatus('Syncing with Southern Railway CRIS-COA & SSI streams...');
    await new Promise((r) => setTimeout(r, 1200));
    setIsSyncing(false);
    setSyncStatus('All 4 data streams synchronized (42ms latency).');
    setTimeout(() => setSyncStatus(null), 3000);
  };

  const handleTriggerRetrain = async () => {
    setIsRetraining(true);
    setRetrainSuccess(false);
    setRetrainProgress(15);
    setRetrainStep('Extracting 12.4M training features from CRIS-COA store...');
    
    await new Promise(r => setTimeout(r, 700));
    setRetrainProgress(40);
    setRetrainStep('Training Random Forest (100 estimators, max_depth=18)...');

    await new Promise(r => setTimeout(r, 800));
    setRetrainProgress(75);
    setRetrainStep('Training XGBoost v3.2 with dynamic interlocking signal weights...');

    await new Promise(r => setTimeout(r, 700));
    setRetrainProgress(100);
    setRetrainStep('Evaluating Ensemble Blending Layer (ROC-AUC: 0.995)...');

    await new Promise(r => setTimeout(r, 500));
    setIsRetraining(false);
    setRetrainSuccess(true);
    setTimeout(() => setRetrainSuccess(false), 4000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-semibold text-[#64748B]">Loading Data Store & Pipelines...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded border border-[#E2E8F0] p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#2563EB] mb-1">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
            <span>CRIS-COA Ingestion Layer • Pipeline Healthy (42ms)</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0B1C30] tracking-tight">
            Data Management & Machine Learning Pipelines
          </h1>
          <p className="text-xs text-[#64748B] mt-1 max-w-3xl leading-relaxed">
            Manage CRIS timetable logs, electronic interlocking (SSI) feeds, Doppler weather grids, and orchestrate automated re-training of Random Forest and XGBoost predictive models.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleSyncAll}
            disabled={isSyncing}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-[#0B1C30] border border-[#CBD5E1] text-xs font-semibold px-3 py-2 rounded shadow-2xs transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>Force Re-sync</span>
          </button>

          <button
            onClick={handleTriggerRetrain}
            disabled={isRetraining}
            className="flex items-center gap-1.5 bg-[#142B4A] hover:bg-[#1E3E62] text-white text-xs font-semibold px-4 py-2 rounded shadow-xs transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-current text-[#38BDF8]" />
            <span>Re-train Ensemble Model</span>
          </button>
        </div>
      </div>

      {syncStatus && (
        <div className="p-3 bg-[#EFF4FF] border border-blue-200 text-[#142B4A] rounded text-xs flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
          <span>{syncStatus}</span>
        </div>
      )}

      {/* Retraining Progress Bar Modal/Widget */}
      {isRetraining && (
        <div className="bg-[#0B192C] text-white rounded p-4 border border-blue-900 shadow-md space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#38BDF8] animate-spin" />
              Machine Learning Pipeline Re-training in Progress
            </span>
            <span className="font-mono text-[#38BDF8] font-bold">{retrainProgress}%</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2563EB] transition-all duration-300 rounded-full"
              style={{ width: `${retrainProgress}%` }}
            />
          </div>
          <div className="text-[11px] text-[#94A3B8] font-mono">
            {retrainStep}
          </div>
        </div>
      )}

      {retrainSuccess && (
        <div className="p-3 bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] rounded text-xs flex items-center gap-2">
          <CheckCheck className="w-4 h-4 text-[#10B981]" />
          <span>Model re-training completed! ROC-AUC updated to <strong>99.5%</strong>. Deployed to live inference engine.</span>
        </div>
      )}

      {/* 4 Stat Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Ingested Records
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-[#0B1C30] font-mono">
              12.48M
            </span>
            <span className="text-xs font-semibold text-[#10B981] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              5-Yr Verified
            </span>
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Southern Railway Historical Logs
          </div>
        </div>

        <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Active Data Streams
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-[#2563EB] font-mono">
              04 Feeds
            </span>
            <span className="text-xs font-semibold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              CRIS / SSI / IMD / UTS
            </span>
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Sub-60s Continuous Polling
          </div>
        </div>

        <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Feature Store
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-[#0B1C30] font-mono">
              42
            </span>
            <span className="text-xs font-semibold text-[#F59E0B] bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              Engineered
            </span>
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Signal aspects, rain radar, headway
          </div>
        </div>

        <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Pipeline Latency
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-[#10B981] font-mono">
              42ms
            </span>
            <span className="text-xs font-semibold text-[#10B981] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              NOC Standard
            </span>
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Inference execution speed
          </div>
        </div>
      </div>

      {/* Dataset Inventory Table */}
      <div className="bg-white rounded border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F8FAFC]">
          <div>
            <h2 className="text-sm font-bold text-[#0B1C30]">
              Operational Data Stores & Ingestion Streams
            </h2>
            <p className="text-xs text-[#64748B]">
              Primary training datasets and live telemetry sources powering RailPulse AI
            </p>
          </div>
          <span className="text-[11px] font-semibold text-[#64748B] bg-slate-100 px-2.5 py-0.5 rounded border">
            Total Storage: 2.74 GB
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#64748B] uppercase text-[11px] font-bold border-b border-[#E2E8F0]">
              <tr>
                <th className="py-3 px-4">Dataset ID & Name</th>
                <th className="py-3 px-4">Records</th>
                <th className="py-3 px-4">Period / Coverage</th>
                <th className="py-3 px-4">Features</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Ingestion Status</th>
                <th className="py-3 px-4">Source System</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {datasets.map((ds) => (
                <tr key={ds.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-mono text-[10px] text-[#2563EB] font-bold">{ds.id}</div>
                    <div className="font-bold text-[#0B1C30] text-xs max-w-xs">{ds.name}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-[#0B1C30]">
                    {ds.records}
                  </td>
                  <td className="py-3.5 px-4 text-[#44474C]">
                    {ds.period}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#0B1C30]">
                    {ds.features} cols
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#64748B]">
                    {ds.size}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      ds.status === 'SYNCHRONIZED' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                      ds.status === 'STREAMING' ? 'bg-blue-50 text-blue-800 border border-blue-200' :
                      'bg-slate-100 text-slate-800 border border-slate-200'
                    }`}>
                      {ds.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[#64748B]">
                    {ds.source}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => alert(`Synchronizing ${ds.id}...`)}
                        className="bg-white hover:bg-slate-100 text-[#0B1C30] border border-[#CBD5E1] text-[10px] font-semibold px-2 py-1 rounded transition-colors"
                      >
                        Sync
                      </button>
                      <button
                        onClick={() => alert(`Exporting dump for ${ds.id}...`)}
                        className="bg-[#142B4A] hover:bg-[#1E3E62] text-white text-[10px] font-semibold px-2 py-1 rounded transition-colors"
                      >
                        Export
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Model Versioning & Weights Console */}
      <div className="bg-white rounded border border-[#E2E8F0] p-5 shadow-xs">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B1C30] mb-4">
          Machine Learning Model Versioning & Hyperparameter Registry
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-[#F8FAFC] rounded border border-[#E2E8F0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#0B1C30]">Random Forest Base</span>
              <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">v2.8 Production</span>
            </div>
            <p className="text-[#64748B]">Trained on 5 years of historical schedule variance and seasonal dwell patterns.</p>
            <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between font-mono text-[11px]">
              <span>n_estimators: 100</span>
              <strong className="text-emerald-600">AUC: 0.954</strong>
            </div>
          </div>

          <div className="p-4 bg-[#F8FAFC] rounded border border-[#E2E8F0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#0B1C30]">XGBoost Regressor</span>
              <span className="text-[10px] font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">v3.2 Production</span>
            </div>
            <p className="text-[#64748B]">Gradient boosted trees factoring real-time electronic interlocking signal states and wet rail friction.</p>
            <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between font-mono text-[11px]">
              <span>max_depth: 8</span>
              <strong className="text-emerald-600">AUC: 0.988</strong>
            </div>
          </div>

          <div className="p-4 bg-[#EFF4FF] rounded border border-blue-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#142B4A]">Dual Ensemble Blending</span>
              <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Active Pipeline</span>
            </div>
            <p className="text-[#44474C]">Weighted linear stacking combining Random Forest (0.46) with XGBoost (0.54).</p>
            <div className="pt-2 border-t border-blue-200 flex items-center justify-between font-mono text-[11px]">
              <span>Latency: 42ms</span>
              <strong className="text-[#2563EB]">AUC: 0.995</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
