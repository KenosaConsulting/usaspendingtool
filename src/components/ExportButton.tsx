/**
 * ExportButton Component
 * Dropdown button for exporting data to CSV or Excel
 */

import React, { useState } from 'react';
import axios from 'axios';
import { Download, ChevronDown } from 'lucide-react';

type ExportFilters = Record<string, string | number | boolean | undefined | null>;

export interface ExportButtonProps {
  endpoint: string;
  filters?: ExportFilters;
  filename?: string;
  formats?: ('csv' | 'excel')[];
}

export const ExportButton: React.FC<ExportButtonProps> = ({
  endpoint,
  filters = {},
  filename,
  formats = ['csv', 'excel'],
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleExport = async (format: 'csv' | 'excel') => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    setIsOpen(false);

    try {
      const params = new URLSearchParams();
      params.set('format', format);
      Object.entries(filters as ExportFilters).forEach(([key, value]) => {
        if (value === null || value === undefined) {
          return;
        }
        params.set(key, String(value));
      });

      // Make API request
      const response = await axios.get(`${endpoint}?${params.toString()}`, {
        responseType: 'blob',
        baseURL: 'http://localhost:3000',
      });

      // Get filename from Content-Disposition header or use provided filename
      let downloadFilename = filename;
      const contentDisposition = response.headers['content-disposition'];
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch && filenameMatch[1]) {
          downloadFilename = filenameMatch[1];
        }
      }

      // If no filename provided, generate one
      if (!downloadFilename) {
        const extension = format === 'csv' ? 'csv' : 'xlsx';
        downloadFilename = `export_${new Date().toISOString().split('T')[0]}.${extension}`;
      }

      // Create blob URL and trigger download
      const blob = new Blob([response.data], {
        type: response.headers['content-type'],
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = downloadFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      // Show success message
      setSuccess(`Successfully exported to ${format.toUpperCase()}`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { message?: string } }; message?: string }).response?.data
          ?.message ||
        (err as { message?: string }).message ||
        'Failed to export data';
      setError(errorMessage);
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  // Single format button
  if (formats.length === 1) {
    return (
      <div className="relative">
        <button
          onClick={() => handleExport(formats[0])}
          disabled={isLoading}
          className="inline-flex items-center px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Download className="w-4 h-4 mr-2" />
          {isLoading ? 'Exporting...' : `Export ${formats[0].toUpperCase()}`}
        </button>
        {error && (
          <div className="absolute top-full mt-2 right-0 bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded shadow-lg whitespace-nowrap z-10">
            {error}
          </div>
        )}
        {success && (
          <div className="absolute top-full mt-2 right-0 bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded shadow-lg whitespace-nowrap z-10">
            {success}
          </div>
        )}
      </div>
    );
  }

  // Dropdown for multiple formats
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isLoading}
        className="inline-flex items-center px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <Download className="w-4 h-4 mr-2" />
        {isLoading ? 'Exporting...' : 'Export'}
        <ChevronDown className="w-4 h-4 ml-2" />
      </button>

      {isOpen && !isLoading && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border z-10">
          {formats.map((format) => (
            <button
              key={format}
              onClick={() => handleExport(format)}
              className="block w-full text-left px-4 py-2 hover:bg-gray-100 first:rounded-t-lg last:rounded-b-lg transition-colors"
            >
              Export as {format.toUpperCase()}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="absolute top-full mt-2 right-0 bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded shadow-lg whitespace-nowrap z-10">
          {error}
        </div>
      )}
      {success && (
        <div className="absolute top-full mt-2 right-0 bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded shadow-lg whitespace-nowrap z-10">
          {success}
        </div>
      )}
    </div>
  );
};
