import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';
import { useAnalysisFilters } from '../context/useAnalysisFilters';
import { isDefaultFilters } from '../lib/analysisFilters';
import { directoryApi, AgencySearchResult } from '../lib/api';
import { useDebounce } from '../hooks/useDebounce';

const labelMap: Record<string, string> = {
  agencyId: 'Agency',
  naicsCodeId: 'NAICS',
  pscCodeId: 'PSC',
  vendorId: 'Vendor',
  startDate: 'Start',
  endDate: 'End',
  minSpend: 'Min Spend',
  setAside: 'Set-Aside',
  extentCompeted: 'Competition',
};

const formatValue = (key: string, value: unknown) => {
  if (value === undefined || value === null) return '';
  if (typeof value === 'number') {
    if (key === 'minSpend') {
      return `$${value.toLocaleString()}`;
    }
    return value.toString();
  }
  if (typeof value === 'string') {
    if (key.includes('Date')) {
      return new Date(value).toLocaleDateString();
    }
    return value;
  }
  return '';
};

export const GlobalFiltersBar: React.FC = () => {
  const { filters, updateFilters, resetFilters } = useAnalysisFilters();
  const hasFilters = !isDefaultFilters(filters);
  const [isEditing, setIsEditing] = React.useState(false);
  const [formState, setFormState] = React.useState({
    agencyId: filters.agencyId ?? '',
    agencyName: filters.agencyName ?? '',
    naicsCodeId: filters.naicsCodeId ?? '',
    pscCodeId: filters.pscCodeId ?? '',
    startDate: filters.startDate ?? '',
    endDate: filters.endDate ?? '',
  });
  const [agencyQuery, setAgencyQuery] = React.useState(filters.agencyName ?? '');
  const debouncedAgencyQuery = useDebounce(agencyQuery, 250);

  React.useEffect(() => {
    setFormState({
      agencyId: filters.agencyId ?? '',
      agencyName: filters.agencyName ?? '',
      naicsCodeId: filters.naicsCodeId ?? '',
      pscCodeId: filters.pscCodeId ?? '',
      startDate: filters.startDate ?? '',
      endDate: filters.endDate ?? '',
    });
    setAgencyQuery(filters.agencyName ?? '');
  }, [filters.agencyId, filters.agencyName, filters.naicsCodeId, filters.pscCodeId, filters.startDate, filters.endDate]);

  const agencySearch = useQuery({
    queryKey: ['agency-search', debouncedAgencyQuery],
    queryFn: () => directoryApi.searchAgencies(debouncedAgencyQuery, 8),
    enabled: isEditing && debouncedAgencyQuery.length >= 2,
  });

  const activeFilters = Object.entries(filters).filter(
    ([, value]) => value !== undefined && value !== null && value !== '',
  );

  const handleApply = () => {
    updateFilters({
      agencyId: formState.agencyId || undefined,
      agencyName: formState.agencyName || undefined,
      naicsCodeId: formState.naicsCodeId || undefined,
      pscCodeId: formState.pscCodeId || undefined,
      startDate: formState.startDate || undefined,
      endDate: formState.endDate || undefined,
    });
    setIsEditing(false);
  };

  const selectAgency = (result: AgencySearchResult) => {
    setFormState((prev) => ({
      ...prev,
      agencyId: result.id,
      agencyName: result.name,
    }));
    setAgencyQuery(result.name);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-500">
          <SlidersHorizontal size={14} className="text-[#008cff]" />
          Scope
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
          {hasFilters ? (
            activeFilters.map(([key, value]) => {
              const label = labelMap[key] ?? key;
              return (
                <span
                  key={key}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px]"
                >
                  <span className="text-slate-500">{label}</span>
                  <span className="font-medium text-slate-900">{formatValue(key, value)}</span>
                </span>
              );
            })
          ) : (
            <span className="text-[11px] text-slate-400">No global filters applied</span>
          )}
        </div>
        <div className="ml-auto flex gap-2">
          <button
            onClick={() => setIsEditing((prev) => !prev)}
            className="rounded-full border border-slate-200 px-3 py-1 text-[11px] uppercase tracking-wide text-slate-600 transition hover:border-[#008cff]"
          >
            {isEditing ? 'Hide editor' : 'Edit'}
          </button>
          <button
            onClick={resetFilters}
            disabled={!hasFilters}
            className="rounded-full border border-slate-200 px-3 py-1 text-[11px] uppercase tracking-wide text-slate-600 transition hover:border-[#de7aff] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Reset
          </button>
        </div>
      </div>
      {isEditing && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs text-slate-500">Agency search</label>
              <input
                value={agencyQuery}
                onChange={(event) => {
                  setAgencyQuery(event.target.value);
                  setFormState((prev) => ({
                    ...prev,
                    agencyName: event.target.value,
                    agencyId: event.target.value === '' ? '' : prev.agencyId,
                  }));
                }}
                placeholder="Type at least 2 characters"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
              />
              {formState.agencyId && (
                <p className="mt-1 text-[11px] text-slate-500">
                  Selected agency ID: {formState.agencyId}
                </p>
              )}
              {agencySearch.isLoading && (
                <p className="mt-2 text-xs text-slate-500">Searching…</p>
              )}
              {agencySearch.data && agencySearch.data.length > 0 && (
                <ul className="mt-2 space-y-1 rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-600">
                  {agencySearch.data.map((agency) => (
                    <li key={agency.id}>
                      <button
                        type="button"
                        onClick={() => selectAgency(agency)}
                        className="w-full rounded-lg px-2 py-1 text-left hover:bg-[#e1f3ff]"
                      >
                        <div className="font-medium text-slate-900">{agency.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {agency.toptierName ?? agency.code ?? 'Code N/A'}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {agencySearch.data && agencySearch.data.length === 0 && debouncedAgencyQuery.length >= 2 && !agencySearch.isLoading && (
                <p className="mt-2 text-xs text-slate-500">No agencies match that search.</p>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs text-slate-500">NAICS code</label>
                <input
                  value={formState.naicsCodeId}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, naicsCodeId: event.target.value }))
                  }
                  placeholder="e.g., 541330"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500">PSC code</label>
                <input
                  value={formState.pscCodeId}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, pscCodeId: event.target.value }))
                  }
                  placeholder="e.g., D399"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500">Start date</label>
                <input
                  type="date"
                  value={formState.startDate}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, startDate: event.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500">End date</label>
                <input
                  type="date"
                  value={formState.endDate}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, endDate: event.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
                />
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={handleApply}
              className="rounded-full border border-transparent bg-gradient-to-r from-[#de7aff] to-[#a079ff] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white shadow"
            >
              Apply filters
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="rounded-full border border-slate-300 px-4 py-2 text-xs uppercase tracking-wide text-slate-600 hover:border-slate-400 hover:bg-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
