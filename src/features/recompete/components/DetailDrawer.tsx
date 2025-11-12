import React from 'react';
import { X } from 'lucide-react';
import type { RecompeteOpportunity } from '../types';
import { CaptureInsightsPanel } from './CaptureInsightsPanel';
import { describeContractType, describeExtentCompeted } from '../../../lib/awardLookups';

interface DetailDrawerProps {
  opportunity?: RecompeteOpportunity;
  onClose: () => void;
}

const formatCurrency = (value?: number | null) => {
  if (value === null || value === undefined) return '—';
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  return `$${value.toLocaleString()}`;
};

const formatDate = (value?: string | null) => {
  if (!value) return 'TBD';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'TBD';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const DetailDrawer: React.FC<DetailDrawerProps> = ({ opportunity, onClose }) => {
  if (!opportunity) return null;
  const extentCompetedLabel = opportunity.extentCompeted
    ? describeExtentCompeted(opportunity.extentCompeted)
    : 'TBD';
  const contractTypeLabel = opportunity.contractType
    ? describeContractType(opportunity.contractType)
    : 'TBD';

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-3xl overflow-y-auto border-l border-white/10 bg-slate-950/95 p-6 text-slate-100 backdrop-blur">
      <div className="flex items-start justify-between">
        <div className="pr-6">
          <p className="text-xs uppercase tracking-wide text-slate-500">Award</p>
          <h2 className="text-3xl font-semibold text-white">
            {opportunity.title || opportunity.piid}
          </h2>
          <p className="text-sm text-slate-400">{opportunity.awardId}</p>
          {opportunity.description && (
            <p className="mt-3 text-sm text-slate-300 whitespace-pre-line">
              {opportunity.description}
            </p>
          )}
        </div>
        <button
          onClick={onClose}
          className="rounded-full border border-white/10 p-2 text-slate-300 hover:text-white"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-white/5 bg-white/5 p-3">
          <p className="text-xs text-slate-400">Agency</p>
          <p className="text-base font-semibold text-white">{opportunity.agency?.name || 'Unknown'}</p>
          <p className="text-xs text-slate-500">{opportunity.agency?.toptierName || '—'}</p>
        </div>
        <div className="rounded-xl border border-white/5 bg-white/5 p-3">
          <p className="text-xs text-slate-400">Incumbent</p>
          <p className="text-base font-semibold text-white">
            {opportunity.incumbent?.name || 'Unknown'}
          </p>
          <p className="text-xs text-slate-500">
            {opportunity.incumbent?.totalAwards || 0} federal awards
          </p>
        </div>
        <div className="rounded-xl border border-white/5 bg-white/5 p-3">
          <p className="text-xs text-slate-400">Classification</p>
          <p className="text-base font-semibold text-white">
            {opportunity.naicsCode || 'NAICS TBD'}
          </p>
          <p className="text-xs text-slate-500">{opportunity.pscCode || 'PSC TBD'}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/5 bg-white/5 p-4 text-sm">
          <h3 className="text-xs uppercase tracking-wide text-slate-400">Financials</h3>
          <dl className="mt-3 space-y-2">
            <div className="flex justify-between">
              <dt>Total obligated</dt>
              <dd className="font-semibold text-white">{formatCurrency(opportunity.totalObligated)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Potential ceiling</dt>
              <dd className="font-semibold text-white">{formatCurrency(opportunity.potentialValue)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Unexercised</dt>
              <dd className="font-semibold text-white">
                {opportunity.unexercisedPercent !== null
                  ? `${opportunity.unexercisedPercent.toFixed(1)}%`
                  : '—'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-white/5 bg-white/5 p-4 text-sm">
          <h3 className="text-xs uppercase tracking-wide text-slate-400">Competition profile</h3>
          <dl className="mt-3 space-y-2">
            <div className="flex justify-between">
              <dt>Set-aside</dt>
              <dd className="font-semibold text-white">{opportunity.setAsideType || 'None'}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Extent competed</dt>
              <dd className="font-semibold text-white">{extentCompetedLabel}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Contract type</dt>
              <dd className="font-semibold text-white">{contractTypeLabel}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-white/5 bg-white/5 p-4 text-sm">
        <h3 className="text-xs uppercase tracking-wide text-slate-400">Timeline</h3>
        <div className="mt-3 flex justify-between text-slate-300">
          <span>Period of performance end</span>
          <span className="font-semibold text-white">
            {formatDate(opportunity.periodEnd)} ({opportunity.daysUntilEnd} days)
          </span>
        </div>
        <p className="mt-3 text-sm text-slate-300">
          This recompete is projected to end in {opportunity.daysUntilEnd} days.{' '}
          {opportunity.setAsideType
            ? `Current designation: ${opportunity.setAsideType.toLowerCase()}. `
            : ''}
          {opportunity.extentCompeted
            ? `Previous award method: ${extentCompetedLabel.toLowerCase()}.`
            : ''}
        </p>
      </div>

      <div className="mt-6">
        <CaptureInsightsPanel opportunity={opportunity} variant="drawer" />
      </div>
    </div>
  );
};
