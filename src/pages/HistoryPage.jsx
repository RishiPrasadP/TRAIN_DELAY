import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { History, Lock, RefreshCw, AlertTriangle, BrainCircuit, Clock } from 'lucide-react';
import { getPredictionHistory, isAuthenticated } from '../services/api';

export default function HistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const loggedIn = isAuthenticated();

  const loadHistory = async () => {
    if (!isAuthenticated()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getPredictionHistory(0, 50);
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Unable to load prediction history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  if (!loggedIn) {
    return (
      <div className="bg-white rounded border border-[#E2E8F0] p-8 shadow-xs text-center space-y-3">
        <Lock className="w-8 h-8 text-[#142B4A] mx-auto" />
        <h1 className="text-base font-bold text-[#0B1C30]">Sign In Required for Prediction History</h1>
        <p className="text-xs text-[#64748B] max-w-md mx-auto">
          Saved predictions in PostgreSQL are scoped to your authenticated passenger or controller account.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold px-4 py-2 rounded"
        >
          Sign In / Register
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded border border-[#E2E8F0] p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#2563EB] mb-1">
            <History className="w-4 h-4" />
            <span>PostgreSQL Prediction Audit Log</span>
          </div>
          <h1 className="text-xl font-black text-[#0B1C30] tracking-tight">
            Saved Delay Prediction History
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Historical ML predictions persisted to PostgreSQL for your account.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadHistory}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-[#CBD5E1] text-[#0B1C30] text-xs font-semibold px-3 py-2 rounded"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          <Link
            to="/predict"
            className="flex items-center gap-1.5 bg-[#142B4A] hover:bg-[#1E3E62] text-white text-xs font-semibold px-4 py-2 rounded"
          >
            <BrainCircuit className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>New Prediction</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white rounded border border-[#E2E8F0] shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-[#64748B]">Loading saved predictions...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <Clock className="w-8 h-8 text-[#64748B] mx-auto opacity-60" />
            <p className="text-xs font-semibold text-[#0B1C30]">No saved predictions yet</p>
            <p className="text-xs text-[#64748B]">
              Run an AI delay prediction while signed in to persist records here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#64748B] uppercase text-[11px] font-bold border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Train</th>
                  <th className="py-3 px-4">Arrival Delay</th>
                  <th className="py-3 px-4">Departure Delay</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Dispatch Recommendation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-mono text-[#64748B]">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-[#0B1C30]">#{item.train_number}</span>{' '}
                      <span className="text-[#44474C]">{item.train_name}</span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#0B1C30]">
                      +{item.predicted_arrival_delay_minutes} min
                    </td>
                    <td className="py-3 px-4 font-mono text-[#44474C]">
                      +{item.predicted_departure_delay_minutes} min
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        item.predicted_arrival_delay_minutes > 15
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : item.predicted_arrival_delay_minutes > 2
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>
                        {item.classification}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[#2563EB] font-semibold">
                      {item.confidence_score}%
                    </td>
                    <td className="py-3 px-4 text-[#44474C] max-w-xs truncate">
                      {item.recommended_dispatch_action}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
