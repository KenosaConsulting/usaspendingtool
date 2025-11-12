import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Target, Shield, RefreshCw, TrendingUp, Download, Image } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TooltipProps } from 'recharts';
import { useAnalysisFilters } from '../../context/useAnalysisFilters';
import {
  useAgencyContractVehicles,
  useAgencyQ4Surge,
  useAgencyProcurementVelocity,
  useMarketOpportunities,
  useSpendingMomentum,
  useSpendingByPeriod,
  useAgencySegments,
} from '../../hooks/useAnalysisData';
import { AnalysisLoading, AnalysisError } from '../../components/AnalysisState';
import {
  ChartSkeleton,
  ProgressSkeleton,
  MetricSkeleton,
  TableSkeleton,
} from '../../components/Skeleton';
import { resolveDateRange, type GlobalAnalysisFilters } from '../../lib/analysisFilters';
import { directoryApi, type AgencySearchResult } from '../../lib/api';
import { useDebounce } from '../../hooks/useDebounce';
import { formatCurrency } from '../../lib/formatters';
import { downloadCsv, exportTextPng } from '../../lib/export-utils';
import type {
  ContractVehicleBreakdown,
  GrowthSegment,
  MarketSegment,
  SpendingByPeriodResult,
} from '../../lib/analysisTypes';
import type { FilterConfig } from '../../lib/analysisClient';
import { PresetManager } from '../../components/PresetManager';

interface MarketTuningState {
  minSpend: number;
  minGrowthRate: number;
  naicsOverride: string;
  pscOverride: string;
}

const DEFAULT_TUNING: MarketTuningState = {
  minSpend: 1_000_000,
  minGrowthRate: 5,
  naicsOverride: '',
  pscOverride: '',
};

interface AnalysisScopeSnapshot {
  agencyId: string;
  agencyName?: string;
  filtersSnapshot: GlobalAnalysisFilters;
  runId: number;
  triggeredAt: string;
  tuningSnapshot: MarketTuningState;
}

const SectionCard: React.FC<{
  title: string;
  children: React.ReactNode;
  subtitle?: string;
}> = ({ title, subtitle, children }) => (
  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
    <p className="text-xs uppercase tracking-[0.3em] text-blue-200">{title}</p>
    {subtitle && <p className="text-[11px] text-slate-200">{subtitle}</p>}
    <div className="mt-3">{children}</div>
  </div>
);

const ExportChip: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void }> = ({
  icon,
  label,
  onClick,
}) => (
  <button
    onClick={onClick}
    className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-xs text-slate-200 transition hover:border-blue-300"
  >
    {icon}
    {label}
  </button>
);

