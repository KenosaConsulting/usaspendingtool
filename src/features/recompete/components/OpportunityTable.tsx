import React from 'react';
import { ExternalLink } from 'lucide-react';
import type { RecompeteOpportunity } from '../types';
import { describeContractType, describeExtentCompeted } from '../../../lib/awardLookups';
import { buildUsaSpendingUrl } from '../utils/linkBuilders';

interface OpportunityTableProps {
  opportunities: RecompeteOpportunity[];
  onSelect: (opportunity: RecompeteOpportunity) => void;
  selectedId?: string;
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

const badgeClass = (days: number) => {
  if (days <= 30) return 'bg-red-100 text-red-700 border border-red-200';
  if (days <= 90) return 'bg-amber-100 text-amber-700 border border-amber-200';
  return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
};

const getAgencyNames = (opportunity: RecompeteOpportunity) => {
  const topAgency =
    opportunity.agency?.toptierName ||
    opportunity.agency?.name ||
    opportunity.agency?.code ||
    'Unknown agency';
  const subAgency = opportunity.agency?.name || null;
  const showSubAgency =
    subAgency &&
    opportunity.agency?.toptierName &&
    subAgency.toLowerCase() !== opportunity.agency.toptierName.toLowerCase();
  return { topAgency, subAgency: showSubAgency ? subAgency : null };
};

export const OpportunityTable: React.FC<OpportunityTableProps> = ({ opportunities, onSelect, selectedId }) => {
  if (!opportunities.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-500">
        No opportunities match these filters.
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
      <div className="overflow-x-auto max-h-[calc(100vh-400px)]">
        <table className="w-full table-fixed border-collapse text-sm">
          <thead className="sticky top-0 z-10 text-xs uppercase tracking-wide text-slate-500 shadow-sm">
            <tr>
              <th scope="col" className="px-3 py-3 text-left font-semibold w-[300px] min-w-[200px] bg-slate-50">Opportunity</th>
              <th scope="col" className="px-3 py-3 text-left font-semibold w-[180px] bg-slate-50">Agency</th>
              <th scope="col" className="px-3 py-3 text-left font-semibold w-[160px] hidden lg:table-cell bg-slate-50">Sub-agency</th>
              <th scope="col" className="px-3 py-3 text-left font-semibold w-[140px] bg-slate-50">NAICS</th>
              <th scope="col" className="px-3 py-3 text-left font-semibold w-[120px] hidden xl:table-cell bg-slate-50">PSC</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold w-[120px] bg-slate-50">Base Obligated</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold w-[120px] bg-slate-50">Total Obligated</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold w-[120px] hidden xl:table-cell bg-slate-50">Potential Value</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold w-[120px] hidden 2xl:table-cell bg-slate-50">Unexercised</th>
              <th scope="col" className="px-3 py-3 text-left font-semibold w-[140px] bg-slate-50">End Date</th>
              <th scope="col" className="px-3 py-3 text-left font-semibold w-[160px] hidden md:table-cell bg-slate-50">Incumbent</th>
              <th scope="col" className="px-3 py-3 text-left font-semibold w-[120px] hidden lg:table-cell bg-slate-50">Set-Aside</th>
              <th scope="col" className="px-3 py-3 text-left font-semibold w-[120px] hidden xl:table-cell bg-slate-50">Competition</th>
              <th scope="col" className="px-3 py-3 text-left font-semibold w-[140px] hidden lg:table-cell bg-slate-50">Contract Type</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold w-[80px] bg-slate-50">Offers</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {opportunities.map((opportunity) => {
              const { topAgency, subAgency } = getAgencyNames(opportunity);
              const usaSpendingUrl = buildUsaSpendingUrl(opportunity.awardId);
              const isSelected = selectedId === opportunity.awardId;

              return (
                <tr
                  key={opportunity.awardId}
                  onClick={() => onSelect(opportunity)}
                  className={`cursor-pointer transition hover:bg-slate-50 ${isSelected ? 'bg-blue-50' : 'bg-white'}`}
                >
                  <td className="px-3 py-3 align-top">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900 leading-snug">
                          {opportunity.title || opportunity.description || opportunity.awardId}
                        </p>
                        <p className="text-xs text-slate-500">{opportunity.piid || opportunity.awardId}</p>
                        {opportunity.naicsDescription && (
                          <p className="text-[11px] uppercase tracking-wide text-slate-500">
                            {opportunity.naicsDescription}
                          </p>
                        )}
                        {opportunity.modificationCount > 0 && (
                          <p className="text-[11px] text-slate-500">
                            {opportunity.modificationCount} modifications · $
                            {opportunity.totalModificationValue.toLocaleString()}
                          </p>
                        )}
                      </div>
                      {usaSpendingUrl && (
                        <a
                          href={usaSpendingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wide text-blue-500 hover:text-blue-700"
                          onClick={(event) => event.stopPropagation()}
                          aria-label="View award on USASpending.gov"
                        >
                          USAspending
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <p className="font-medium text-slate-900">{topAgency}</p>
                    <p className="text-xs text-slate-500">
                      {opportunity.agency?.toptierName || opportunity.agency?.code || '—'}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top hidden lg:table-cell">
                    <p className="font-medium text-slate-900">{subAgency ?? '—'}</p>
                    <p className="text-xs text-slate-500">
                      {subAgency ? opportunity.agency?.subtierCode || '' : ''}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <p className="font-semibold text-slate-900">
                      {opportunity.naicsCode ? `NAICS ${opportunity.naicsCode}` : 'NAICS TBD'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {opportunity.naicsDescription || 'No NAICS description'}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top hidden xl:table-cell">
                    <p className="font-semibold text-slate-900">
                      {opportunity.pscCode ? `PSC ${opportunity.pscCode}` : 'PSC TBD'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {opportunity.pscDescription || 'No PSC description'}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top text-right font-semibold text-slate-900">
                    {formatCurrency(opportunity.baseObligated)}
                    <p className="text-xs text-slate-500">Base value</p>
                  </td>
                  <td className="px-3 py-3 align-top text-right font-semibold text-slate-900">
                    {formatCurrency(opportunity.totalObligated)}
                    <p className="text-xs text-slate-500">Total obligated</p>
                  </td>
                  <td className="px-3 py-3 align-top text-right font-semibold text-slate-900 hidden xl:table-cell">
                    {opportunity.potentialValue !== null && opportunity.potentialValue !== undefined
                      ? formatCurrency(opportunity.potentialValue)
                      : '—'}
                    <p className="text-xs text-slate-500">Ceiling / potential</p>
                  </td>
                  <td className="px-3 py-3 align-top text-right font-semibold text-slate-900 hidden 2xl:table-cell">
                    {opportunity.unexercisedValue !== null && opportunity.unexercisedValue !== undefined
                      ? formatCurrency(opportunity.unexercisedValue)
                      : '—'}
                    <p className="text-xs text-slate-500">
                      {opportunity.unexercisedPercent !== null
                        ? `${opportunity.unexercisedPercent.toFixed(1)}%`
                        : '—'}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <p className="font-semibold text-slate-900">{formatDate(opportunity.periodEnd)}</p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${badgeClass(
                        opportunity.daysUntilEnd
                      )}`}
                    >
                      {opportunity.daysUntilEnd} days
                    </span>
                  </td>
                  <td className="px-3 py-3 align-top hidden md:table-cell">
                    <p className="font-medium text-slate-900">{opportunity.incumbent?.name || 'Unknown'}</p>
                    {opportunity.incumbent?.totalAwards ? (
                      <p className="text-xs text-slate-500">
                        {opportunity.incumbent.totalAwards} awards
                      </p>
                    ) : (
                      <p className="text-xs text-slate-500">No history</p>
                    )}
                  </td>
                  <td className="px-3 py-3 align-top hidden lg:table-cell">
                    <p className="font-medium text-slate-900">{opportunity.setAsideType || 'None'}</p>
                  </td>
                  <td className="px-3 py-3 align-top hidden xl:table-cell">
                    <p className="font-medium text-slate-900">
                      {describeExtentCompeted(opportunity.extentCompeted)}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top hidden lg:table-cell">
                    <p className="font-medium text-slate-900">
                      {describeContractType(opportunity.contractType)}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top text-right font-semibold text-slate-900">
                    {opportunity.numberOfOffers !== null && opportunity.numberOfOffers !== undefined
                      ? opportunity.numberOfOffers
                      : '—'}
                    <p className="text-xs text-slate-500">Offers</p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OpportunityTable;
