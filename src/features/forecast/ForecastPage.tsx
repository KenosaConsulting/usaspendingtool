import React from 'react';
import { FileUpload } from './components/FileUpload';
import { EditableDataForm } from './components/ExtractedDataForm';
import { ThematicPipelineView } from './components/ThematicPipelineView';
import { CollapsibleSection } from './components/CollapsibleSection';
import { AgencyFilter } from './components/AgencyFilter';
import { ForecastsTable } from './components/ForecastsTable';
import { processPdf, matchContractor, fetchAllForecasts } from './api';
import type { Contractor, ThematicPipeline, ForecastOpportunity } from './types';

type Step = 'upload' | 'review' | 'matching' | 'results';

export const ForecastPage: React.FC = () => {
  const [step, setStep] = React.useState<Step>('upload');
  const [file, setFile] = React.useState<File | null>(null);
  const [contractorData, setContractorData] = React.useState<Contractor | null>(null);
  const [pipeline, setPipeline] = React.useState<ThematicPipeline | null>(null);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [selectedAgencies, setSelectedAgencies] = React.useState<string[]>([]);
  const [browseFilterAgencies, setBrowseFilterAgencies] = React.useState<string[]>([]);
  const [allForecasts, setAllForecasts] = React.useState<ForecastOpportunity[]>([]);
  const [isForecastsLoading, setIsForecastsLoading] = React.useState(true);

  // Load all forecasts on mount
  React.useEffect(() => {
    const loadForecasts = async () => {
      try {
        setIsForecastsLoading(true);
        const forecasts = await fetchAllForecasts();
        setAllForecasts(forecasts);
      } catch (err) {
        console.error('Failed to load forecasts:', err);
      } finally {
        setIsForecastsLoading(false);
      }
    };
    loadForecasts();
  }, []);

  const handleFileChange = (selectedFile: File | null) => {
    setFile(selectedFile);
    setError(null);
  };

  const handleProcessPdf = async () => {
    if (!file) return;

    setIsProcessing(true);
    setError(null);

    try {
      const extractedData = await processPdf(file);
      setContractorData(extractedData);
      setStep('review');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process PDF');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleContractorDataChange = (data: Contractor) => {
    setContractorData(data);
  };

  const handleRunMatch = async () => {
    if (!contractorData) return;

    setIsProcessing(true);
    setError(null);
    setStep('matching');

    try {
      const results = await matchContractor(contractorData, selectedAgencies);
      setPipeline(results);
      setStep('results');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to match opportunities');
      setStep('review');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setStep('upload');
    setFile(null);
    setContractorData(null);
    setPipeline(null);
    setError(null);
    setSelectedAgencies([]);
  };

  return (
    <div className="min-h-screen">
      <div className="w-full space-y-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-800">Forecast Matcher</h1>
          <p className="mt-2 text-slate-600">
            Match your contractor capabilities against 21,000+ federal procurement forecasts using AI-powered analysis.
          </p>

          {step !== 'upload' && (
            <button
              onClick={handleReset}
              className="mt-4 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Start New Match
            </button>
          )}
        </section>

        {error && (
          <section className="rounded-3xl border border-red-200 bg-red-50 p-6">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <h3 className="font-semibold text-red-800">Error</h3>
                <p className="mt-1 text-sm text-red-700">{error}</p>
              </div>
            </div>
          </section>
        )}

        {step === 'upload' && (
          <CollapsibleSection title="Upload Capability Statement" defaultOpen>
            <FileUpload
              onFileChange={handleFileChange}
              onProcess={handleProcessPdf}
              isProcessing={isProcessing}
              disabled={isProcessing}
            />
          </CollapsibleSection>
        )}

        {step === 'review' && contractorData && (
          <>
            <CollapsibleSection title="Contractor Information" defaultOpen>
              <EditableDataForm
                contractorData={contractorData}
                onDataChange={handleContractorDataChange}
                onRunMatch={handleRunMatch}
                isMatching={isProcessing}
                selectionCount={0}
              />
            </CollapsibleSection>

            <CollapsibleSection title="Filter by Agency" defaultOpen={false}>
              <AgencyFilter
                selectedAgencies={selectedAgencies}
                onChange={setSelectedAgencies}
              />
            </CollapsibleSection>
          </>
        )}

        {step === 'matching' && (
          <section className="rounded-3xl border border-slate-200 bg-white p-12">
            <div className="text-center">
              <div className="inline-flex h-12 w-12 animate-spin items-center justify-center rounded-full border-4 border-blue-200 border-t-blue-600"></div>
              <h3 className="mt-4 text-lg font-semibold text-slate-800">Analyzing Opportunities</h3>
              <p className="mt-2 text-slate-600">
                AI is matching your capabilities to federal forecasts and grouping them into strategic themes...
              </p>
            </div>
          </section>
        )}

        {step === 'results' && pipeline && (
          <CollapsibleSection title="Forecast Matches" defaultOpen>
            <ThematicPipelineView pipeline={pipeline} />
          </CollapsibleSection>
        )}

        <CollapsibleSection title="Browse All Forecasts" defaultOpen={false}>
          {isForecastsLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <div className="inline-flex h-8 w-8 animate-spin items-center justify-center rounded-full border-4 border-blue-200 border-t-blue-600"></div>
              <p className="mt-4 text-slate-600">Loading forecasts...</p>
            </div>
          ) : (
            <div className="space-y-4">
              <AgencyFilter
                selectedAgencies={browseFilterAgencies}
                onChange={setBrowseFilterAgencies}
              />
              <ForecastsTable
                opportunities={allForecasts}
                agencyFilter={browseFilterAgencies}
              />
            </div>
          )}
        </CollapsibleSection>
      </div>
    </div>
  );
};
