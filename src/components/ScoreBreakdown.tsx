import React from 'react';
import type { CompositeScore } from '../lib/types';

interface ScoreBreakdownProps {
  compositeScore: CompositeScore;
}

const getScoreColor = (score: number): string => {
  if (score >= 80) return 'bg-green-500';
  if (score >= 60) return 'bg-yellow-500';
  if (score >= 50) return 'bg-orange-500';
  return 'bg-red-500';
};

const getTextColor = (score: number): string => {
  if (score >= 80) return 'text-green-700';
  if (score >= 60) return 'text-yellow-700';
  if (score >= 50) return 'text-orange-700';
  return 'text-red-700';
};

const factorLabels: Record<keyof CompositeScore['factors'], string> = {
  recompeteTimingScore: 'Recompete Timing',
  marketOpportunityScore: 'Market Opportunity',
  incumbentVulnerabilityScore: 'Incumbent Vulnerability',
  competitivePositionScore: 'Competitive Position',
  relationshipScore: 'Relationship',
  capabilityMatchScore: 'Capability Match'
};

const rationaleKeys: Record<keyof CompositeScore['factors'], keyof CompositeScore['rationale']> = {
  recompeteTimingScore: 'recompeteTiming',
  marketOpportunityScore: 'marketOpportunity',
  incumbentVulnerabilityScore: 'incumbentVulnerability',
  competitivePositionScore: 'competitivePosition',
  relationshipScore: 'relationship',
  capabilityMatchScore: 'capabilityMatch'
};

export default function ScoreBreakdown({ compositeScore }: ScoreBreakdownProps): React.ReactElement {
  const { factors, weights, rationale } = compositeScore;

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {(Object.keys(factors) as Array<keyof typeof factors>).map((key) => {
          const score = factors[key];
          const weight = weights[key];
          const rationaleKey = rationaleKeys[key];
          const rationaleText = rationale[rationaleKey];

          return (
            <div key={key} className="space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium">{factorLabels[key]}</span>
                  <span className="text-xs text-gray-500">({Math.round(weight * 100)}% weight)</span>
                </div>
                <span className={`text-sm font-semibold ${getTextColor(score)}`}>{score}</span>
              </div>
              <div className="relative w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full ${getScoreColor(score)} transition-all duration-500`}
                  style={{ width: `${score}%` }}
                />
              </div>
              {rationaleText && (
                <p className="text-xs text-gray-600 italic pl-2 border-l-2 border-gray-300">{rationaleText}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
