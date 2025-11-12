import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Filter } from 'lucide-react';
import { fetchRecompetes } from './api';
import { FiltersPanel } from './components/FiltersPanel';
import { SummaryCards } from './components/SummaryCards';
import { OpportunityTable } from './components/OpportunityTable';
import { DetailDrawer } from './components/DetailDrawer';
import type { RecompeteFilters, RecompeteOpportunity } from './types';
import { useDebounce } from '../../hooks/useDebounce';
import { useAnalysisFilters } from '../../context/useAnalysisFilters';
import { CaptureInsightsPanel } from './components/CaptureInsightsPanel';
import { AnalysisLoading, AnalysisError } from '../../components/AnalysisState';
import { buildUsaSpendingUrl } from './utils/linkBuilders';

const PAGE_SIZE_OPTIONS = [50, 100, 250, 500, 1000];
const QUICK_FILTERS: Array<{ label: string; updates: Partial<RecompeteFilters> }> = [
  { label: '<90 days · $1M+', updates: { horizonDays: 90, minValue: 1_000_000 } },
  { label: '<180 days · $5M+', updates: { horizonDays: 180, minValue: 5_000_000 } },
  { label: 'SDVOSB focus', updates: { setAside: 'sdvosb' } },
  { label: 'Full & open', updates: { setAside: 'none' } },
];

const defaultFilters: RecompeteFilters = {
  horizonDays: null,
  minValue: 1_000_000,
  search: '',
  setAside: undefined,
  extentCompeted: undefined,
  limit: 100,
  offset: 0,
  sortBy: 'endDate',
  sortOrder: 'asc',
};

const FILTER_BADGE_KEYS: Array<keyof RecompeteFilters> = [
  'horizonDays',
  'minValue',
  'search',
  'setAside',
  'extentCompeted',
  'agencyId',
  'naicsCodeId',
  'pscCodeId',
];