const MarketTuningPanel: React.FC<{
  tuning: MarketTuningState;
  onChange: (updates: Partial<MarketTuningState>) => void;
  onReset: () => void;
  globalFilters: GlobalAnalysisFilters;
}> = ({ tuning, onChange, onReset, globalFilters }) => {
  const handleNumberChange = (field: keyof MarketTuningState, value: string) => {
    const numeric = Number(value.replace(/[^0-9.-]/g, ''));
    if (Number.isNaN(numeric)) {
      onChange({ [field]: field === 'minSpend' || field === 'minGrowthRate' ? tuning[field] : '' });
      return;
    }
    onChange({ [field]: numeric } as Partial<MarketTuningState>);
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5 text-sm text-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-blue-300">Opportunity tuning</p>
          <p className="text-base font-semibold text-white">Adjust analyzers before running</p>
        </div>
        <button
          onClick={onReset}
          className="rounded-full border border-white/15 px-3 py-1 text-xs uppercase tracking-widest text-slate-200 transition hover:border-blue-300"
        >
          Reset
        </button>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-3">
          <p className="text-xs text-slate-200">Minimum spend (FY)</p>
          <p className="text-2xl font-semibold text-white">{formatCurrencyCompact(tuning.minSpend)}</p>
          <input
            type="range"
            min={500000}
            max={50_000_000}
            step={500000}
            value={tuning.minSpend}
            onChange={(event) => onChange({ minSpend: Number(event.target.value) })}
            className="mt-3 w-full"
          />
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-3">
          <p className="text-xs text-slate-200">Minimum growth rate (YoY)</p>
          <p className="text-2xl font-semibold text-white">
            {formatPercentWithSign(tuning.minGrowthRate, 0)}
          </p>
          <input
            type="range"
            min={0}
            max={40}
            step={1}
            value={tuning.minGrowthRate}
            onChange={(event) => onChange({ minGrowthRate: Number(event.target.value) })}
            className="mt-3 w-full"
          />
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-3 space-y-3">
          <div>
            <label className="text-xs text-slate-200">NAICS override</label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                value={tuning.naicsOverride}
                onChange={(event) => onChange({ naicsOverride: event.target.value.trim().toUpperCase() })}
                placeholder="e.g., 541330"
                className="flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
              />
              {globalFilters.naicsCodeId && (
                <button
                  onClick={() => onChange({ naicsOverride: globalFilters.naicsCodeId! })}
                  className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-200 hover:border-blue-300"
                >
                  Use global
                </button>
              )}
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-200">PSC override</label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                value={tuning.pscOverride}
                onChange={(event) => onChange({ pscOverride: event.target.value.trim().toUpperCase() })}
                placeholder="e.g., D399"
                className="flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
              />
              {globalFilters.pscCodeId && (
                <button
                  onClick={() => onChange({ pscOverride: globalFilters.pscCodeId! })}
                  className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-200 hover:border-blue-300"
                >
                  Use global
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const formatCurrencyCompact = (value?: number | null) => {
  return formatCurrency(value, { compact: true });
};

const formatPercentWithSign = (value?: number | null, digits = 1) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(digits)}%`;
};

const formatTimestampTime = (timestamp?: number) => {
  if (!timestamp) return '—';
  return new Date(timestamp).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
};

const SparklineTooltip: React.FC<TooltipProps<number, string>> = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const datum = payload[0]?.payload as { label: string; total: number; awards: number } | undefined;
  if (!datum) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-200">
      <p className="font-semibold text-white">{datum.label}</p>
      <p>Total spend: {formatCurrencyCompact(datum.total)}</p>
      <p>Awards: {datum.awards.toLocaleString()}</p>
    </div>
  );
};

const SpendingSparkline: React.FC<{ data: SpendingByPeriodResult[] }> = ({ data }) => {
  const chartData = React.useMemo(
    () =>
      data.map((point) => ({
        label: point.period,
        total: point.totalSpending,
        awards: point.awardCount,
      })),
    [data],
  );

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="spendSpark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#0f172a" stopOpacity={0.2} />
          </linearGradient>
        </defs>
        <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 10 }} />
        <YAxis hide />
        <RechartsTooltip content={<SparklineTooltip />} />
        <Area
          type="monotone"
          dataKey="total"
          stroke="#38bdf8"
          strokeWidth={2}
          fill="url(#spendSpark)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

const filtersChanged = (snapshot?: GlobalAnalysisFilters, current?: GlobalAnalysisFilters) => {
  if (!snapshot || !current) return false;
  return (
    snapshot.agencyId !== current.agencyId ||
    snapshot.naicsCodeId !== current.naicsCodeId ||
    snapshot.pscCodeId !== current.pscCodeId ||
    snapshot.minSpend !== current.minSpend ||
    snapshot.setAside !== current.setAside ||
    snapshot.extentCompeted !== current.extentCompeted ||
    snapshot.startDate !== current.startDate ||
    snapshot.endDate !== current.endDate
  );
};

const tuningChanged = (snapshot?: MarketTuningState, current?: MarketTuningState) => {
  if (!snapshot || !current) return false;
  return (
    snapshot.minSpend !== current.minSpend ||
    snapshot.minGrowthRate !== current.minGrowthRate ||
    snapshot.naicsOverride !== current.naicsOverride ||
    snapshot.pscOverride !== current.pscOverride
  );
};

const momentumAccent = (classification: GrowthSegment['classification']) => {
  switch (classification) {
    case 'EXPLOSIVE':
      return 'bg-rose-500/20 text-rose-200 border border-rose-500/30';
    case 'HIGH_GROWTH':
      return 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30';
    case 'STEADY_GROWTH':
      return 'bg-blue-500/20 text-blue-200 border border-blue-500/30';
    default:
      return 'bg-slate-600/20 text-slate-200 border border-slate-500/30';
  }
};

export const MarketExplorer: React.FC = () => {
  const { filters } = useAnalysisFilters();
  const [selectedAgency, setSelectedAgency] = React.useState<{ id?: string; name?: string }>({
    id: filters.agencyId,
    name: filters.agencyName,
  });
  const [agencySearch, setAgencySearch] = React.useState<string>(selectedAgency.name ?? '');
  const debouncedAgencySearch = useDebounce(agencySearch, 250);

  // Sync local agency selection with global filters
  React.useEffect(() => {
    if (filters.agencyId && filters.agencyId !== selectedAgency.id) {
      setSelectedAgency({
        id: filters.agencyId,
        name: filters.agencyName,
      });
      setAgencySearch(filters.agencyName ?? '');
    }
  }, [filters.agencyId, filters.agencyName, selectedAgency.id]);
  const agencySearchQuery = useQuery({
    queryKey: ['analysis.agencySearch', debouncedAgencySearch],
    queryFn: () => directoryApi.searchAgencies(debouncedAgencySearch, 8),
    enabled: debouncedAgencySearch.length >= 2,
    staleTime: 60_000,
  });
  const [tuning, setTuning] = React.useState<MarketTuningState>({ ...DEFAULT_TUNING });
  const [scope, setScope] = React.useState<AnalysisScopeSnapshot | null>(null);
  const [runVersion, setRunVersion] = React.useState(0);
  const scopedFilters = scope?.filtersSnapshot;
  const dateRange = React.useMemo(
    () => resolveDateRange(scopedFilters ?? filters, 365 * 5),
    [scopedFilters, filters],
  );

  const updateTuning = React.useCallback((updates: Partial<MarketTuningState>) => {
    setTuning((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetTuning = React.useCallback(() => {
    setTuning({ ...DEFAULT_TUNING });
  }, []);

  const handleLoadPreset = React.useCallback((filterConfig: FilterConfig) => {
    // Safely extract values with defaults for missing fields
    setTuning({
      minSpend: filterConfig.minSpend ?? DEFAULT_TUNING.minSpend,
      minGrowthRate: filterConfig.minGrowthRate ?? DEFAULT_TUNING.minGrowthRate,
      naicsOverride: filterConfig.naicsOverride ?? DEFAULT_TUNING.naicsOverride,
      pscOverride: filterConfig.pscOverride ?? DEFAULT_TUNING.pscOverride,
    });
  }, []);

  const currentFilters: FilterConfig = React.useMemo(
    () => ({
      minSpend: tuning.minSpend,
      minGrowthRate: tuning.minGrowthRate,
      naicsOverride: tuning.naicsOverride,
      pscOverride: tuning.pscOverride,
    }),
    [tuning]
  );

  React.useEffect(() => {
    if (!selectedAgency.id) {
      setScope(null);
    }
  }, [selectedAgency.id]);

  const handleRun = () => {
    if (!selectedAgency.id) return;
    const nextRunId = runVersion + 1;
    setRunVersion(nextRunId);
    setScope({
      agencyId: selectedAgency.id,
      agencyName: selectedAgency.name,
      filtersSnapshot: { ...filters },
      runId: nextRunId,
      triggeredAt: new Date().toISOString(),
      tuningSnapshot: { ...tuning },
    });
  };

  const scopeEnabled = Boolean(scope);
  const activeTuning = scope?.tuningSnapshot ?? DEFAULT_TUNING;
  const fallbackAgencyId = scope?.agencyId ?? selectedAgency.id ?? undefined;

  const vehiclesQuery = useAgencyContractVehicles(
    scope ? { agencyId: scope.agencyId } : undefined,
    {
      enabled: scopeEnabled,
      cacheKeySuffix: scope?.runId,
      telemetryName: 'market.contract-vehicles',
    },
  );

  const q4SurgeQuery = useAgencyQ4Surge(
    scope
      ? { agencyId: scope.agencyId, fiscalYear: new Date().getFullYear() }
      : undefined,
    {
      enabled: scopeEnabled,
      cacheKeySuffix: scope?.runId,
      telemetryName: 'market.q4-surge',
    },
  );

  const procurementQuery = useAgencyProcurementVelocity(
    scope ? { agencyId: scope.agencyId, lookbackMonths: 12 } : undefined,
    {
      enabled: scopeEnabled,
      cacheKeySuffix: scope?.runId,
      telemetryName: 'market.procurement-velocity',
    },
  );

  const marketOpportunitiesQuery = useMarketOpportunities(
    scope
      ? {
          agencyId: scope.agencyId,
          minSpend: activeTuning.minSpend,
          maxVendors: 15,
          minGrowth: activeTuning.minGrowthRate,
          limit: 5,
        }
      : undefined,
    {
      enabled: scopeEnabled,
      cacheKeySuffix: scope?.runId,
      telemetryName: 'market.market-opportunity',
    },
  );

  const tunedOpportunityResults = React.useMemo(() => {
    const dataset = (marketOpportunitiesQuery.data ?? []).filter((segment) => {
      if (!scope?.agencyId) return false;
      return segment.agencyId === scope.agencyId;
    });
    const tuningSnapshot = scope?.tuningSnapshot;
    if (!tuningSnapshot) return dataset;
    const naicsFilter = tuningSnapshot.naicsOverride?.trim().toLowerCase() ?? '';
    const pscFilter = tuningSnapshot.pscOverride?.trim().toLowerCase() ?? '';
    if (!naicsFilter && !pscFilter) return dataset;
    return dataset.filter((segment) => {
      const naicsMatch =
        !naicsFilter || (segment.naicsCode ?? '').toLowerCase().includes(naicsFilter);
      const pscMatch =
        !pscFilter || (segment.pscCode ?? '').toLowerCase().includes(pscFilter);
      return naicsMatch && pscMatch;
    });
  }, [marketOpportunitiesQuery.data, scope?.agencyId, scope?.tuningSnapshot]);

  const momentumParams = React.useMemo(
    () => ({
      minGrowthRate: activeTuning.minGrowthRate,
      timeframe: 'YoY' as const,
      agencyId: scope?.agencyId,
      naicsCodeId:
        activeTuning.naicsOverride?.trim() ||
        scopedFilters?.naicsCodeId ||
        undefined,
      topN: 6,
    }),
    [activeTuning.minGrowthRate, activeTuning.naicsOverride, scope?.agencyId, scopedFilters?.naicsCodeId],
  );

  const spendingMomentumQuery = useSpendingMomentum(momentumParams, {
    enabled: scopeEnabled,
    cacheKeySuffix: scope?.runId,
    telemetryName: 'market.spending-momentum',
  });

  const agencySegmentsQuery = useAgencySegments(fallbackAgencyId, 5, {
    enabled: Boolean(fallbackAgencyId),
    cacheKeySuffix: scope?.runId ?? fallbackAgencyId,
    telemetryName: 'market.agency-segment-snapshot',
  });

  const spendingParams = React.useMemo(
    () => ({
      agencyId: scope?.agencyId,
      periodType: 'fiscal_year' as const,
      startDate: dateRange.start,
      endDate: dateRange.end,
    }),
    [scope?.agencyId, dateRange.start, dateRange.end],
  );

  const spendingByPeriodQuery = useSpendingByPeriod(spendingParams, {
    enabled: scopeEnabled,
    cacheKeySuffix: scope?.runId,
    telemetryName: 'market.agency-spending-trend',
  });

  const isFetchingAny =
    vehiclesQuery.isFetching ||
    q4SurgeQuery.isFetching ||
    procurementQuery.isFetching ||
    marketOpportunitiesQuery.isFetching ||
    spendingMomentumQuery.isFetching ||
    spendingByPeriodQuery.isFetching;

  const globalFiltersDirty = filtersChanged(scope?.filtersSnapshot, filters);
  const tuningOutOfSync = tuningChanged(scope?.tuningSnapshot, tuning);
  const agencyChanged = Boolean(scope?.agencyId && selectedAgency.id && scope.agencyId !== selectedAgency.id);
  const filtersOutOfSync = agencyChanged || tuningOutOfSync || globalFiltersDirty;

  const marketOpportunityRows = React.useMemo(
    () =>
      tunedOpportunityResults.map((segment) => [
        segment.agency,
        segment.naicsCode || segment.pscCode || '—',
        segment.opportunity.score,
        segment.totalSpend,
        segment.trends.spendGrowth,
        segment.opportunity.reason,
      ]),
    [tunedOpportunityResults],
  );
  const totalOpportunitySegments = marketOpportunitiesQuery.data?.length ?? 0;
  const opportunityFilteredOut =
    totalOpportunitySegments > 0 && tunedOpportunityResults.length === 0;
  const noOpportunityData =
    scopeEnabled && !marketOpportunitiesQuery.isLoading && totalOpportunitySegments === 0;
  const fallbackSegments = agencySegmentsQuery.data ?? [];
  const showFallbackOpportunities =
    tunedOpportunityResults.length === 0 && fallbackSegments.length > 0;
  const fallbackOpportunityRows = React.useMemo(
    () =>
      fallbackSegments.map((segment) => [
        segment.codeType,
        segment.code,
        segment.description,
        segment.totalSpend,
        segment.vendorCount,
        segment.yoyGrowth,
      ]),
    [fallbackSegments],
  );

  const handleAgencyPick = (agency: AgencySearchResult) => {
    setSelectedAgency({ id: agency.id, name: agency.name });
    setAgencySearch(agency.name);
  };

  const clearAgencySelection = () => {
    setSelectedAgency({});
    setAgencySearch('');
    setScope(null);
  };

  const momentumRows = React.useMemo(
    () =>
      (spendingMomentumQuery.data ?? []).map((row) => [
        row.segment,
        row.naicsDescription,
        row.classification,
        row.growthMetrics.growthRate,
        row.totalValue,
        row.insight,
      ]),
    [spendingMomentumQuery.data],
  );
  const noMomentumData =
    scopeEnabled && !spendingMomentumQuery.isLoading && momentumRows.length === 0;

  const spendingSummary = React.useMemo(() => {
    const series = spendingByPeriodQuery.data;
    if (!series || !series.length) return null;
    const sorted = [...series];
    const latest = sorted[sorted.length - 1];
    const prev = sorted[sorted.length - 2];
    const total = sorted.reduce((sum, period) => sum + period.totalSpending, 0);
    const growth = prev
      ? ((latest.totalSpending - prev.totalSpending) / prev.totalSpending) * 100
      : null;
    return {
      latest,
      prev,
      total,
      growth,
      chartData: sorted,
    };
  }, [spendingByPeriodQuery.data]);

  return (
    <div className="space-y-6 text-slate-100">
      <header className="rounded-3xl border border-white/10 bg-gradient-to-br from-blue-500/10 via-slate-900 to-slate-950 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-blue-300">Market Explorer</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">
              Multi-analyzer canvas for agency intelligence
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Run this workspace on demand to layer contract vehicles, surge behavior, velocity, and
              growth signals without disrupting the ingestion window.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Current scope</p>
            <p className="font-semibold">
              {selectedAgency.id ? selectedAgency.name || selectedAgency.id : 'No agency selected'}
            </p>
            {scope && (
              <p className="text-[11px] text-slate-400">
                Last run {new Date(scope.triggeredAt).toLocaleTimeString()}
              </p>
            )}
          </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          onClick={handleRun}
            disabled={!selectedAgency.id}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm font-semibold text-white transition hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={16} className={isFetchingAny ? 'animate-spin' : ''} />
            {scope ? 'Re-run analysis' : 'Run analysis'}
          </button>
          {!selectedAgency.id && (
            <p className="text-xs text-amber-200">
              Select an agency above to enable this analysis.
            </p>
          )}
          {filtersOutOfSync && (
            <p className="text-xs text-amber-200">
              Filters or tuning changed since the last run. Re-run to refresh data.
            </p>
          )}
        </div>
      </header>

      <section className="rounded-3xl border border-white/10 bg-white/5 p-5 text-sm text-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-blue-300">Agency scope</p>
            <p className="text-base font-semibold text-white">
              {selectedAgency.name || 'Select an agency to begin'}
            </p>
            <p className="text-xs text-slate-400">
              Search across the warehouse and pick the agency you want to analyze. Results refresh as
              soon as you select an agency.
            </p>
          </div>
          <button
            onClick={clearAgencySelection}
            disabled={!selectedAgency.id}
            className="rounded-full border border-white/15 px-3 py-1 text-xs uppercase tracking-widest text-slate-200 transition hover:border-blue-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear
          </button>
        </div>
        <div className="mt-4">
          <input
            value={agencySearch}
            onChange={(event) => setAgencySearch(event.target.value)}
            placeholder="Type at least 2 characters to search agencies…"
            className="w-full rounded-2xl border border-white/15 bg-slate-900/70 px-4 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
          />
          {selectedAgency.id && (
            <p className="mt-1 text-[11px] text-slate-500">
              Selected agency ID: {selectedAgency.id}
            </p>
          )}
          {agencySearchQuery.isLoading && (
            <p className="mt-2 text-xs text-slate-400">Searching agencies…</p>
          )}
          {agencySearchQuery.data && agencySearchQuery.data.length > 0 && (
            <ul className="mt-3 space-y-1 rounded-2xl border border-white/10 bg-slate-900/70 p-3 text-xs text-slate-200">
              {agencySearchQuery.data.map((agency) => (
                <li key={agency.id}>
                  <button
                    type="button"
                    onClick={() => handleAgencyPick(agency)}
                    className="w-full rounded-xl px-2 py-1 text-left transition hover:bg-blue-500/20"
                  >
                    <div className="font-semibold text-white">{agency.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {agency.toptierName ?? agency.code ?? '—'}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {agencySearchQuery.data &&
            agencySearchQuery.data.length === 0 &&
            debouncedAgencySearch.length >= 2 &&
            !agencySearchQuery.isLoading && (
              <p className="mt-2 text-xs text-slate-500">
                No agencies match “{debouncedAgencySearch}”.
              </p>
            )}
        </div>
      </section>

      <MarketTuningPanel
        tuning={tuning}
        onChange={updateTuning}
        onReset={resetTuning}
        globalFilters={filters}
      />

      <section className="rounded-3xl border border-white/10 bg-white/5 p-5">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-[0.4em] text-blue-300">Filter Presets</p>
          <p className="text-sm text-slate-300 mt-1">
            Save and load your favorite tuning configurations
          </p>
        </div>
        <PresetManager
          currentFilters={currentFilters}
          onLoadPreset={handleLoadPreset}
        />
      </section>

      {!scope && (
        <div className="rounded-3xl border border-dashed border-white/15 bg-white/0 px-6 py-8 text-sm text-slate-300">
          <p className="text-base font-semibold text-white">What you’ll see after running:</p>
          <ul className="mt-3 space-y-2">
            <li className="flex items-center gap-2">
              <Target size={16} className="text-blue-300" />
              Contract vehicle mix with spend share and dominance alerts.
            </li>
            <li className="flex items-center gap-2">
              <Shield size={16} className="text-blue-300" />
              Q4 surge detection plus procurement velocity distributions.
            </li>
            <li className="flex items-center gap-2">
              <TrendingUp size={16} className="text-blue-300" />
              Top market opportunities, spending momentum, and time-series spend.
            </li>
          </ul>
        </div>
      )}

      {scope && (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <SectionCard title="Contract vehicles" subtitle="Top 5 vehicles by spend share">
              {!vehiclesQuery.isFetched && <ProgressSkeleton bars={5} />}
              {vehiclesQuery.isError && (
                <AnalysisError
                  message="Unable to load contract vehicle breakdown."
                  onRetry={() => vehiclesQuery.refetch()}
                />
              )}
              {vehiclesQuery.data && vehiclesQuery.data.length > 0 ? (
                <div className="mt-2 space-y-2">
                  {vehiclesQuery.data.slice(0, 5).map((vehicle: ContractVehicleBreakdown) => (
                    <div
                      key={vehicle.contractType}
                      className="flex justify-between rounded-xl border border-white/5 bg-slate-900/60 px-3 py-2 text-sm"
                    >
                      <span className="text-slate-200">{vehicle.contractType}</span>
                      <span className="text-slate-400">
                        {vehicle.percentOfTotal.toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                !vehiclesQuery.isLoading && (
                  <p className="text-sm text-slate-400">Insufficient data for this agency.</p>
                )
              )}
              <p className="mt-4 text-[11px] text-slate-300">
                Last refreshed {formatTimestampTime(vehiclesQuery.dataUpdatedAt)}
              </p>
            </SectionCard>

            <SectionCard title="Q4 surge indicator" subtitle="Fiscal year spending concentration">
              {!q4SurgeQuery.isFetched && <MetricSkeleton />}
              {q4SurgeQuery.isError && (
                <AnalysisError
                  message="Unable to analyze Q4 surge."
                  onRetry={() => q4SurgeQuery.refetch()}
                />
              )}
              {q4SurgeQuery.data && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2">
                    <p className="text-xs text-slate-400">Q4 share</p>
                    <p className="text-2xl font-semibold text-white">
                      {q4SurgeQuery.data.q4Percentage.toFixed(1)}%
                    </p>
                    <p className="text-xs text-slate-500">
                      {q4SurgeQuery.data.hasSurge ? 'Surge detected' : 'No surge'}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                    {q4SurgeQuery.data.quarterlyBreakdown.map((q) => (
                      <div
                        key={q.quarter}
                        className="rounded-lg border border-white/10 bg-slate-900/40 px-2 py-2"
                      >
                        <p className="text-[10px] uppercase tracking-wide text-slate-400">
                          Q{q.quarter}
                        </p>
                        <p className="text-sm font-semibold text-white">
                          {q.percentage.toFixed(1)}%
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Last refreshed {formatTimestampTime(q4SurgeQuery.dataUpdatedAt)}
                  </p>
                </div>
              )}
            </SectionCard>

            <SectionCard title="Procurement velocity" subtitle="Award start timing distribution">
              {!procurementQuery.isFetched && <ChartSkeleton />}
              {procurementQuery.isError && (
                <AnalysisError
                  message="Unable to fetch procurement velocity."
                  onRetry={() => procurementQuery.refetch()}
                />
              )}
              {procurementQuery.data && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2">
                      <p className="text-xs text-slate-200">Average days to start</p>
                      <p className="text-2xl font-semibold text-white">
                        {procurementQuery.data.averageDaysToStart}
                      </p>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2">
                      <p className="text-xs text-slate-200">Median days</p>
                      <p className="text-2xl font-semibold text-white">
                        {procurementQuery.data.medianDaysToStart}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-200">Distribution</p>
                    <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">
                      {(['under30Days', 'under90Days', 'under180Days', 'over180Days'] as const).map(
                        (bucket) => (
                          <div
                            key={bucket}
                            className="rounded-lg border border-white/10 bg-slate-900/40 px-3 py-2"
                          >
                            <dt className="uppercase tracking-wide text-[10px] text-slate-300">
                              {bucket.replace('under', '<').replace('Days', 'd')}
                            </dt>
                            <dd className="text-sm font-semibold text-white">
                              {procurementQuery.data?.distribution[bucket]}
                            </dd>
                          </div>
                        ),
                      )}
                    </dl>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Last refreshed {formatTimestampTime(procurementQuery.dataUpdatedAt)}
                  </p>
                </div>
              )}
            </SectionCard>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard
              title="Top market opportunities"
              subtitle="Ranked by HPDA opportunity score"
            >
              {!marketOpportunitiesQuery.isFetched && <TableSkeleton rows={4} />}
              {marketOpportunitiesQuery.isError && (
                <AnalysisError
                  message="Unable to load market opportunities."
                  onRetry={() => marketOpportunitiesQuery.refetch()}
                />
              )}
              {tunedOpportunityResults.length > 0 ? (
                <>
                  <div className="space-y-3">
                    {tunedOpportunityResults.slice(0, 3).map((segment: MarketSegment) => (
                      <div
                        key={segment.id}
                        className="rounded-2xl border border-white/10 bg-slate-900/60 p-3"
                      >
                        <div className="flex items-center justify-between text-sm">
                          <p className="font-semibold text-white">{segment.id}</p>
                          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-200">
                            Score {segment.opportunity.score}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">{segment.opportunity.reason}</p>
                        <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-slate-300">
                          <div>
                            <p className="text-[10px] uppercase text-slate-500">Spend</p>
                            <p className="font-semibold text-white">
                              {formatCurrencyCompact(segment.totalSpend)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase text-slate-500">Vendors</p>
                            <p className="font-semibold text-white">
                              {segment.vendorCount.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase text-slate-500">Growth</p>
                            <p className="font-semibold text-white">
                              {formatPercentWithSign(segment.trends.spendGrowth)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="text-slate-300">Last refreshed {formatTimestampTime(marketOpportunitiesQuery.dataUpdatedAt)}</span>
                    <div className="flex gap-2">
                      <ExportChip
                        icon={<Download size={12} />}
                        label="CSV"
                        onClick={() =>
                          downloadCsv(
                            'market-opportunities.csv',
                            ['Agency', 'Segment', 'Score', 'Spend', 'Growth', 'Reason'],
                            marketOpportunityRows,
                          )
                        }
                      />
                      <ExportChip
                        icon={<Image size={12} />}
                        label="PNG"
                        onClick={() =>
                          exportTextPng(
                            'market-opportunities.png',
                            'HPDA · Market Opportunities',
                            (marketOpportunitiesQuery.data ?? []).slice(0, 5).map(
                              (segment) =>
                                `${segment.id}: score ${segment.opportunity.score}, spend ${formatCurrencyCompact(
                                  segment.totalSpend,
                                )}, growth ${formatPercentWithSign(segment.trends.spendGrowth)}`,
                            ),
                          )
                        }
                      />
                    </div>
                  </div>
                </>
              ) : showFallbackOpportunities ? (
                <>
                  <div className="space-y-3">
                    {fallbackSegments.map((segment) => (
                      <div
                        key={segment.segmentId}
                        className="rounded-2xl border border-white/10 bg-slate-900/60 p-3"
                      >
                        <div className="flex items-center justify-between text-sm">
                          <p className="font-semibold text-white">
                            {segment.codeType} {segment.code}
                          </p>
                          <span className="rounded-full border border-slate-400/40 bg-slate-500/10 px-2 py-0.5 text-xs text-slate-200">
                            Vendors {segment.vendorCount}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">{segment.description}</p>
                        <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-300">
                          <div>
                            <p className="text-[10px] uppercase text-slate-500">
                              FY spend
                            </p>
                            <p className="font-semibold text-white">
                              {formatCurrencyCompact(segment.totalSpend)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase text-slate-500">
                              YoY growth
                            </p>
                            <p
                              className={`font-semibold ${
                                segment.yoyGrowth >= 0 ? 'text-emerald-300' : 'text-rose-300'
                              }`}
                            >
                              {formatPercentWithSign(segment.yoyGrowth, 1)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-[11px] text-slate-500">
                    Snapshot based on the latest fiscal year spend for {scope?.agencyName}. Use the
                    opportunity tuner above to convert these segments into analyzer-driven scores.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-500">
                    <span>
                      <span className="text-slate-300">Last refreshed {formatTimestampTime(agencySegmentsQuery.dataUpdatedAt)}</span>
                    </span>
                    <ExportChip
                      icon={<Download size={12} />}
                      label="CSV"
                      onClick={() =>
                        downloadCsv(
                          'agency-segment-snapshot.csv',
                          ['Code Type', 'Code', 'Description', 'FY Spend', 'Vendors', 'YoY growth'],
                          fallbackOpportunityRows,
                        )
                      }
                    />
                  </div>
                </>
              ) : (
                !marketOpportunitiesQuery.isLoading && (
                  <p className="text-sm text-slate-400">
                    {opportunityFilteredOut
                      ? 'Segments exist for this agency, but none match the NAICS/PSC overrides. Clear the overrides or broaden the codes.'
                      : noOpportunityData
                        ? `We didn’t find any high-potential segments at ${
                            scope?.agencyName ?? selectedAgency.name ?? 'this agency'
                          } with the current spend/growth thresholds. Try lowering the minimum spend or growth rate.`
                        : 'No opportunity segments for this scope.'}
                  </p>
                )
              )}
            </SectionCard>

            <SectionCard
              title="Spending momentum watchlist"
              subtitle="Segments flagged for notable growth"
            >
              {!spendingMomentumQuery.isFetched && <TableSkeleton rows={3} />}
              {spendingMomentumQuery.isError && (
                <AnalysisError
                  message="Unable to load spending momentum."
                  onRetry={() => spendingMomentumQuery.refetch()}
                />
              )}
              {spendingMomentumQuery.data && spendingMomentumQuery.data.length > 0 ? (
                <>
                  <div className="space-y-2">
                    {spendingMomentumQuery.data.slice(0, 4).map((item: GrowthSegment) => (
                      <div
                        key={item.segment}
                        className="rounded-2xl border border-white/10 bg-slate-900/60 p-3 text-sm"
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-white">{item.segment}</p>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] ${momentumAccent(item.classification)}`}>
                            {item.classification.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">{item.insight}</p>
                        <div className="mt-2 flex items-center gap-4 text-xs text-slate-300">
                          <span>Growth {formatPercentWithSign(item.growthMetrics.growthRate)}</span>
                          <span>Value {formatCurrencyCompact(item.totalValue)}</span>
                          <span>Confidence {(item.confidence * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>
                      <span className="text-slate-300">Last refreshed {formatTimestampTime(spendingMomentumQuery.dataUpdatedAt)}</span>
                    </span>
                    <div className="flex gap-2">
                      <ExportChip
                        icon={<Download size={12} />}
                        label="CSV"
                        onClick={() =>
                          downloadCsv(
                            'spending-momentum.csv',
                            ['Segment', 'Description', 'Class', 'Growth', 'Spend', 'Insight'],
                            momentumRows,
                          )
                        }
                      />
                      <ExportChip
                        icon={<Image size={12} />}
                        label="PNG"
                        onClick={() =>
                          exportTextPng(
                            'spending-momentum.png',
                            'HPDA · Spending Momentum',
                            (spendingMomentumQuery.data ?? []).slice(0, 5).map(
                              (row) =>
                                `${row.segment}: ${row.classification} ${formatPercentWithSign(
                                  row.growthMetrics.growthRate,
                                )} (${formatCurrencyCompact(row.totalValue)})`,
                            ),
                          )
                        }
                      />
                    </div>
                  </div>
                </>
              ) : (
                !spendingMomentumQuery.isLoading && (
                  <p className="text-sm text-slate-400">
                    {noMomentumData
                      ? `No growth segments met the current thresholds for ${
                          scope?.agencyName ?? selectedAgency.name ?? 'this agency'
                        }. Lower the minimum growth rate or try a different NAICS/PSC filter.`
                      : 'No growth segments detected for this scope.'}
                  </p>
                )
              )}
            </SectionCard>
          </div>

          <SectionCard title="Spending trendline" subtitle="Spending by fiscal period">
            {!spendingByPeriodQuery.isFetched && <ChartSkeleton />}
            {spendingByPeriodQuery.isError && (
              <AnalysisError
                message="Unable to load spending trend."
                onRetry={() => spendingByPeriodQuery.refetch()}
              />
            )}
            {spendingSummary ? (
              <>
                <div className="grid gap-4 md:grid-cols-3 text-sm">
                  <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-3">
                    <p className="text-xs text-slate-500">Latest period</p>
                    <p className="text-lg font-semibold text-white">
                      {spendingSummary.latest.period}
                    </p>
                    <p className="text-sm text-slate-300">
                      {formatCurrencyCompact(spendingSummary.latest.totalSpending)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-3">
                    <p className="text-xs text-slate-500">YoY change</p>
                    <p
                      className={`text-lg font-semibold ${spendingSummary.growth && spendingSummary.growth >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}
                    >
                      {formatPercentWithSign(spendingSummary.growth)}
                    </p>
                    <p className="text-xs text-slate-500">
                      vs {spendingSummary.prev?.period ?? 'prior period'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-3">
                    <p className="text-xs text-slate-500">Observations</p>
                    <p className="text-lg font-semibold text-white">
                      {spendingByPeriodQuery.data?.length ?? 0}
                    </p>
                    <p className="text-xs text-slate-500">
                      Total {formatCurrencyCompact(spendingSummary.total)}
                    </p>
                  </div>
                </div>
                <div className="mt-4 rounded-2xl border border-white/10 bg-slate-900/40 p-2">
                  <SpendingSparkline data={spendingSummary.chartData} />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="text-slate-300">Last refreshed {formatTimestampTime(spendingByPeriodQuery.dataUpdatedAt)}</span>
                  <ExportChip
                    icon={<Download size={12} />}
                    label="CSV"
                    onClick={() =>
                      downloadCsv(
                        'agency-spending-trend.csv',
                        ['Period', 'Total Spending', 'Award Count', 'Avg Award'],
                        (spendingByPeriodQuery.data ?? []).map((point) => [
                          point.period,
                          point.totalSpending,
                          point.awardCount,
                          point.averageAwardSize,
                        ]),
                      )
                    }
                  />
                </div>
              </>
            ) : (
              !spendingByPeriodQuery.isLoading && (
                <p className="text-sm text-slate-400">No spending trend data for the selected scope.</p>
              )
            )}
          </SectionCard>
        </>
      )}
    </div>
  );
};

export default MarketExplorer;
