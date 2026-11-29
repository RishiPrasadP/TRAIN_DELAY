import React from 'react';

export default function StatCard({
  title,
  value,
  unit,
  change,
  isPositive,
  subtitle,
  icon: Icon,
  badgeText,
  badgeVariant = 'neutral',
  className = ''
}) {
  return (
    <div className={`bg-white rounded border border-[#E2E8F0] p-4 shadow-sm hover:border-[#CBD5E1] transition-all flex flex-col justify-between ${className}`}>
      <div className="flex items-start justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          {title}
        </span>
        {Icon && (
          <div className="w-8 h-8 rounded bg-[#EFF4FF] text-[#2563EB] flex items-center justify-center">
            <Icon className="w-4 h-4 stroke-[1.75]" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl lg:text-3xl font-bold text-[#0B1C30] tabular-nums tracking-tight">
          {value}
        </span>
        {unit && (
          <span className="text-xs font-medium text-[#64748B]">
            {unit}
          </span>
        )}
        {badgeText && (
          <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded border uppercase ml-auto ${
            badgeVariant === 'success' ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]' :
            badgeVariant === 'warning' ? 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]' :
            badgeVariant === 'error' ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]' :
            'bg-slate-100 text-slate-700 border-slate-200'
          }`}>
            {badgeText}
          </span>
        )}
      </div>

      <div className="mt-2.5 pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between text-xs">
        {change && (
          <span className={`inline-flex items-center font-medium ${
            isPositive ? 'text-[#10B981]' : 'text-[#EF4444]'
          }`}>
            {change}
          </span>
        )}
        {subtitle && (
          <span className="text-[#64748B] truncate ml-auto">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
