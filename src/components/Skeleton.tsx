/**
 * Skeleton Loading Components
 * Provides skeleton screens for various content types
 */

import React from 'react';

interface SkeletonProps {
  className?: string;
}

/**
 * Base skeleton with shimmer animation
 */
export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => (
  <div
    className={`animate-pulse rounded-lg bg-gradient-to-r from-slate-700/40 via-slate-600/40 to-slate-700/40 bg-[length:200%_100%] ${className}`}
    style={{ animation: 'shimmer 2s ease-in-out infinite' }}
  />
);

/**
 * Skeleton for chart/visualization areas
 */
export const ChartSkeleton: React.FC = () => (
  <div className="space-y-3">
    <div className="flex items-end justify-between gap-2">
      {[60, 45, 75, 55, 80, 50, 70].map((height, i) => (
        <Skeleton key={i} className={`h-${height} flex-1`} style={{ height: `${height}px` }} />
      ))}
    </div>
    <div className="flex gap-2">
      <Skeleton className="h-2 w-12" />
      <Skeleton className="h-2 w-12" />
      <Skeleton className="h-2 w-12" />
    </div>
  </div>
);

/**
 * Skeleton for data tables
 */
export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-2">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-3">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 w-24" />
      </div>
    ))}
  </div>
);

/**
 * Skeleton for metric cards
 */
export const MetricSkeleton: React.FC = () => (
  <div className="space-y-2">
    <Skeleton className="h-8 w-32" />
    <Skeleton className="h-4 w-24" />
  </div>
);

/**
 * Skeleton for list items
 */
export const ListSkeleton: React.FC<{ items?: number }> = ({ items = 3 }) => (
  <div className="space-y-3">
    {Array.from({ length: items }).map((_, i) => (
      <div key={i} className="flex items-center justify-between">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="h-6 w-16" />
      </div>
    ))}
  </div>
);

/**
 * Skeleton for progress bars
 */
export const ProgressSkeleton: React.FC<{ bars?: number }> = ({ bars = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: bars }).map((_, i) => (
      <div key={i} className="space-y-1">
        <div className="flex justify-between">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-12" />
        </div>
        <Skeleton className="h-2 w-full" />
      </div>
    ))}
  </div>
);

// Add shimmer keyframes to global styles
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }
  `;
  document.head.appendChild(style);
}
