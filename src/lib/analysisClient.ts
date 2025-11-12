import api from './api';
import type {
  SpendingByPeriodParams,
  SpendingByPeriodResult,
  FindMarketOpportunitiesParams,
  MarketSegment,
  MarketSegmentDetail,
  GrowthSegment,
  ContractVehicleBreakdown,
  Q4SurgeResult,
  ProcurementVelocityResult,
  CyclePattern,
  VelocityAnalysis,
  PriceDistribution,
  RequirementPatterns,
  OpportunityProfileInput,
  WinPrediction,
  VendorCompetitiveProfile,
  MarketIntelligence,
  CompetitiveMatrix,
  AgencySegmentSnapshot,
} from './analysisTypes';

type AnalysisResponse<T> = { data: T };

async function postAnalysis<T>(url: string, payload: unknown): Promise<T> {
  const response = await api.post<AnalysisResponse<T>>(url, payload);
  return response.data.data;
}

export interface SpendingMomentumParams {
  minGrowthRate: number;
  timeframe: 'YoY' | 'QoQ';
  agencyId?: string;
  naicsCodeId?: string;
  topN?: number;
}

export interface ContractCycleParams {
  agencyId: string;
  naicsCodeId?: string;
  fiscalYears?: number[];
}

export interface CompetitivePositionParams {
  segment: string;
  startDate: string;
  endDate: string;
}

export interface ContractVehicleParams {
  agencyId?: string;
  startDate?: string;
  endDate?: string;
}

export interface Q4SurgeParams {
  agencyId?: string;
  fiscalYear?: number;
}

export interface ProcurementVelocityParams {
  agencyId?: string;
  lookbackMonths?: number;
  startDate?: string;
  endDate?: string;
}

export const analysisClient = {
  fetchSpendingByPeriod: (params: SpendingByPeriodParams) =>
    postAnalysis<SpendingByPeriodResult[]>('/analysis/agency-spending', params),

  findMarketOpportunities: (params?: FindMarketOpportunitiesParams) =>
    postAnalysis<MarketSegment[]>('/analysis/market-opportunity', params ?? {}),

  fetchAgencySegments: (agencyId: string, limit = 5) =>
    postAnalysis<AgencySegmentSnapshot[]>('/analysis/agency-segments', { agencyId, limit }),

  getAgencyContractVehicles: (params?: ContractVehicleParams) =>
    postAnalysis<ContractVehicleBreakdown[]>('/analysis/agency-contract-vehicles', params ?? {}),

  detectAgencyQ4Surge: (params?: Q4SurgeParams) =>
    postAnalysis<Q4SurgeResult>('/analysis/agency-q4-surge', params ?? {}),

  getAgencyProcurementVelocity: (params?: ProcurementVelocityParams) =>
    postAnalysis<ProcurementVelocityResult>(
      '/analysis/agency-procurement-velocity',
      params ?? {}
    ),

  getMarketSegmentDetail: async (agencyId: string, naicsCode: string) => {
    const response = await api.get<{ data: MarketSegmentDetail }>(
      `/markets/${agencyId}/${naicsCode}`
    );
    return response.data.data;
  },

  getSpendingMomentum: (params: SpendingMomentumParams) =>
    postAnalysis<GrowthSegment[]>('/analysis/spending-momentum', params),

  getContractCycles: (params: ContractCycleParams) =>
    postAnalysis<CyclePattern[]>('/analysis/contract-cycle', params),

  getCompetitiveMatrix: (params: CompetitivePositionParams) =>
    postAnalysis<CompetitiveMatrix>('/analysis/competitive-position', params),

  analyzeContractVelocity: (segment: string) =>
    postAnalysis<VelocityAnalysis>('/analysis/contract-velocity', { segment }),

  analyzePriceDistribution: (segment: string) =>
    postAnalysis<PriceDistribution>('/analysis/price-distribution', { segment }),

  analyzeRequirements: (segment: string) =>
    postAnalysis<RequirementPatterns>('/analysis/description-mining', { segment }),

  getMarketIntelligence: (segment: string) =>
    postAnalysis<MarketIntelligence>('/analysis/competitive-intelligence', { segment }),

  getVendorProfile: (vendorId: string) =>
    postAnalysis<VendorCompetitiveProfile>('/analysis/vendor-market', { vendorId }),

  getWinPrediction: (input: OpportunityProfileInput) =>
    postAnalysis<WinPrediction>('/analysis/win-rate', {
      vendorId: input.vendorId,
      agencyId: input.agencyId,
      naicsCodeId: input.naicsCodeId,
      estimatedValue: input.estimatedValue,
      isIncumbent: input.isIncumbent,
      hasRelevantExperience: input.hasRelevantExperience,
      teamStrength: input.teamStrength,
    }),
};

export interface FilterConfig {
  minSpend: number;
  minGrowthRate: number;
  naicsOverride: string;
  pscOverride: string;
}

export type AnalysisClient = typeof analysisClient;
