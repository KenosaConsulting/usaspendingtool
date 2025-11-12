import type { Contractor, ThematicPipeline } from './types';
import { processPdf as parsePdf } from './services/pdfParser';
import { extractContractorData } from './services/geminiService';

const CAPTUREGPT_API_BASE = import.meta.env.VITE_CAPTUREGPT_API_URL || 'http://localhost:3001';

const TIMEOUTS = {
  MATCHING: 300000, // 5 minutes - Gemini AI calls can take a long time
  EXPORT: 30000,
};

/**
 * Process a PDF file to extract contractor capabilities using AI
 * This happens entirely in the frontend using PDF.js and Gemini
 */
export async function processPdf(file: File): Promise<Contractor> {
  try {
    // Parse PDF to extract text and images (frontend only)
    const { text, images } = await parsePdf(file);

    // Send to Gemini for extraction (frontend only)
    const contractorData = await extractContractorData(images, text);

    return contractorData;
  } catch (error) {
    if (error instanceof Error) {
      // Re-throw errors from PDF parser or Gemini service
      throw error;
    }
    throw new Error('An unexpected error occurred while processing the PDF.');
  }
}

/**
 * Match contractor against federal forecast opportunities
 * This calls the CaptureGPT backend API
 * Note: No timeout - matching can take 2-3 minutes for AI analysis
 */
export async function matchContractor(contractor: Contractor, selectedAgencies: string[] = []): Promise<ThematicPipeline> {
  try {
    const response = await fetch(`${CAPTUREGPT_API_BASE}/api/match`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contractorData: contractor,
        selectedAgencies,
      }),
    });

    if (!response.ok) {
      if (response.status === 400) {
        throw new Error('Invalid contractor data. Please check all required fields are filled.');
      }
      if (response.status === 503) {
        throw new Error('AI matching service is currently overloaded. Please try again in a moment.');
      }
      const errorText = await response.text();
      throw new Error(`Failed to match opportunities: ${errorText}`);
    }

    const data = await response.json();
    return data as ThematicPipeline;
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('fetch') || error.message.includes('NetworkError')) {
        throw new Error('Cannot connect to forecast service. Ensure CaptureGPT backend is running on port 3001.');
      }
      throw error;
    }
    throw new Error('An unexpected error occurred during matching.');
  }
}

/**
 * Export results as audit CSV file
 * This calls the CaptureGPT backend API
 */
export async function exportAuditCsv(pipeline: ThematicPipeline): Promise<void> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUTS.EXPORT);

    const response = await fetch(`${CAPTUREGPT_API_BASE}/api/export-audit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pipeline }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error('Failed to export CSV. Please try again.');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forecast-matches-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Export timed out. Please try again.');
      }
      throw error;
    }
    throw new Error('An unexpected error occurred during export.');
  }
}

/**
 * Fetch list of agencies with opportunity counts
 * This calls the CaptureGPT backend API
 */
export async function fetchAgencies(): Promise<Array<{label: string; value: number}>> {
  try {
    const response = await fetch(`${CAPTUREGPT_API_BASE}/api/opportunities/analyze`);

    if (!response.ok) {
      throw new Error('Failed to fetch agencies. Please try again.');
    }

    const data = await response.json();
    return data.allAgencies || [];
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('fetch') || error.message.includes('NetworkError')) {
        throw new Error('Cannot connect to forecast service. Ensure CaptureGPT backend is running on port 3001.');
      }
      throw error;
    }
    throw new Error('An unexpected error occurred while fetching agencies.');
  }
}

/**
 * Fetch all forecast opportunities
 * This calls the CaptureGPT backend API
 */
export async function fetchAllForecasts(): Promise<any[]> {
  try {
    const response = await fetch(`${CAPTUREGPT_API_BASE}/api/opportunities/all`);

    if (!response.ok) {
      throw new Error('Failed to fetch forecast opportunities. Please try again.');
    }

    const data = await response.json();
    return data.opportunities || [];
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('fetch') || error.message.includes('NetworkError')) {
        throw new Error('Cannot connect to forecast service. Ensure CaptureGPT backend is running on port 3001.');
      }
      throw error;
    }
    throw new Error('An unexpected error occurred while fetching opportunities.');
  }
}
