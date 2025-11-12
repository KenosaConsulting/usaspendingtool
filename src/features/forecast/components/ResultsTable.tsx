import React, { useState } from 'react';
import type { MatchResult } from '../types';
import { CheckCircleIcon } from './icons';

interface ResultsTableProps {
  results: MatchResult[];
}

const tierColorMap = {
    A: 'bg-green-50 text-green-700 border-green-500',
    B: 'bg-blue-50 text-blue-700 border-blue-500',
    C: 'bg-amber-50 text-amber-700 border-amber-500',
    D: 'bg-red-50 text-red-700 border-red-500',
};

const DetailRow: React.FC<{ result: MatchResult }> = ({ result }) => (
    <tr className="bg-slate-50">
        <td colSpan={6} className="p-0">
            <div className="p-4 sm:p-6 space-y-6">
                {/* Full Original Description */}
                {result.original_description && (
                    <div className="pb-6 border-b border-slate-200">
                        <h4 className="font-bold text-slate-800 mb-3">Full Description</h4>
                        <div className="max-h-64 overflow-y-auto bg-white rounded-lg p-4 border border-slate-200">
                            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{result.original_description}</p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h4 className="font-bold text-blue-600 mb-2">AI Match Reasoning</h4>
                        <p className="text-sm text-slate-700 italic">{result.matchReasoning}</p>
                        {result.ai_description && (
                            <>
                             <h4 className="font-bold text-blue-600 mt-4 mb-2">AI Generated Summary</h4>
                             <p className="text-sm text-slate-700">{result.ai_description}</p>
                            </>
                        )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <h4 className="font-bold text-green-600 mb-2">Strengths</h4>
                            <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                                {result.strengths.map((s, i) => <li key={`s-${i}`}>{s}</li>)}
                            </ul>
                        </div>
                         <div>
                            <h4 className="font-bold text-amber-600 mb-2">Weaknesses / Gaps</h4>
                            <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                                {result.weaknesses.map((w, i) => <li key={`w-${i}`}>{w}</li>)}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </td>
    </tr>
);


export const ResultsTable: React.FC<ResultsTableProps> = ({ results }) => {
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  if (results.length === 0) {
    return (
        <div className="text-center p-8 bg-white rounded-lg border border-dashed border-slate-200">
            <h3 className="text-lg font-semibold text-amber-700">No Matches Found</h3>
            <p className="text-slate-600 mt-2">The AI analysis completed, but no relevant opportunities were found in your database for this contractor.</p>
        </div>
    )
  }

  const handleRowClick = (id: string) => {
    setExpandedRowId(prevId => (prevId === id ? null : id));
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase tracking-wide">
          <tr>
            <th className="p-3 w-20">Tier</th>
            <th className="p-3 w-20">Score</th>
            <th className="p-3" style={{minWidth: '300px', maxWidth: '400px'}}>Title</th>
            <th className="p-3 w-40">Agency</th>
            <th className="p-3 w-32">NAICS</th>
            <th className="p-3 w-32 text-right">Value</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => (
            <React.Fragment key={result.opportunity_id}>
                <tr
                    className="border-b border-slate-200 hover:bg-slate-50 transition-colors duration-200 cursor-pointer"
                    onClick={() => handleRowClick(result.opportunity_id)}
                >
                  <td className="p-3 align-top">
                    <span className={`px-2 py-1 text-xs font-bold rounded-full border ${tierColorMap[result.match_tier]}`}>
                      {result.match_tier}
                    </span>
                  </td>
                  <td className="p-3 font-mono align-top text-blue-600 font-semibold">
                    {result.match_score.toFixed(1)}%
                  </td>
                  <td className="p-3" style={{minWidth: '300px', maxWidth: '400px'}}>
                    <div className="flex items-start gap-2">
                         <p className="font-semibold text-slate-900 line-clamp-2" title={result.title}>{result.title}</p>
                         {result.is_ai_enhanced && result.entity_overlap_score && result.entity_overlap_score > 0.7 && (
                            <div className="w-4 h-4 text-green-600 shrink-0 mt-0.5" title={`AI summary verified (Entity overlap: ${(result.entity_overlap_score * 100).toFixed(0)}%)`}>
                                <CheckCircleIcon />
                            </div>
                         )}
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-1 truncate">{result.opportunity_id}</p>
                  </td>
                  <td className="p-3 align-top text-slate-700">
                    <p className="line-clamp-2" title={result.agency}>{result.agency}</p>
                  </td>
                  <td className="p-3 align-top font-mono text-slate-700 text-xs whitespace-nowrap">{result.naics}</td>
                  <td className="p-3 align-top text-right font-mono text-slate-700 text-xs whitespace-nowrap" title={`Parsed: $${result.value_min.toFixed(1)}M - $${result.value_max.toFixed(1)}M`}>
                     {result.value_display}
                  </td>
                </tr>
                {expandedRowId === result.opportunity_id && <DetailRow result={result} />}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};
