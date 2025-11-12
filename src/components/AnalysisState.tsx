import React from 'react';
import { RefreshCw, AlertCircle } from 'lucide-react';

interface AnalysisLoadingProps {
  label?: string;
  subtle?: boolean;
}

export const AnalysisLoading: React.FC<AnalysisLoadingProps> = ({ label, subtle = false }) => (
  <div
    className={`flex items-center gap-3 rounded-2xl border border-white/10 px-4 py-3 text-sm ${
      subtle ? 'bg-white/0' : 'bg-white/5'
    }`}
  >
    <RefreshCw className="h-4 w-4 animate-spin text-blue-300" />
    <span className="text-slate-200">{label ?? 'Running analyzer...'}</span>
  </div>
);

interface AnalysisErrorProps {
  message?: string;
  onRetry?: () => void;
}

export const AnalysisError: React.FC<AnalysisErrorProps> = ({ message, onRetry }) => (
  <div className="flex items-center gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
    <AlertCircle className="h-4 w-4" />
    <div className="flex-1">
      <p>{message ?? 'Unable to load analysis results right now.'}</p>
    </div>
    {onRetry && (
      <button
        onClick={onRetry}
        className="rounded-full border border-red-400/60 px-3 py-1 text-xs uppercase tracking-wide text-red-100 hover:border-red-200"
      >
        Retry
      </button>
    )}
  </div>
);
