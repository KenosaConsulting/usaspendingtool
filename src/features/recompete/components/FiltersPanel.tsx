import React from 'react';
import type { RecompeteFilters } from '../types';

interface FiltersPanelProps {
  filters: RecompeteFilters;
  onChange: (updates: Partial<RecompeteFilters>) => void;
  onReset: () => void;
  pageSizeOptions: number[];
  searchValue: string;
  onSearchInput: (value: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  className?: string;
}

const MIN_VALUE_PRESETS = [0, 1_000_000, 5_000_000, 10_000_000, 25_000_000];
const HORIZON_PRESETS = [90, 180, 270, 365];
const SET_ASIDE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'All set-asides' },
  { value: 'none', label: 'Full & open' },
  { value: 'small_business', label: 'Small business' },
  { value: '8a', label: '8(a)' },
  { value: 'sdvosb', label: 'SDVOSB' },
  { value: 'hubzone', label: 'HUBZone' },
  { value: 'wosb', label: 'WOSB / EDWOSB' },
  { value: 'veteran', label: 'Veteran' },
  { value: 'buy_indian', label: 'Buy Indian' },
  { value: 'indian_enterprise', label: 'Indian enterprise' },
];

export const FiltersPanel: React.FC<FiltersPanelProps> = ({
  filters,
  onChange,
  onReset,
  pageSizeOptions,
  searchValue,
  onSearchInput,
  collapsed = false,
  onToggleCollapse,
  className,
}) => {
  const effectiveHorizon = filters.horizonDays ?? 365;
  const canCollapse = typeof onToggleCollapse === 'function';

  const updateField = <K extends keyof RecompeteFilters>(field: K, value: RecompeteFilters[K]) => {
    onChange({ [field]: value, offset: 0 });
  };

  const formatCurrency = (value: number) => {
    if (value === 0) return 'All';
    if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(0)}M+`;
    if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K+`;
    return `$${value.toLocaleString()}`;
  };

  const containerClasses = [
    'rounded-2xl bg-white text-sm text-slate-700 shadow-xl ring-1 ring-slate-200 transition-all duration-300',
    collapsed ? 'p-4' : 'p-6',
    className ?? '',
  ]
    .join(' ')
    .trim();

  return (
    <div className={containerClasses}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#008cff]">Filters</p>
          {!collapsed && (
            <p className="text-[11px] text-slate-500">Tune the radar without leaving the table.</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="text-xs text-slate-500 transition-colors hover:text-[#de7aff]"
          >
            Reset
          </button>
          {canCollapse && onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-[11px] uppercase tracking-wide text-slate-600 transition hover:border-[#008cff]"
              aria-expanded={!collapsed}
            >
              {collapsed ? 'Expand' : 'Collapse'}
            </button>
          )}
        </div>
      </div>

      <div
        className={`mt-4 space-y-6 transition-all duration-300 ${
          collapsed ? 'pointer-events-none max-h-0 opacity-0' : 'max-h-[2000px] opacity-100'
        }`}
        aria-hidden={collapsed}
      >
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-xs uppercase tracking-wide text-slate-500">Horizon</label>
            <span className="text-xs text-slate-500">
              {filters.horizonDays === null
                ? 'All future'
                : `${effectiveHorizon} days (~${Math.round(effectiveHorizon / 30)} months)`}
            </span>
          </div>
          <input
            type="range"
            min={30}
            max={720}
            step={15}
            value={effectiveHorizon}
            onChange={(e) => updateField('horizonDays', parseInt(e.target.value, 10))}
            disabled={filters.horizonDays === null}
            className="w-full accent-[#008cff] disabled:opacity-40"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {HORIZON_PRESETS.map((preset) => (
              <button
                key={preset}
                onClick={() => updateField('horizonDays', preset)}
                className={`rounded-full border px-3 py-1 text-xs ${
                  filters.horizonDays === preset
                    ? 'border-[#008cff] bg-[#e1f3ff] text-[#0055aa]'
                    : 'border-slate-200 text-slate-600 hover:border-[#008cff]'
                }`}
              >
                {preset}d
              </button>
            ))}
            <button
              onClick={() => updateField('horizonDays', null)}
              className={`rounded-full border px-3 py-1 text-xs ${
                filters.horizonDays === null
                  ? 'border-[#008cff] bg-[#e1f3ff] text-[#0055aa]'
                  : 'border-slate-200 text-slate-600 hover:border-[#008cff]'
              }`}
            >
              All future
            </button>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-xs uppercase tracking-wide text-slate-500">Minimum value</label>
            <span className="text-xs text-slate-500">{formatCurrency(filters.minValue)}</span>
          </div>
          <input
            type="number"
            min={0}
            step={100000}
            value={filters.minValue}
            onChange={(e) => updateField('minValue', Number(e.target.value))}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 focus:border-[#008cff] focus:outline-none"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {MIN_VALUE_PRESETS.map((preset) => (
              <button
                key={preset}
                onClick={() => updateField('minValue', preset)}
                className={`rounded-full border px-3 py-1 text-xs ${
                  filters.minValue === preset
                    ? 'border-[#008cff] bg-[#e1f3ff] text-[#0055aa]'
                    : 'border-slate-200 text-slate-600 hover:border-[#008cff]'
                }`}
              >
                {formatCurrency(preset)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs uppercase tracking-wide text-slate-500">
            Search
          </label>
          <input
            type="text"
            placeholder="description, agency, PIID..."
            value={searchValue}
            onChange={(e) => onSearchInput(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 placeholder:text-slate-400 focus:border-[#008cff] focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Matches description, PIID, agency, or incumbent.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-xs uppercase tracking-wide text-slate-500">
            Set-aside
          </label>
          <select
            value={filters.setAside || ''}
            onChange={(e) => updateField('setAside', e.target.value || undefined)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 focus:border-[#008cff] focus:outline-none"
          >
            {SET_ASIDE_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-xs uppercase tracking-wide text-slate-500">
            Competition
          </label>
          <select
            value={filters.extentCompeted || ''}
            onChange={(e) => updateField('extentCompeted', e.target.value || undefined)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 focus:border-[#008cff] focus:outline-none"
          >
            <option value="">All competition levels</option>
            <option value="FULL AND OPEN">Full &amp; open</option>
            <option value="COMPETITIVE">Competitive</option>
            <option value="NON-COMPETITIVE">Non-competitive</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-xs uppercase tracking-wide text-slate-500">
            Rows per page
          </label>
          <select
            value={filters.limit}
            onChange={(e) => updateField('limit', Number(e.target.value))}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 focus:border-[#008cff] focus:outline-none"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size === 1000 ? '1000 (All)' : size}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
