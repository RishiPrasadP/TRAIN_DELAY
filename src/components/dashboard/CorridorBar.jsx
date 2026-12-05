import React from 'react';

export default function CorridorBar({ stations = [] }) {
  const displayStations = (stations || []).slice(0, 4);

  return (
    <div className="bg-white rounded border border-[#E2E8F0] p-4 shadow-sm mb-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] animate-pulse"></span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1C30]">
            MAS – MS – TBM – CGL Quad-Track Corridor Radar
          </h3>
        </div>
        <span className="text-[11px] font-semibold text-[#64748B] bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
          Chennai Division Sub-Zonal Matrix
        </span>
      </div>

      {displayStations.length === 0 ? (
        <div className="text-xs text-[#64748B] py-4 text-center">
          No station telemetry available from backend database.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {displayStations.map((stn) => (
            <div
              key={stn.code}
              className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0] hover:border-[#CBD5E1] transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-lg font-black text-[#0B1C30] tracking-tight">
                  {stn.code}
                </span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                  (stn.occupancy || '').includes('High')
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                }`}>
                  {stn.occupancy || 'Normal'}
                </span>
              </div>

              <div className="mt-1 text-xs text-[#44474C] font-medium truncate">
                {stn.name}
              </div>

              <div className="mt-3 pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                <span className="text-[#64748B]">Active Section:</span>
                <span className="font-bold text-[#0B1C30] tabular-nums">
                  {stn.activeRuns ?? stn.platforms ?? 0} Runs
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
