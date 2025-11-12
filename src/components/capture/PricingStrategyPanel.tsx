import React from 'react';
import type { PricingStrategy } from '../../lib/types';

interface PricingStrategyPanelProps {
  strategy: PricingStrategy;
}

export default function PricingStrategyPanel({ strategy }: PricingStrategyPanelProps): React.ReactElement {
  const getApproachColor = (approach: string) => {
    switch (approach) {
      case 'low_price':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'best_value':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'premium':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low':
        return 'text-green-600';
      case 'medium':
        return 'text-yellow-600';
      case 'high':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Pricing Strategy</h3>
        <p className="text-sm text-gray-600 mt-1">
          Recommended pricing approach and competitive positioning
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Price to Win */}
        <div className="bg-white border rounded-lg p-6">
          <div className="text-sm font-medium text-gray-600 mb-4">Price to Win Estimate</div>

          <div className="mb-6">
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {formatCurrency(strategy.priceToWin.estimated)}
            </div>
            <div className="text-sm text-gray-600">Estimated winning price</div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-t">
              <span className="text-sm text-gray-600">Low End</span>
              <span className="font-semibold text-gray-900">
                {formatCurrency(strategy.priceToWin.lowEnd)}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-t">
              <span className="text-sm text-gray-600">High End</span>
              <span className="font-semibold text-gray-900">
                {formatCurrency(strategy.priceToWin.highEnd)}
              </span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t">
            <div className="text-xs font-medium text-gray-600 mb-2">BASIS</div>
            <div className="text-sm text-gray-700">{strategy.priceToWin.basis}</div>
          </div>
        </div>

        {/* Strategy Details */}
        <div className="bg-white border rounded-lg p-6">
          <div className="text-sm font-medium text-gray-600 mb-4">Strategy Details</div>

          <div className="space-y-4">
            <div>
              <div className="text-xs font-medium text-gray-600 mb-2">APPROACH</div>
              <span className={`inline-block px-3 py-1 text-sm font-medium rounded border ${getApproachColor(strategy.approach)}`}>
                {strategy.approach.replace('_', ' ').toUpperCase()}
              </span>
            </div>

            <div>
              <div className="text-xs font-medium text-gray-600 mb-2">COMPETITIVE BAND</div>
              <span className="inline-block px-3 py-1 text-sm font-medium rounded border bg-gray-100 text-gray-800 border-gray-300">
                {strategy.competitiveBand.toUpperCase()}
              </span>
            </div>

            <div>
              <div className="text-xs font-medium text-gray-600 mb-2">RISK LEVEL</div>
              <span className={`text-lg font-bold ${getRiskColor(strategy.riskLevel)}`}>
                {strategy.riskLevel.toUpperCase()}
              </span>
            </div>

            <div>
              <div className="text-xs font-medium text-gray-600 mb-2">CONFIDENCE</div>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${strategy.confidence}%` }}
                  />
                </div>
                <span className="text-sm font-semibold text-gray-900">{strategy.confidence}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rationale */}
      <div className="bg-white border rounded-lg p-6">
        <div className="text-sm font-medium text-gray-700 mb-3">Strategic Rationale</div>
        <div className="text-gray-800 leading-relaxed">{strategy.rationale}</div>
      </div>
    </div>
  );
}
