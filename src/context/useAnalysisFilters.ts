import React from 'react';
import AnalysisFiltersContext from './AnalysisFiltersContext';

export const useAnalysisFilters = () => {
  const ctx = React.useContext(AnalysisFiltersContext);
  if (!ctx) {
    throw new Error('useAnalysisFilters must be used within AnalysisFiltersProvider');
  }
  return ctx;
};

export default useAnalysisFilters;
