import React from 'react';

/**
 * StatusBadge component following RailPulse AI design specifications:
 * - On-Time: Emerald Green
 * - Advisory / Moderate Delay (3-15m): Amber Warning
 * - Severe Disruption (>15m): Crimson Red
 * - Priority / Fixed: Blue
 */
export default function StatusBadge({ status, delay, className = '' }) {
  let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200';
  let label = status || 'Normal';

  const normalized = (status || '').toLowerCase();

  if (normalized.includes('on-time') || normalized.includes('on time') || delay === 0) {
    badgeStyle = 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]';
    label = 'On-Time';
  } else if (
    normalized.includes('delayed') || 
    normalized.includes('moderate') || 
    normalized.includes('minor') ||
    (delay > 0 && delay <= 15)
  ) {
    badgeStyle = 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]';
    label = status || `Delayed (+${delay}m)`;
  } else if (
    normalized.includes('severe') || 
    normalized.includes('critical') || 
    delay > 15
  ) {
    badgeStyle = 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]';
    label = status || `Severe (+${delay}m)`;
  } else if (normalized.includes('top-priority') || normalized.includes('high-priority')) {
    badgeStyle = 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]';
    label = status;
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider border ${badgeStyle} ${className}`}
    >
      {label}
    </span>
  );
}
