import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { opportunitiesApi } from '../lib/api';
import { ReportExport } from '../components/ReportExport';

const formatCurrency = (value: number | undefined): string => {
  if (value === undefined || value === null) return 'Not provided';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const formatDate = (date: Date | string | undefined): string => {
  if (!date) return 'Not provided';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const FieldDisplay: React.FC<{ label: string; value: string | number | undefined | null }> = ({ label, value }) => (
  <div className="py-2">
    <div className="text-sm font-medium text-gray-600">{label}</div>
    <div className="text-base text-gray-900 mt-1">{value || 'Not provided'}</div>
  </div>
);

export default function OpportunityDetail(): React.ReactElement {
  const { id } = useParams<{ id: string }>();

  const { data: opportunity, isLoading, error } = useQuery({
    queryKey: ['opportunity', id],
    queryFn: () => opportunitiesApi.getById(id!),
    enabled: !!id
  });

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500">Loading opportunity details...</div>
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">Failed to load opportunity details</div>
        <Link to="/opportunities" className="text-blue-600 hover:text-blue-800">
          ← Back to Opportunities
        </Link>
      </div>
    );
  }

  const vulnerabilityScore = opportunity.incumbent?.vulnerabilityScore || 0;
  const vulnerabilityColor =
    vulnerabilityScore >= 80
      ? 'bg-red-500'
      : vulnerabilityScore >= 60
      ? 'bg-orange-500'
      : 'bg-green-500';

  const rawAward = opportunity.rawAward;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link to="/opportunities" className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
          ← Back to Opportunities
        </Link>
        <div className="flex items-start justify-between">
          <h1 className="text-3xl font-bold">{opportunity.title}</h1>
          <Link
            to={`/opportunities/${id}/capture`}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            View Capture Plan
          </Link>
        </div>
      </div>

      {/* Report Export */}
      <ReportExport awardId={opportunity.awardId} defaultType="opportunity" />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg border">
          <div className="text-sm font-medium text-gray-600">Contract Value</div>
          <div className="text-3xl font-bold mt-2">${((opportunity.value?.total || 0) / 1000000).toFixed(2)}M</div>
        </div>
        <div className="bg-white p-6 rounded-lg border">
          <div className="text-sm font-medium text-gray-600">End Date</div>
          <div className="text-3xl font-bold mt-2">
            {new Date(opportunity.currentEnd).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg border">
          <div className="text-sm font-medium text-gray-600">Vulnerability</div>
          <div className="mt-2">
            <span className={`${vulnerabilityColor} text-white px-3 py-1 rounded text-2xl font-bold`}>
              {vulnerabilityScore}
            </span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg border">
          <div className="text-sm font-medium text-gray-600">Agency</div>
          <div className="text-lg font-semibold mt-2">{opportunity.agency?.name || 'Unknown'}</div>
        </div>
      </div>

      {/* Award Identifiers */}
      <div className="bg-white rounded-lg border">
        <div className="px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">Award Identifiers</h2>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <FieldDisplay label="Award ID" value={rawAward?.awardId} />
          <FieldDisplay label="PIID" value={rawAward?.piid} />
          <FieldDisplay label="FAIN" value={rawAward?.fain} />
          <FieldDisplay label="URI" value={rawAward?.uri} />
        </div>
      </div>

      {/* Financial Details */}
      <div className="bg-white rounded-lg border">
        <div className="px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">Financial Details</h2>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <FieldDisplay label="Base Obligated Amount" value={formatCurrency(rawAward?.baseObligatedAmount)} />
          <FieldDisplay label="Total Obligated Amount" value={formatCurrency(rawAward?.totalObligatedAmount)} />
          <FieldDisplay label="Base Exercised Options" value={formatCurrency(rawAward?.baseExercisedOptions)} />
          <FieldDisplay label="Current Total Value" value={formatCurrency(rawAward?.currentTotalValue)} />
          <FieldDisplay label="Potential Total Value" value={formatCurrency(rawAward?.potentialTotalValue)} />
          <FieldDisplay label="Annual Value (Estimated)" value={formatCurrency(opportunity.value?.annual)} />
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-lg border">
        <div className="px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">Timeline</h2>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <FieldDisplay label="Period of Performance Start" value={formatDate(rawAward?.periodOfPerformanceStart)} />
          <FieldDisplay label="Period of Performance End" value={formatDate(rawAward?.periodOfPerformanceEnd)} />
          <FieldDisplay label="Signed Date" value={formatDate(rawAward?.signedDate)} />
          <FieldDisplay label="Last Modified Date" value={formatDate(rawAward?.lastModifiedDate)} />
          <FieldDisplay label="Estimated RFP Date" value={formatDate(opportunity.estimatedRfpDate)} />
          <FieldDisplay label="Days Until End" value={opportunity.daysUntilEnd} />
        </div>
      </div>

      {/* Vendor Information */}
      {rawAward?.vendor && (
        <div className="bg-white rounded-lg border">
          <div className="px-6 py-4 border-b">
            <h2 className="text-xl font-semibold">Vendor Information</h2>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
              <FieldDisplay label="Legal Business Name" value={rawAward.vendor.legalBusinessName} />
              <FieldDisplay label="Doing Business As" value={rawAward.vendor.doingBusinessAs} />
              <FieldDisplay label="UEI" value={rawAward.vendor.uei} />
              <FieldDisplay label="DUNS" value={rawAward.vendor.duns} />
              <FieldDisplay label="CAGE Code" value={rawAward.vendor.cageCode} />
            </div>
            <div className="border-t pt-4 mt-4">
              <div className="text-sm font-medium text-gray-600 mb-2">Address</div>
              <div className="text-base text-gray-900">
                {rawAward.vendor.addressLine1 && <div>{rawAward.vendor.addressLine1}</div>}
                {(rawAward.vendor.city || rawAward.vendor.state || rawAward.vendor.zipCode) && (
                  <div>
                    {rawAward.vendor.city && `${rawAward.vendor.city}, `}
                    {rawAward.vendor.state && `${rawAward.vendor.state} `}
                    {rawAward.vendor.zipCode}
                  </div>
                )}
                {!rawAward.vendor.addressLine1 && !rawAward.vendor.city && !rawAward.vendor.state && 'Not provided'}
              </div>
            </div>
            {rawAward.vendor.businessTypes && rawAward.vendor.businessTypes.length > 0 && (
              <div className="border-t pt-4">
                <div className="text-sm font-medium text-gray-600 mb-2">Business Types</div>
                <div className="flex flex-wrap gap-2">
                  {rawAward.vendor.businessTypes.map((type: string, idx: number) => (
                    <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {type}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Agency Information */}
      {rawAward?.agency && (
        <div className="bg-white rounded-lg border">
          <div className="px-6 py-4 border-b">
            <h2 className="text-xl font-semibold">Agency Information</h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8">
            <FieldDisplay label="Agency Name" value={rawAward.agency.name} />
            <FieldDisplay label="Agency Code" value={rawAward.agency.code} />
            <FieldDisplay label="Toptier Agency Name" value={rawAward.agency.toptierName} />
            <FieldDisplay label="Toptier Agency Code" value={rawAward.agency.toptierCode} />
            <FieldDisplay label="Subtier Agency Name" value={rawAward.agency.subtierName} />
            <FieldDisplay label="Subtier Agency Code" value={rawAward.agency.subtierCode} />
          </div>
        </div>
      )}

      {/* Competition Details */}
      <div className="bg-white rounded-lg border">
        <div className="px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">Competition Details</h2>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <FieldDisplay label="Award Type" value={rawAward?.awardType} />
          <FieldDisplay label="Contract Type" value={rawAward?.contractType} />
          <FieldDisplay label="IDV Type" value={rawAward?.idvType} />
          <FieldDisplay label="Extent Competed" value={rawAward?.extentCompeted} />
          <FieldDisplay label="Number of Offers" value={rawAward?.numberOfOffers} />
          <FieldDisplay label="Set-Aside Type" value={rawAward?.setAsideType} />
        </div>
      </div>

      {/* Classification */}
      <div className="bg-white rounded-lg border">
        <div className="px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">Classification</h2>
        </div>
        <div className="p-6 space-y-4">
          {rawAward?.naicsCode && (
            <div>
              <div className="text-sm font-medium text-gray-600">NAICS Code</div>
              <div className="mt-1">
                <span className="px-3 py-1 bg-gray-100 rounded text-sm">
                  {rawAward.naicsCode.code} - {rawAward.naicsCode.description}
                </span>
              </div>
            </div>
          )}
          {rawAward?.pscCode && (
            <div>
              <div className="text-sm font-medium text-gray-600">PSC Code</div>
              <div className="mt-1">
                <span className="px-3 py-1 bg-gray-100 rounded text-sm">
                  {rawAward.pscCode.code} - {rawAward.pscCode.description}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      {rawAward?.description && (
        <div className="bg-white rounded-lg border">
          <div className="px-6 py-4 border-b">
            <h2 className="text-xl font-semibold">Award Description</h2>
          </div>
          <div className="p-6">
            <p className="text-gray-900 whitespace-pre-wrap">{rawAward.description}</p>
          </div>
        </div>
      )}

      {/* Data Quality */}
      <div className="bg-white rounded-lg border">
        <div className="px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">Data Quality & Source</h2>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <FieldDisplay label="Quality Score" value={rawAward?.qualityScore?.toFixed(2)} />
          <FieldDisplay label="Data Source" value={rawAward?.dataSource} />
        </div>
      </div>

      {/* Insights */}
      {opportunity.insights && opportunity.insights.length > 0 && (
        <div className="bg-white rounded-lg border">
          <div className="px-6 py-4 border-b">
            <h2 className="text-xl font-semibold">Insights & Recommendations</h2>
          </div>
          <div className="p-6">
            <ul className="text-gray-700 space-y-2">
              {opportunity.insights.map((insight, idx) => (
                <li key={idx} className="text-base flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Analysis */}
      <div className="bg-white rounded-lg border">
        <div className="px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">Competitive Analysis</h2>
        </div>
        <div className="p-6">
          <div className="text-gray-500 italic">Coming soon: Competitive analysis, win themes, and capture strategy</div>
        </div>
      </div>
    </div>
  );
}
