import React from 'react';
import type { ForecastOpportunity } from '../types';

interface ForecastOpportunityDetailProps {
  opportunity: ForecastOpportunity | null;
  onClose: () => void;
}

const formatCurrency = (value?: number | null) => {
  if (value === null || value === undefined) return 'Not specified';
  return `$${value.toFixed(1)}M`;
};

const formatDate = (value?: string | null) => {
  if (!value) return 'TBD';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'TBD';
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
};

const FieldDisplay: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="py-3 border-b border-slate-100 last:border-b-0">
    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{label}</div>
    <div className="text-sm text-slate-900">{value || '—'}</div>
  </div>
);

export const ForecastOpportunityDetail: React.FC<ForecastOpportunityDetailProps> = ({
  opportunity,
  onClose,
}) => {

  // Close on Escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (opportunity) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [opportunity, onClose]);

  if (!opportunity) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 z-40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sidebar */}
      <div className="fixed inset-y-0 right-0 w-full max-w-2xl bg-white shadow-2xl z-50 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4">
          <div className="flex items-start justify-between">
            <div className="flex-1 pr-4">
              <h2 className="text-xl font-bold text-slate-900 leading-tight">
                {opportunity.generatedTitle || opportunity['Requirement Title'] || 'Untitled Opportunity'}
              </h2>
              <p className="text-sm text-slate-500 mt-1 font-mono">
                {opportunity['Opportunity ID']}
              </p>
            </div>
            <button
              onClick={onClose}
              className="flex-shrink-0 p-2 hover:bg-slate-100 rounded-lg transition"
              aria-label="Close"
            >
              <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6 space-y-6">
          {/* Agency & Contract Details */}
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Agency & Contract Details</h3>
            <div className="space-y-0">
              {/* Full Description - Scrollable */}
              {opportunity['Requirement Description'] && (
                <div className="py-3 border-b border-slate-100">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                    Full Description
                  </div>
                  <div className="max-h-48 overflow-y-auto bg-slate-50 rounded p-3 border border-slate-200">
                    <p className="text-sm text-slate-900 leading-relaxed whitespace-pre-wrap">
                      {opportunity['Requirement Description']}
                    </p>
                  </div>
                </div>
              )}
              <FieldDisplay
                label="Original Title"
                value={opportunity['Requirement Title']}
              />
              <FieldDisplay label="Agency" value={opportunity['Agency']} />
              <FieldDisplay label="NAICS Code" value={opportunity['NAICS Code']} />
              <FieldDisplay
                label="Contract Number"
                value={opportunity['Contract Number']}
              />
              <FieldDisplay
                label="Contractor Name"
                value={opportunity['Contractor Name']}
              />
            </div>
          </div>

          {/* Financial Details */}
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Financial Details</h3>
            <div className="space-y-0">
              <FieldDisplay
                label="Value Range"
                value={`${formatCurrency(opportunity['Value Min (Millions)'])} - ${formatCurrency(opportunity['Value Max (Millions)'])}`}
              />
              <FieldDisplay
                label="Minimum Value"
                value={formatCurrency(opportunity['Value Min (Millions)'])}
              />
              <FieldDisplay
                label="Maximum Value"
                value={formatCurrency(opportunity['Value Max (Millions)'])}
              />
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Timeline</h3>
            <div className="space-y-0">
              <FieldDisplay
                label="Solicitation Date"
                value={formatDate(opportunity['Solicitation Date'])}
              />
              <FieldDisplay
                label="Award Date"
                value={formatDate(opportunity['Award Date'])}
              />
            </div>
          </div>

          {/* Procurement Details */}
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Procurement Details</h3>
            <div className="space-y-0">
              <FieldDisplay
                label="Set Aside"
                value={opportunity['Set Aside'] || 'None'}
              />
              <FieldDisplay
                label="Procurement Method"
                value={opportunity['Procurement Method']}
              />
            </div>
          </div>

          {/* Metadata */}
          {(opportunity['_OriginalAgency'] || opportunity['_quality_score'] !== undefined) && (
            <div className="bg-slate-50 rounded-lg border border-slate-200 p-4">
              <h3 className="text-sm font-bold text-slate-700 mb-3">Metadata</h3>
              <div className="space-y-0">
                {opportunity['_OriginalAgency'] && (
                  <FieldDisplay
                    label="Original Agency"
                    value={opportunity['_OriginalAgency']}
                  />
                )}
                {opportunity['_quality_score'] !== undefined && (
                  <FieldDisplay
                    label="Quality Score"
                    value={`${(opportunity['_quality_score'] * 100).toFixed(0)}%`}
                  />
                )}
                {opportunity['_source_file'] && (
                  <FieldDisplay
                    label="Source File"
                    value={opportunity['_source_file']}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
