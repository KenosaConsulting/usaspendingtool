import React, { useState } from 'react';
import type { Timeline } from '../../lib/types';

interface TimelinePanelProps {
  timeline: Timeline;
}

export default function TimelinePanel({ timeline }: TimelinePanelProps): React.ReactElement {
  const [expandedMilestone, setExpandedMilestone] = useState<number | null>(null);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDaysUntil = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getDateStatus = (dateString: string) => {
    const daysUntil = getDaysUntil(dateString);
    if (daysUntil < 0) return { color: 'text-gray-500', label: 'Past' };
    if (daysUntil <= 30) return { color: 'text-red-600', label: 'Urgent' };
    if (daysUntil <= 90) return { color: 'text-orange-600', label: 'Soon' };
    return { color: 'text-blue-600', label: 'Upcoming' };
  };

  const totalHours = timeline.milestones.reduce((sum, m) => sum + m.estimatedHours, 0);

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Capture Timeline</h3>
            <p className="text-sm text-gray-600 mt-1">
              Key milestones and activities for successful capture
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">{totalHours}h</div>
            <div className="text-xs text-gray-600">Total Effort</div>
          </div>
        </div>
      </div>

      {timeline.milestones.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No milestones defined</div>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />

          <div className="space-y-4">
            {timeline.milestones.map((milestone, index) => {
              const dateStatus = getDateStatus(milestone.date);
              const daysUntil = getDaysUntil(milestone.date);

              return (
                <div key={index} className="relative pl-14">
                  {/* Timeline dot */}
                  <div
                    className={`absolute left-4 top-2 w-4 h-4 rounded-full border-4 border-white ${
                      daysUntil < 0
                        ? 'bg-gray-400'
                        : daysUntil <= 30
                        ? 'bg-red-500'
                        : daysUntil <= 90
                        ? 'bg-orange-500'
                        : 'bg-blue-500'
                    }`}
                  />

                  <div
                    className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => setExpandedMilestone(expandedMilestone === index ? null : index)}
                  >
                    <div className="p-4 bg-white">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-1">{milestone.milestone}</h4>
                          <div className="flex items-center gap-3 text-sm">
                            <div className="flex items-center gap-1">
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                              </svg>
                              <span className={`font-medium ${dateStatus.color}`}>
                                {formatDate(milestone.date)}
                              </span>
                            </div>
                            {daysUntil >= 0 && (
                              <span className={`text-xs font-medium ${dateStatus.color}`}>
                                {daysUntil} days
                              </span>
                            )}
                            <div className="flex items-center gap-1">
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                              <span className="text-gray-600">{milestone.estimatedHours}h</span>
                            </div>
                          </div>
                        </div>
                        <button className="ml-4 text-gray-400 hover:text-gray-600">
                          {expandedMilestone === index ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>

                    {expandedMilestone === index && milestone.activities.length > 0 && (
                      <div className="px-4 pb-4 pt-2 bg-gray-50 border-t">
                        <div className="text-xs font-medium text-gray-600 mb-3">ACTIVITIES</div>
                        <div className="space-y-2">
                          {milestone.activities.map((activity, actIdx) => (
                            <div key={actIdx} className="flex items-start bg-white rounded p-2">
                              <input
                                type="checkbox"
                                className="mt-1 mr-3 h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                onChange={(e) => e.stopPropagation()}
                              />
                              <span className="text-sm text-gray-700">{activity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
