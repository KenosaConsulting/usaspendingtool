import React from 'react';
import { Activity } from 'lucide-react';
import type { RecompeteOpportunity } from '../types';
import { useContractVelocity, useContractCycles } from '../../../hooks/useAnalysisData';
import type { ContractCycleParams } from '../../../lib/analysisClient';
import { AnalysisLoading, AnalysisError } from '../../../components/AnalysisState';

interface CaptureInsightsPanelProps {
  opportunity?: RecompeteOpportunity;
  variant?: 'inline' | 'drawer';
  className?: string;
}

const containerStyles: Record<'inline' | 'drawer', string> = {
  inline:
    'rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-[#f4f7fb] to-[#e4e9f2] p-5 text-sm text-slate-800 shadow-sm',
  drawer: 'rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-800',
};

const formatDate = (value?: string | null) => {
  if (!value) return 'TBD';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'TBD';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const CaptureInsightsPanel: React.FC<CaptureInsightsPanelProps> = ({
  opportunity,
  variant = 'inline',
  className,
}) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  React.useEffect(() => {
    setIsExpanded(false);
  }, [opportunity?.awardId]);

  const velocitySegment = React.useMemo(() => {
    if (!opportunity) return null;
    if (opportunity.agency?.id) {
      return `agency:${opportunity.agency.id}`;
    }
    if (opportunity.naicsCode) {
      return `naics:${opportunity.naicsCode}`;
    }
    return null;
  }, [opportunity]);

  const cycleParams = React.useMemo<ContractCycleParams | null>(() => {
    if (!opportunity?.agency?.id) return null;
    return {
      agencyId: opportunity.agency.id,
      naicsCodeId: undefined,
      fiscalYears: undefined,
    };
  }, [opportunity]);

  const velocityQuery = useContractVelocity(velocitySegment ?? undefined, {
    enabled: isExpanded && Boolean(velocitySegment),
  });

  const contractCycleQuery = useContractCycles(cycleParams ?? undefined, {
    enabled: isExpanded && Boolean(cycleParams),
  });

  const containerClass = `${containerStyles[variant]} ${className ?? ''}`;

  return (
    <div className={containerClass}>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.4em] text-blue-300">Capture guidance</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">
            {variant === 'inline' ? 'Contract timeline intel' : 'Timing intelligence (beta)'}
          </h3>
          <p className="text-xs text-slate-500">
            Contract Velocity + Contract Cycle analyzers run on demand to avoid interruptions during
            the live collection window.
          </p>
        </div>
        <button
          onClick={() => setIsExpanded((prev) => !prev)}
          disabled={!opportunity}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs uppercase tracking-wide transition ${
            isExpanded
              ? 'border-transparent bg-gradient-to-r from-[#4cbfff] to-[#008cff] text-white shadow'
              : 'border-slate-300 text-slate-700 hover:border-[#008cff]'
          } ${!opportunity ? 'cursor-not-allowed opacity-40' : ''}`}
        >
          <Activity size={14} />
          {!opportunity ? 'Select an opportunity' : isExpanded ? 'Hide insights' : 'Run capture insights'}
        </button>
      </div>

      {!opportunity ? (
        <p className="mt-4 text-sm text-slate-500">
          Select an opportunity from the table to generate a capture-ready velocity + cycle profile.
        </p>
      ) : !isExpanded ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
          Launch on-demand analysis when you need deeper capture intelligence for{' '}
          <span className="font-semibold text-slate-900">{opportunity.title || opportunity.awardId}</span>. The
          analyzers will use historical agency + NAICS signals without throttling the ingestion jobs.
        </div>
      ) : (
        <>
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
            <p className="text-[10px] uppercase tracking-[0.4em] text-slate-500">Current focus</p>
            <div className="mt-1 text-base font-semibold text-slate-900">
              {opportunity.title || opportunity.piid || opportunity.awardId}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Period of performance ends {formatDate(opportunity.periodEnd)} · {opportunity.daysUntilEnd}{' '}
              days remaining
            </div>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">Contract velocity</p>
              {!velocitySegment && (
                <p className="mt-3 text-sm text-slate-500">
                  Agency/NAICS identifiers missing, so we cannot run the velocity analyzer for this record.
                </p>
              )}
              {velocitySegment && velocityQuery.isLoading && (
                <div className="mt-3">
                  <AnalysisLoading label="Calculating historical gap patterns..." />
                </div>
              )}
              {velocitySegment && velocityQuery.isError && (
                <div className="mt-3">
                  <AnalysisError
                    message="Unable to load contract velocity right now."
                    onRetry={() => velocityQuery.refetch()}
                  />
                </div>
              )}
              {velocitySegment && velocityQuery.data && (
                <div className="mt-4 space-y-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Average gap</p>
                    <p className="text-2xl font-semibold text-slate-900">
                      {Math.round(velocityQuery.data.timings.avgGapDays)} days
                    </p>
                    <p className="text-xs text-slate-500">
                      Median {Math.round(velocityQuery.data.timings.medianGapDays)} days
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Distribution</p>
                    <dl className="mt-2 grid grid-cols-3 gap-2 text-xs">
                      {(['fast', 'typical', 'slow'] as const).map((bucket) => (
                        <div
                          key={bucket}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-center"
                        >
                          <dt className="uppercase tracking-wide text-[10px] text-slate-500">{bucket}</dt>
                          <dd className="text-sm font-semibold text-slate-900">
                            {velocityQuery.data.timings.distribution[bucket]}%
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-900/60 px-3 py-2 text-xs text-slate-500">
                    Ideal capture start:{' '}
                    <span className="font-semibold text-slate-900">
                      {velocityQuery.data.recommendations.idealCaptureStart} days out
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">Contract cycle signals</p>
              {!cycleParams && (
                <p className="mt-3 text-sm text-slate-500">
                  Missing agency linkage, so the cycle analyzer cannot execute for this award.
                </p>
              )}
              {cycleParams && contractCycleQuery.isLoading && (
                <div className="mt-3">
                  <AnalysisLoading label="Searching for micro-patterns..." />
                </div>
              )}
              {cycleParams && contractCycleQuery.isError && (
                <div className="mt-3">
                  <AnalysisError
                    message="Unable to detect contract cycles."
                    onRetry={() => contractCycleQuery.refetch()}
                  />
                </div>
              )}
              {cycleParams && contractCycleQuery.data && contractCycleQuery.data.length > 0 && (
                <div className="mt-4 space-y-3 text-sm">
                  {contractCycleQuery.data.slice(0, 2).map((pattern) => (
                    <div
                      key={`${pattern.pattern}-${pattern.type}`}
                      className="rounded-lg border border-slate-200 bg-slate-900/60 px-3 py-2"
                    >
                      <p className="text-xs uppercase tracking-wide text-blue-200">{pattern.type}</p>
                      <p className="text-sm font-semibold text-slate-900">{pattern.pattern}</p>
                      <p className="text-xs text-slate-500">{pattern.insight}</p>
                      <p className="mt-1 text-xs text-slate-500">{pattern.strategy}</p>
                    </div>
                  ))}
                </div>
              )}
              {cycleParams && contractCycleQuery.data && contractCycleQuery.data.length === 0 && (
                <p className="mt-3 text-sm text-slate-500">
                  Not enough historical awards to identify a confident cycle for this segment.
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CaptureInsightsPanel;
