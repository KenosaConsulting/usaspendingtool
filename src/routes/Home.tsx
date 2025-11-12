import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { opportunitiesApi } from '../lib/api';
import MetricCard from '../components/MetricCard';
import PriorityBadge from '../components/PriorityBadge';
import ScoreCard from '../components/ScoreCard';
import { SpendTrendAnalytics } from '../components/SpendTrendAnalytics';

export default function Home(): React.ReactElement {
  const { data: opportunities, isLoading } = useQuery({
    queryKey: ['opportunities', { limit: 10, scored: true }],
    queryFn: () => opportunitiesApi.getAll({ limit: 10, horizonMonths: 12, scored: true })
  });

  const totalValue = opportunities?.reduce((sum, o) => sum + (o.value?.total || 0), 0) || 0;
  const urgentCount = opportunities?.filter((o) => (o.incumbent?.vulnerabilityScore || 0) >= 80).length || 0;
  const highPriorityOpps = opportunities?.filter((o) => (o.priority || 0) === 5).slice(0, 3) || [];
  const topScoredOpps = [...(opportunities || [])]
    .sort((a, b) => (b.compositeScore?.score || 0) - (a.compositeScore?.score || 0))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">HPDA Intelligence Platform</h1>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard title="Opportunities" value={opportunities?.length || 0} subtitle="Expiring in 12 months" />
        <MetricCard
          title="Total Value"
          value={`$${(totalValue / 1000000).toFixed(1)}M`}
          subtitle="Pipeline value"
        />
        <MetricCard title="Urgent" value={urgentCount} subtitle="High vulnerability" />
      </div>

      {/* Spending Trends Analytics */}
      <SpendTrendAnalytics
        initialFilters={{ granularity: 'annual', startYear: 2015, endYear: 2025 }}
        title="Historical Spending Trends"
        showControls={true}
      />

      {/* High Priority Opportunities */}
      {highPriorityOpps.length > 0 && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold flex items-center space-x-2">
              <span>High Priority Opportunities</span>
              <PriorityBadge priority={5} size="md" />
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {highPriorityOpps.map((opp) => (
              <Link key={opp.awardId} to={`/opportunities/${opp.awardId}`} className="block">
                <div className="bg-white p-4 rounded-lg border-2 border-yellow-400 hover:border-yellow-600 hover:shadow-lg transition-all">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <PriorityBadge priority={opp.priority || 0} size="sm" />
                        <h3 className="font-semibold text-lg">{opp.title}</h3>
                      </div>
                      <div className="mt-2 space-y-1 text-sm text-gray-600">
                        <div>Value: ${((opp.value?.total || 0) / 1000000).toFixed(2)}M</div>
                        <div>End Date: {new Date(opp.currentEnd).toLocaleDateString()}</div>
                        <div>Incumbent: {opp.incumbent?.name || 'Unknown'}</div>
                      </div>
                    </div>
                    {opp.compositeScore && (
                      <div className="ml-4">
                        <ScoreCard score={opp.compositeScore.score} size="md" />
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Top Scored Opportunities */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">Top Scored Opportunities</h2>
          <Link to="/opportunities" className="text-blue-600 hover:text-blue-800 transition-colors">
            View All →
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-gray-500">Loading opportunities...</div>
        ) : topScoredOpps && topScoredOpps.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {topScoredOpps.map((opp) => (
              <Link key={opp.awardId} to={`/opportunities/${opp.awardId}`} className="block">
                <div className="bg-white p-4 rounded-lg border hover:border-blue-500 hover:shadow transition-all">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        {opp.priority && <PriorityBadge priority={opp.priority} size="sm" />}
                        <h3 className="font-semibold text-lg">{opp.title}</h3>
                      </div>
                      <div className="mt-2 space-y-1 text-sm text-gray-600">
                        <div>Value: ${((opp.value?.total || 0) / 1000000).toFixed(2)}M</div>
                        <div>End Date: {new Date(opp.currentEnd).toLocaleDateString()}</div>
                        <div>Incumbent: {opp.incumbent?.name || 'Unknown'}</div>
                      </div>
                    </div>
                    {opp.compositeScore && (
                      <div className="ml-4">
                        <ScoreCard score={opp.compositeScore.score} size="md" />
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">No opportunities found</div>
        )}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/opportunities"
            className="p-4 border rounded-lg hover:border-blue-500 hover:shadow transition-all"
          >
            <div className="text-lg font-medium">Find Opportunities</div>
            <div className="text-sm text-gray-600">Browse recompetes</div>
          </Link>
          <div className="p-4 border rounded-lg hover:border-blue-500 hover:shadow cursor-not-allowed opacity-50">
            <div className="text-lg font-medium">Analyze Vendor</div>
            <div className="text-sm text-gray-600">Coming soon</div>
          </div>
          <div className="p-4 border rounded-lg hover:border-blue-500 hover:shadow cursor-not-allowed opacity-50">
            <div className="text-lg font-medium">Market Intel</div>
            <div className="text-sm text-gray-600">Coming soon</div>
          </div>
          <div className="p-4 border rounded-lg hover:border-blue-500 hover:shadow cursor-not-allowed opacity-50">
            <div className="text-lg font-medium">Build Report</div>
            <div className="text-sm text-gray-600">Coming soon</div>
          </div>
        </div>
      </div>
    </div>
  );
}
