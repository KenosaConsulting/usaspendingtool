import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import api from '../lib/api';

interface ReportExportProps {
  awardId: string;
  defaultType?: 'opportunity' | 'capture' | 'combined';
}

type ReportType = 'opportunity_assessment' | 'capture_plan' | 'combined';
type ExportFormat = 'html' | 'json';

export function ReportExport({ awardId, defaultType = 'opportunity' }: ReportExportProps) {
  const [reportType, setReportType] = useState<ReportType>(
    defaultType === 'opportunity' ? 'opportunity_assessment' :
    defaultType === 'capture' ? 'capture_plan' : 'combined'
  );
  const [format, setFormat] = useState<ExportFormat>('html');

  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/reports/generate', {
        type: reportType,
        awardId,
        format,
      });

      return response.data.data;
    },
    onSuccess: (data) => {
      // Trigger download
      if (data.downloadUrl) {
        const link = document.createElement('a');
        link.href = data.downloadUrl;
        link.download = `report_${data.metadata.id}.${format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    },
  });

  const handleGenerate = () => {
    generateMutation.mutate();
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Intelligence Report</h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Report Type
          </label>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value as ReportType)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={generateMutation.isPending}
          >
            <option value="opportunity_assessment">Opportunity Assessment</option>
            <option value="capture_plan">Capture Plan</option>
            <option value="combined">Combined Intelligence Report</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Format
          </label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as ExportFormat)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={generateMutation.isPending}
          >
            <option value="html">HTML (Professional Report)</option>
            <option value="json">JSON (Data Export)</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={handleGenerate}
            disabled={generateMutation.isPending}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {generateMutation.isPending ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating...
              </span>
            ) : (
              'Generate Report'
            )}
          </button>
        </div>
      </div>

      {generateMutation.isError && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-800">
            Failed to generate report. Please try again.
          </p>
        </div>
      )}

      {generateMutation.isSuccess && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm text-green-800">
            Report generated successfully! Download should start automatically.
          </p>
        </div>
      )}

      <div className="mt-4 text-xs text-gray-500">
        <p className="mb-1"><strong>Opportunity Assessment:</strong> Scoring, market analysis, and competitive positioning</p>
        <p className="mb-1"><strong>Capture Plan:</strong> Win themes, pricing strategy, and teaming recommendations</p>
        <p><strong>Combined:</strong> Complete intelligence report with all analysis sections</p>
      </div>
    </div>
  );
}
