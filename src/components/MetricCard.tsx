import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
}

export default function MetricCard({ title, value, subtitle }: MetricCardProps): React.ReactElement {
  return (
    <div className="bg-white p-6 rounded-lg border">
      <div className="text-sm font-medium text-gray-600">{title}</div>
      <div className="text-3xl font-bold mt-2">{value}</div>
      {subtitle && <div className="text-sm text-gray-500 mt-1">{subtitle}</div>}
    </div>
  );
}
