import React, { useState } from 'react';
import type { WinTheme } from '../../lib/types';

interface WinThemesPanelProps {
  themes: WinTheme[];
}

export default function WinThemesPanel({ themes }: WinThemesPanelProps): React.ReactElement {
  const [expandedTheme, setExpandedTheme] = useState<number | null>(null);

  const getStrengthColor = (strength: string) => {
    switch (strength) {
      case 'high':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600';
    if (confidence >= 60) return 'text-yellow-600';
    return 'text-orange-600';
  };

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Win Themes</h3>
        <p className="text-sm text-gray-600 mt-1">
          Key themes that resonate with the customer and differentiate your solution
        </p>
      </div>

      {themes.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No win themes identified</div>
      ) : (
        <div className="space-y-3">
          {themes.map((theme, index) => (
            <div
              key={index}
              className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
            >
              <div
                className="p-4 cursor-pointer bg-white"
                onClick={() => setExpandedTheme(expandedTheme === index ? null : index)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-gray-900">{theme.theme}</h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded border ${getStrengthColor(theme.strength)}`}>
                        {theme.strength.toUpperCase()}
                      </span>
                      <span className={`text-sm font-medium ${getConfidenceColor(theme.confidence)}`}>
                        {theme.confidence}% confidence
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{theme.description}</p>
                  </div>
                  <button className="ml-4 text-gray-400 hover:text-gray-600">
                    {expandedTheme === index ? (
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

              {expandedTheme === index && theme.evidence.length > 0 && (
                <div className="px-4 pb-4 pt-2 bg-gray-50 border-t">
                  <div className="text-xs font-medium text-gray-600 mb-2">SUPPORTING EVIDENCE</div>
                  <ul className="space-y-1">
                    {theme.evidence.map((item, idx) => (
                      <li key={idx} className="text-sm text-gray-700 flex items-start">
                        <span className="mr-2 text-gray-400">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