export const RecompetePage: React.FC = () => {
  const [filters, setFilters] = React.useState<RecompeteFilters>(defaultFilters);
  const [searchInput, setSearchInput] = React.useState<string>(defaultFilters.search || '');
  const debouncedSearch = useDebounce(searchInput, 350);
  const [selected, setSelected] = React.useState<RecompeteOpportunity | undefined>(undefined);
  const [filtersDrawerOpen, setFiltersDrawerOpen] = React.useState(false);
  const { filters: globalFilters } = useAnalysisFilters();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['recompetes', filters],
    queryFn: () => fetchRecompetes(filters),
  });

  const opportunities = data?.data || [];
  const meta = data?.meta;
  const hasMore = meta?.hasMore ?? false;
  const totalMatches = meta?.total ?? filters.offset + opportunities.length;
  const showingFrom = opportunities.length ? filters.offset + 1 : 0;
  const showingTo = filters.offset + opportunities.length;
  const currentPage = filters.limit ? Math.floor(filters.offset / (filters.limit || 1)) + 1 : 1;

  const handleFilterChange = (updates: Partial<RecompeteFilters>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  };

  const applyQuickFilter = (updates: Partial<RecompeteFilters>) => {
    setFilters((prev) => ({
      ...prev,
      ...updates,
      offset: 0,
    }));
  };

  React.useEffect(() => {
    setFilters((prev) => {
      if (prev.search === debouncedSearch) {
        return prev;
      }
      return { ...prev, search: debouncedSearch, offset: 0 };
    });
  }, [debouncedSearch]);

  React.useEffect(() => {
    setFilters((prev) => {
      const desired = {
        agencyId: globalFilters.agencyId,
        naicsCodeId: globalFilters.naicsCodeId,
        pscCodeId: globalFilters.pscCodeId,
      };

      const matches =
        prev.agencyId === desired.agencyId &&
        prev.naicsCodeId === desired.naicsCodeId &&
        prev.pscCodeId === desired.pscCodeId;

      if (matches) {
        return prev;
      }

      return {
        ...prev,
        ...desired,
        offset: 0,
      };
    });
  }, [globalFilters.agencyId, globalFilters.naicsCodeId, globalFilters.pscCodeId]);

  const resetFilters = () => {
    setFilters(defaultFilters);
    setSearchInput(defaultFilters.search || '');
  };

  const handlePageChange = (direction: 'prev' | 'next') => {
    if (!filters.limit) return;
    if (direction === 'prev' && filters.offset === 0) return;
    if (direction === 'next' && !hasMore) return;

    const newOffset =
      direction === 'prev'
        ? Math.max(0, filters.offset - filters.limit)
        : filters.offset + filters.limit;

    setFilters((prev) => ({ ...prev, offset: newOffset }));
  };

  const globalFiltersActive = Boolean(
    globalFilters.agencyId || globalFilters.naicsCodeId || globalFilters.pscCodeId
  );
  const localFiltersActive = FILTER_BADGE_KEYS.some(
    (key) => filters[key] !== defaultFilters[key]
  );

  React.useEffect(() => {
    if (!selected?.awardId) return;
    const stillExists = opportunities.some((opp) => opp.awardId === selected.awardId);
    if (!stillExists) {
      setSelected(undefined);
    }
  }, [opportunities, selected?.awardId]);

  const downloadCsv = () => {
    if (!opportunities.length) return;

    const headers = [
      'Award ID',
      'PIID',
      'Description',
      'Agency',
      'Sub Agency',
      'NAICS',
      'PSC',
      'Total Obligated',
      'Potential Value',
      'Days Until End',
      'End Date',
      'Set Aside',
      'Competition',
      'Contract Type',
      'Incumbent',
      'Incumbent Awards',
      'USAspending Link',
    ];

    const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;

    const rows = opportunities.map((opp) => [
      opp.awardId,
      opp.piid || '',
      opp.description || '',
      opp.agency?.name || '',
      opp.agency?.subtierName || '',
      opp.naicsCode || '',
      opp.pscCode || '',
      opp.totalObligated,
      opp.potentialValue ?? '',
      opp.daysUntilEnd,
      opp.periodEnd || '',
      opp.setAsideType || '',
      opp.extentCompeted || '',
      opp.contractType || '',
      opp.incumbent?.name || '',
      opp.incumbent?.totalAwards ?? 0,
      buildUsaSpendingUrl(opp.awardId) || '',
    ]);

    const csv = [
      headers.map(escape).join(','),
      ...rows.map((row) => row.map(escape).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'recompetes.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-slate-50 to-slate-100 text-slate-900">
      <div className="w-full space-y-4 px-4 py-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Recompete radar</p>
              <h1 className="mt-2 text-3xl font-semibold text-slate-900">Upcoming recompetes</h1>
              <p className="text-sm text-slate-500">
                Surf expiring work with minimal chrome and stay focused on the table.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {globalFiltersActive && (
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] text-amber-700">
                  Applying workspace scope
                </span>
              )}
              <button
                onClick={downloadCsv}
                disabled={!opportunities.length}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-700 transition hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download size={14} />
                Export CSV
              </button>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-2">
              {QUICK_FILTERS.map((chip) => (
                <button
                  key={chip.label}
                  onClick={() => applyQuickFilter(chip.updates)}
                  className="rounded-full border border-slate-200 px-3 py-1 text-[11px] text-slate-600 hover:border-blue-400"
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setFiltersDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-xs uppercase tracking-wide text-slate-600 transition hover:border-blue-400"
            >
              <Filter size={14} />
              Filters
              {localFiltersActive && <span className="h-2 w-2 rounded-full bg-blue-400" />}
            </button>
          </div>
        </section>

        <SummaryCards totalMatches={totalMatches} opportunities={opportunities} />

        <CaptureInsightsPanel opportunity={selected} variant="inline" />

        <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-sm text-slate-600 border-b border-slate-200">
            <div>
              {opportunities.length
                ? `${showingFrom.toLocaleString()}–${showingTo.toLocaleString()} of ${totalMatches.toLocaleString()} opportunities`
                : 'No matching results'}
              {filters.limit ? ` · page ${currentPage}` : ''}
            </div>
            <div className="flex gap-2 text-xs text-slate-500">
              <span>Rows per page</span>
              <span className="font-semibold text-slate-900">
                {filters.limit === 1000 ? '1000 (all)' : filters.limit}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 px-6 py-3 text-sm text-slate-500 border-b border-slate-200">
            <div className="flex gap-2">
              <button
                onClick={() => handlePageChange('prev')}
                disabled={filters.offset === 0 || !filters.limit}
                className="rounded-full border border-slate-200 px-4 py-1 text-slate-600 transition hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Prev
              </button>
              <button
                onClick={() => handlePageChange('next')}
                disabled={!hasMore || !filters.limit}
                className="rounded-full border border-slate-200 px-4 py-1 text-slate-600 transition hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="p-8">
              <AnalysisLoading label="Loading opportunities..." subtle />
            </div>
          ) : isError ? (
            <div className="p-8">
              <AnalysisError
                message={error instanceof Error ? error.message : 'Unable to load opportunities right now.'}
                onRetry={() => refetch()}
              />
            </div>
          ) : (
            <div className="p-6">
              <OpportunityTable
                opportunities={opportunities}
                onSelect={setSelected}
                selectedId={selected?.awardId}
              />
            </div>
          )}
        </section>
      </div>

      <DetailDrawer opportunity={selected} onClose={() => setSelected(undefined)} />

      {filtersDrawerOpen && (
        <div className="fixed inset-0 z-40 flex">
          <button
            className="flex-1 bg-slate-900/20 backdrop-blur-sm"
            onClick={() => setFiltersDrawerOpen(false)}
            aria-label="Close filters"
          />
          <div className="flex w-full max-w-md flex-col border-l border-slate-200 bg-white p-6 text-slate-900 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Filters</p>
                <p className="text-sm text-slate-500">Refine the radar without leaving the table.</p>
              </div>
              <button
                onClick={() => setFiltersDrawerOpen(false)}
                className="rounded-full border border-slate-200 px-3 py-1 text-xs uppercase tracking-wide text-slate-600 hover:border-blue-400"
              >
                Close
              </button>
            </div>
            <FiltersPanel
              filters={filters}
              onChange={handleFilterChange}
              onReset={resetFilters}
              pageSizeOptions={PAGE_SIZE_OPTIONS}
              searchValue={searchInput}
              onSearchInput={setSearchInput}
              className="bg-transparent p-0 shadow-none ring-0"
            />
          </div>
        </div>
      )}
    </div>
  );
};
