// types.ts

export interface Contractor {
  companyName: string;
  naicsCodes: string[];
  certifications: string[];
  clearanceLevel: 'None' | 'Public Trust' | 'Secret' | 'Top Secret';
  keywords: string[];
  coreCapabilities: string;
}

// This represents an individual opportunity after matching and potential AI enrichment.
export interface MatchResult {
  opportunity_id: string;
  // The title to display. AI-generated if successful, otherwise original.
  title: string;
  // Original title from the source data for reference.
  original_title: string;
  // AI-generated, concise description.
  ai_description: string | null;
  // Full original description from the source data.
  original_description?: string;
  agency: string;
  // Enriched NAICS string with description.
  naics: string;
  // The original, un-parsed value string from the source data.
  value_display: string;
  value_min: number;
  value_max: number;
  solicitation_date: string;
  match_score: number;
  match_tier: 'A' | 'B' | 'C' | 'D';
  // Detailed AI reasoning from the first matching pass.
  matchReasoning: string;
  strengths: string[];
  weaknesses: string[];
  // Indicates if the title/description were AI-enhanced.
  is_ai_enhanced: boolean;
  // A score indicating how well the AI summary preserved key entities.
  entity_overlap_score: number | null;
}

// Represents a strategic theme identified by the AI.
export interface Theme {
  themeTitle: string;
  themeSummary: string;
  winThemes: string[];
  totalValueMin: number;
  totalValueMax: number;
  opportunityCount: number;
  opportunities: MatchResult[];
  avgMatchScore: number;
}

// The top-level structure for the new thematic pipeline response.
export interface ThematicPipeline {
  analysisStatus: 'success' | 'fallback';
  themes: Theme[];
  // Populated only when analysisStatus is 'fallback'.
  ungroupedOpportunities?: MatchResult[];
  message?: string;
}

// Raw forecast opportunity from backend (all 22,393 opportunities)
export interface ForecastOpportunity {
  'Opportunity ID': string;
  'Requirement Title': string;
  'Requirement Description'?: string;
  'Agency': string;
  'NAICS Code'?: string;
  'Value Min (Millions)'?: number;
  'Value Max (Millions)'?: number;
  'Solicitation Date'?: string;
  'Award Date'?: string;
  'Set Aside'?: string;
  'Procurement Method'?: string;
  'generatedTitle'?: string;
}

// Agency filter option
export interface AgencyOption {
  label: string;
  value: number;
}
