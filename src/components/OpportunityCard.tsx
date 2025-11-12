import React from 'react';
import { Link } from 'react-router-dom';
import type { Opportunity } from '../lib/types';

interface OpportunityCardProps {
  opportunity: Opportunity;
}

export default function OpportunityCard({ opportunity }: OpportunityCardProps): React.ReactElement {
  const vulnerabilityScore = opportunity.incumbent?.vulnerabilityScore || 0;
  const vulnerabilityColor =
    vulnerabilityScore >= 80
      ? 'text-red-600'
      : vulnerabilityScore >= 60
      ? 'text-orange-600'
      : 'text-green-600';

  return (
    <Link to={`/opportunities/${opportunity.awardId}`} className="block">
      <div className="bg-white p-4 rounded-lg border hover:border-blue-500 hover:shadow transition-all">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{opportunity.title}</h3>
            <div className="mt-2 space-y-1 text-sm text-gray-600">
              <div>Value: ${((opportunity.value?.total || 0) / 1000000).toFixed(2)}M</div>
              <div>End Date: {new Date(opportunity.currentEnd).toLocaleDateString()}</div>
              <div>Incumbent: {opportunity.incumbent?.name || 'Unknown'}</div>
            </div>
          </div>
          <div className="ml-4">
            <div className={`text-2xl font-bold ${vulnerabilityColor}`}>{vulnerabilityScore}</div>
            <div className="text-xs text-gray-500">Vulnerability</div>
          </div>
        </div>
      </div>
    </Link>
  );
}
