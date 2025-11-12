import React, { useState } from 'react';
import type { ThematicPipeline, Theme } from '../types';
import { ResultsTable } from './ResultsTable';
import { CollapsibleSection } from './CollapsibleSection';
import { exportAuditCsv } from '../api';

const formatValue = (value: number) => {
    if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}B`;
    if (value >= 1) return `$${value.toFixed(1)}M`;
    return `< $1M`;
};

const ThemeCard: React.FC<{ theme: Theme }> = ({ theme }) => {
    const themeTitle = `${theme.themeTitle} (${theme.opportunityCount} Opportunities)`;

    return (
        <CollapsibleSection title={themeTitle}>
            <div className="space-y-6">
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div>
                        <p className="text-sm text-slate-600">Total Theme Value</p>
                        <p className="text-xl font-bold text-blue-600">{formatValue(theme.totalValueMin)} - {formatValue(theme.totalValueMax)}</p>
                    </div>
                    <div>
                        <p className="text-sm text-slate-600">Avg. Match Score</p>
                        <p className="text-xl font-bold text-blue-600">{theme.avgMatchScore.toFixed(1)}%</p>
                    </div>
                    <div>
                        <p className="text-sm text-slate-600">Opportunity Count</p>
                        <p className="text-xl font-bold text-blue-600">{theme.opportunityCount}</p>
                    </div>
                </div>

                <div>
                    <h4 className="font-bold text-blue-600 mb-2">Executive Summary</h4>
                    <p className="text-sm text-slate-700 italic">{theme.themeSummary}</p>
                </div>

                <div>
                    <h4 className="font-bold text-green-600 mb-2">Win Themes</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                       {theme.winThemes.map((wt, i) => <li key={`wt-${i}`}>{wt}</li>)}
                    </ul>
                </div>

                <div>
                    <h4 className="font-bold text-slate-800 mb-2">Opportunities in this Theme</h4>
                    <ResultsTable results={theme.opportunities} />
                </div>
            </div>
        </CollapsibleSection>
    )
}


export const ThematicPipelineView: React.FC<{ pipeline: ThematicPipeline }> = ({ pipeline }) => {
    const [isExporting, setIsExporting] = useState(false);

    const handleExport = async () => {
        setIsExporting(true);
        try {
            await exportAuditCsv(pipeline);
        } catch (error) {
            alert('Failed to export CSV. Please try again.');
        } finally {
            setIsExporting(false);
        }
    };

    const ExportButton = () => (
        <div className="mb-4">
            <button
                onClick={handleExport}
                disabled={isExporting}
                className="bg-green-600 hover:bg-green-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-lg transition duration-300 flex items-center gap-2"
            >
                {isExporting ? 'Exporting...' : '📥 Export Audit CSV'}
            </button>
        </div>
    );

    if (pipeline.analysisStatus === 'fallback' && pipeline.message) {
        return (
            <div className="text-center p-8 bg-white rounded-lg border border-dashed border-slate-200">
                <h3 className="text-lg font-semibold text-amber-700">No Matches Found</h3>
                <p className="text-slate-600 mt-2">{pipeline.message}</p>
            </div>
        )
    }

    if (pipeline.analysisStatus === 'fallback' && pipeline.ungroupedOpportunities) {
        return (
            <div>
                <ExportButton />
                <div className="mb-4 text-sm text-amber-700 bg-amber-50 p-3 rounded-md border border-amber-200">
                    <p><strong>Note:</strong> The AI could not identify clear strategic themes among the top matches. The results are displayed as a standard list. This can happen when the top opportunities are very diverse.</p>
                </div>
                <ResultsTable results={pipeline.ungroupedOpportunities} />
            </div>
        );
    }

    if (!pipeline.themes || pipeline.themes.length === 0) {
        return (
             <div className="text-center p-8 bg-white rounded-lg border border-dashed border-slate-200">
                <h3 className="text-lg font-semibold text-amber-700">No Matches Found</h3>
                <p className="text-slate-600 mt-2">The AI analysis completed, but no relevant opportunities were found.</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <ExportButton />
            {pipeline.themes.map((theme, index) => (
               <ThemeCard key={index} theme={theme} />
            ))}
        </div>
    );
};
