import React from 'react';
import {
  DEFAULT_GLOBAL_FILTERS,
  GlobalAnalysisFilters,
} from '../lib/analysisFilters';

interface AnalysisFiltersContextValue {
  filters: GlobalAnalysisFilters;
  updateFilters: (updates: Partial<GlobalAnalysisFilters>) => void;
  resetFilters: () => void;
  lastUpdated: number;
}

const createDefaultFilters = (): GlobalAnalysisFilters => ({
  ...DEFAULT_GLOBAL_FILTERS,
});

const AnalysisFiltersContext = React.createContext<AnalysisFiltersContextValue>({
  filters: createDefaultFilters(),
  updateFilters: () => {
    // no-op default
  },
  resetFilters: () => {
    // no-op default
  },
  lastUpdated: Date.now(),
});

export const AnalysisFiltersProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [filters, setFilters] = React.useState<GlobalAnalysisFilters>(
    createDefaultFilters(),
  );
  const [lastUpdated, setLastUpdated] = React.useState<number>(Date.now());

  const updateFilters = React.useCallback((updates: Partial<GlobalAnalysisFilters>) => {
    setFilters((prev) => {
      const next = { ...prev, ...updates };
      setLastUpdated(Date.now());
      return next;
    });
  }, []);

  const resetFilters = React.useCallback(() => {
    setFilters(createDefaultFilters());
    setLastUpdated(Date.now());
  }, []);

  const value = React.useMemo(
    () => ({
      filters,
      updateFilters,
      resetFilters,
      lastUpdated,
    }),
    [filters, updateFilters, resetFilters, lastUpdated],
  );

  return (
    <AnalysisFiltersContext.Provider value={value}>
      {children}
    </AnalysisFiltersContext.Provider>
  );
};

export default AnalysisFiltersContext;
