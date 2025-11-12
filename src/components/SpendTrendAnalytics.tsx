/**
 * SpendTrendAnalytics Component
 * Container component that fetches spending trend data and displays charts
 */

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { SpendTrendChart } from './SpendTrendChart';
import { analyticsApi, type AnalyticsFilters } from '../lib/api';
import { ExportButton } from './ExportButton';

export interface SpendTrendAnalyticsProps {
  initialFilters?: AnalyticsFilters;
  title?: string;
  showControls?: boolean;
}

export function SpendTrendAnalytics({
  initialFilters = { granularity: 'annual', startYear: 2015, endYear: 2025 },
  title = 'Spending Trends',
  showControls = true,
}: SpendTrendAnalyticsProps) {
  const [filters, setFilters] = useState<AnalyticsFilters>(initialFilters);
  const [chartType, setChartType] = useState<'line' | 'area' | 'bar'>('area');
  const [showGrowthRate, setShowGrowthRate] = useState(false);
  const [showMovingAvg, setShowMovingAvg] = useState(true);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['spending-trends', filters],
    queryFn: () => analyticsApi.getSpendingTrends(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const handleGranularityChange = (granularity: 'annual' | 'quarterly' | 'monthly') => {
    setFilters((prev) => ({ ...prev, granularity }));
  };

  if (isError) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-800">
            Failed to load spending trends: {error instanceof Error ? error.message : 'Unknown error'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          {data && (
            <span className="text-sm text-gray-500">
              {data.metadata.dateRange.start} to {data.metadata.dateRange.end}
            </span>
          )}
        </div>
        <ExportButton
          endpoint="/api/export/analytics/spending-trends"
          filters={{
            granularity: filters.granularity,
            startYear: filters.startYear,
            endYear: filters.endYear,
            agencyId: filters.agencyId,
            vendorId: filters.vendorId,
            naicsCodeId: filters.naicsCodeId,
            pscCodeId: filters.pscCodeId,
          }}
          formats={['csv', 'excel']}
        />
      </div>

      {showControls && (
        <div className="mb-6 space-y-4">
          {/* Granularity Selection */}
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">Time Period:</label>
            <div className="flex gap-2">
              {(['annual', 'quarterly', 'monthly'] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => handleGranularityChange(g)}
                  className={`px-3 py-1 text-sm rounded-md transition-colors ${
                    filters.granularity === g
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {g.charAt(0).toUpperCase() + g.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Chart Type Selection */}
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">Chart Type:</label>
            <div className="flex gap-2">
              {(['area', 'line', 'bar'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setChartType(type)}
                  className={`px-3 py-1 text-sm rounded-md transition-colors ${
                    chartType === type
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Display Options */}
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showMovingAvg}
                onChange={(e) => setShowMovingAvg(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              Show 3-Period Moving Average
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showGrowthRate}
                onChange={(e) => setShowGrowthRate(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              Show Growth Rates in Tooltip
            </label>
          </div>
        </div>
      )}

      {/* Chart or Loading State */}
      {isLoading ? (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600 mb-4"></div>
            <p className="text-sm text-gray-600">Loading spending trends...</p>
          </div>
        </div>
      ) : data && data.data.length > 0 ? (
        <>
          <SpendTrendChart
            data={data.data}
            chartType={chartType}
            showGrowthRate={showGrowthRate}
            showMovingAvg={showMovingAvg}
            height={400}
          />

          {/* Summary Stats */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Total Data Points</p>
              <p className="text-2xl font-semibold text-gray-900">{data.metadata.totalRecords}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Total Awards</p>
              <p className="text-2xl font-semibold text-gray-900">
                {data.data.reduce((sum, point) => sum + point.awardCount, 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Total Obligated</p>
              <p className="text-2xl font-semibold text-gray-900">
                $
                {(
                  data.data.reduce((sum, point) => sum + point.totalObligatedAmount, 0) / 1e9
                ).toFixed(2)}
                B
              </p>
            </div>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center h-96">
          <p className="text-gray-600">No data available for the selected filters.</p>
        </div>
      )}
    </div>
  );
}
