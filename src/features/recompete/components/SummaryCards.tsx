import React from 'react';
import type { RecompeteOpportunity } from '../types';

interface SummaryCardsProps {
  totalMatches: number;
  opportunities: RecompeteOpportunity[];
}

const formatCurrency = (value: number) => {
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  return `$${value.toLocaleString()}`;
};

export const SummaryCards: React.FC<SummaryCardsProps> = ({ totalMatches, opportunities }) => {
  const totalValue = opportunities.reduce((sum, opp) => sum + opp.totalObligated, 0);
  const expiring30 = opportunities.filter((opp) => opp.daysUntilEnd <= 30).length;
  const expiring90 = opportunities.filter((opp) => opp.daysUntilEnd <= 90).length;

  const cards = [
    {
      label: 'Matches',
      value: totalMatches.toLocaleString(),
      sublabel: 'within filters',
    },
    {
      label: 'Visible Value',
      value: formatCurrency(totalValue),
      sublabel: 'sum of current page',
    },
    {
      label: 'Expiring <30d',
      value: expiring30.toString(),
      sublabel: 'hot window',
    },
    {
      label: 'Expiring <90d',
      value: expiring90.toString(),
      sublabel: 'capture runway',
    },
  ];

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-slate-900 shadow-sm"
          >
            <p className="text-xs uppercase tracking-wide text-slate-500">{card.label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{card.value}</p>
            <p className="text-xs text-slate-500">{card.sublabel}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
