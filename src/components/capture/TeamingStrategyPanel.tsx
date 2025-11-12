import React from 'react';
import type { TeamingStrategy } from '../../lib/types';

interface TeamingStrategyPanelProps {
  strategy: TeamingStrategy;
}

export default function TeamingStrategyPanel({ strategy }: TeamingStrategyPanelProps): React.ReactElement {
  return (
    <div className="space-y-4">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Teaming Strategy</h3>
        <p className="text-sm text-gray-600 mt-1">
          Analysis of whether to pursue solo or with teaming partners
        </p>
      </div>

      <div className="bg-white border rounded-lg p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-shrink-0">
            {strategy.shouldTeam ? (
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
            ) : (
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {strategy.shouldTeam ? 'Pursue with Partners' : 'Pursue Solo'}
            </div>
            <div className="text-sm text-gray-600">
              {strategy.shouldTeam
                ? 'Teaming is recommended for this opportunity'
                : 'You can effectively compete without teaming partners'}
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="text-sm font-medium text-gray-700 mb-2">Rationale</div>
          <div className="text-gray-800 leading-relaxed">{strategy.teamingRationale}</div>
        </div>

        {strategy.recommendations.length > 0 && (
          <div>
            <div className="text-sm font-medium text-gray-700 mb-3">
              {strategy.shouldTeam ? 'Partner Recommendations' : 'Key Considerations'}
            </div>
            <div className="space-y-2">
              {strategy.recommendations.map((rec, idx) => (
                <div key={idx} className="flex items-start bg-gray-50 rounded-lg p-3">
                  <svg
                    className="w-5 h-5 text-blue-500 mr-3 flex-shrink-0 mt-0.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span className="text-sm text-gray-800">{rec}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
