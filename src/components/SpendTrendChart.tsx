/**
 * SpendTrendChart Component
 * Interactive spending trend visualization using Recharts
 */

import { useMemo } from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { TooltipProps } from 'recharts';
import type { SpendingTrendDataPoint } from '../lib/api';

export interface SpendTrendChartProps {
  data: SpendingTrendDataPoint[];
  chartType?: 'line' | 'area' | 'bar';
  height?: number;
  showGrowthRate?: boolean;
  showMovingAvg?: boolean;
}

export function SpendTrendChart({
  data,
  chartType = 'area',
  height = 400,
  showGrowthRate = false,
  showMovingAvg = true,
}: SpendTrendChartProps) {
  interface ChartDatum {
    label: string;
    amount: number;
    count: number;
    avgValue: number;
    growthRate?: number;
    yoyGrowthRate?: number;
    movingAvg?: number;
  }

  // Format the data for display
  const chartData = useMemo<ChartDatum[]>(() => {
    return data.map((point) => {
      // Create label based on granularity
      let label: string;
      if (point.fiscalQuarter) {
        label = `FY${point.fiscalYear} Q${point.fiscalQuarter}`;
      } else if (point.fiscalMonth) {
        const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        label = `${monthNames[point.fiscalMonth]} ${point.fiscalYear}`;
      } else {
        label = `FY${point.fiscalYear}`;
      }

      return {
        label,
        amount: point.totalObligatedAmount,
        count: point.awardCount,
        avgValue: point.avgAwardValue,
        growthRate: point.growthRate,
        yoyGrowthRate: point.yoyGrowthRate,
        movingAvg: point.movingAvg3,
      };
    });
  }, [data]);

  // Format currency for display
  const formatCurrency = (value: number): string => {
    if (value >= 1e9) {
      return `$${(value / 1e9).toFixed(2)}B`;
    } else if (value >= 1e6) {
      return `$${(value / 1e6).toFixed(2)}M`;
    } else if (value >= 1e3) {
      return `$${(value / 1e3).toFixed(2)}K`;
    }
    return `$${value.toFixed(2)}`;
  };

  // Custom tooltip
  const CustomTooltip: React.FC<TooltipProps<number, string>> = ({
    active,
    payload,
    label,
  }) => {
    if (active && payload && payload.length) {
      const datum = payload[0]?.payload as ChartDatum | undefined;
      if (!datum) {
        return null;
      }
      return (
        <div className="bg-white p-4 border border-gray-300 rounded shadow-lg">
          <p className="font-semibold text-gray-900 mb-2">{label}</p>
          <div className="space-y-1 text-sm">
            <p className="text-blue-600">
              <strong>Total Obligated:</strong> {formatCurrency(datum.amount)}
            </p>
            <p className="text-gray-700">
              <strong>Award Count:</strong> {datum.count.toLocaleString()}
            </p>
            <p className="text-gray-700">
              <strong>Avg Award Value:</strong> {formatCurrency(datum.avgValue)}
            </p>
            {showMovingAvg && datum.movingAvg && (
              <p className="text-purple-600">
                <strong>3-Period Avg:</strong> {formatCurrency(datum.movingAvg)}
              </p>
            )}
            {showGrowthRate && datum.growthRate !== undefined && (
              <p className={datum.growthRate >= 0 ? 'text-green-600' : 'text-red-600'}>
                <strong>Growth Rate:</strong> {datum.growthRate > 0 ? '+' : ''}
                {datum.growthRate.toFixed(2)}%
              </p>
            )}
            {showGrowthRate && datum.yoyGrowthRate !== undefined && (
              <p className={datum.yoyGrowthRate >= 0 ? 'text-green-600' : 'text-red-600'}>
                <strong>YoY Growth:</strong> {datum.yoyGrowthRate > 0 ? '+' : ''}
                {datum.yoyGrowthRate.toFixed(2)}%
              </p>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  // Common chart props
  const commonProps = {
    data: chartData,
    margin: { top: 10, right: 30, left: 0, bottom: 0 },
  };

  const commonAxisProps = {
    xAxis: {
      dataKey: 'label',
      stroke: '#6B7280',
      fontSize: 12,
      angle: -45,
      textAnchor: 'end' as const,
      height: 80,
    },
    yAxis: {
      stroke: '#6B7280',
      fontSize: 12,
      tickFormatter: formatCurrency,
    },
  };

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={height}>
        {chartType === 'line' ? (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis {...commonAxisProps.xAxis} />
            <YAxis {...commonAxisProps.yAxis} />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="line"
              formatter={(value) => {
                if (value === 'amount') return 'Total Obligated Amount';
                if (value === 'movingAvg') return '3-Period Moving Average';
                return value;
              }}
            />
            <Line
              type="monotone"
              dataKey="amount"
              stroke="#3B82F6"
              strokeWidth={2}
              dot={{ fill: '#3B82F6', r: 4 }}
              activeDot={{ r: 6 }}
            />
            {showMovingAvg && (
              <Line
                type="monotone"
                dataKey="movingAvg"
                stroke="#A855F7"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            )}
          </LineChart>
        ) : chartType === 'area' ? (
          <AreaChart {...commonProps}>
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id="colorMovingAvg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#A855F7" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#A855F7" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis {...commonAxisProps.xAxis} />
            <YAxis {...commonAxisProps.yAxis} />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="rect"
              formatter={(value) => {
                if (value === 'amount') return 'Total Obligated Amount';
                if (value === 'movingAvg') return '3-Period Moving Average';
                return value;
              }}
            />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="#3B82F6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorAmount)"
            />
            {showMovingAvg && (
              <Area
                type="monotone"
                dataKey="movingAvg"
                stroke="#A855F7"
                strokeWidth={2}
                strokeDasharray="5 5"
                fillOpacity={1}
                fill="url(#colorMovingAvg)"
              />
            )}
          </AreaChart>
        ) : (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis {...commonAxisProps.xAxis} />
            <YAxis {...commonAxisProps.yAxis} />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="rect"
              formatter={(value) => {
                if (value === 'amount') return 'Total Obligated Amount';
                return value;
              }}
            />
            <Bar dataKey="amount" fill="#3B82F6" radius={[4, 4, 0, 0]} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
