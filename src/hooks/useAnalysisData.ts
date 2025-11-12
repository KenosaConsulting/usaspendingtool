import { useQuery, type UseQueryOptions } from '@tanstack/react-query';
import { analysisClient } from '../lib/analysisClient';
import { trackAnalyzerEvent } from '../lib/telemetry';
import type {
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
  CompetitiveMatrix,
  MarketIntelligence,
  VendorCompetitiveProfile,
  OpportunityProfileInput,
  WinPrediction,
  SpendingByPeriodParams,
  SpendingByPeriodResult,
  AgencySegmentSnapshot,
} from '../lib/analysisTypes';
import type {
  SpendingMomentumParams,
  ContractCycleParams,
  CompetitivePositionParams,
  ContractVehicleParams,
  Q4SurgeParams,
  ProcurementVelocityParams,
} from '../lib/analysisClient';

type QueryKey = [string, unknown?];

type AnalysisQueryOptions<TData> = Omit<
  UseQueryOptions<TData, Error, TData, QueryKey>,
  'queryKey' | 'queryFn'
> & {
  cacheKeySuffix?: unknown;
  telemetryName?: string;
};

const ANALYSIS_KEYS = {
  marketOpportunities: 'analysis.marketOpportunities',
  marketDetail: 'analysis.marketDetail',
  spendingMomentum: 'analysis.spendingMomentum',
  agencyContractVehicles: 'analysis.agencyContractVehicles',
  agencyQ4Surge: 'analysis.agencyQ4Surge',
  agencyProcurementVelocity: 'analysis.agencyProcurementVelocity',
  contractCycles: 'analysis.contractCycles',
  velocity: 'analysis.velocity',
  pricing: 'analysis.pricing',
  requirements: 'analysis.requirements',
  competitiveMatrix: 'analysis.competitiveMatrix',
  marketIntelligence: 'analysis.marketIntelligence',
  vendorProfile: 'analysis.vendorProfile',
  winPrediction: 'analysis.winPrediction',
  spendingByPeriod: 'analysis.spendingByPeriod',
  agencySegments: 'analysis.agencySegments',
} as const;

const resolveNow = () =>
  typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();

const instrumentQuery = async <T>(analyzer: string, fn: () => Promise<T>) => {
  const start = resolveNow();
  try {
    const result = await fn();
    trackAnalyzerEvent(analyzer, 'success', { durationMs: resolveNow() - start });
    return result;
  } catch (error) {
    trackAnalyzerEvent(analyzer, 'error', {
      durationMs: resolveNow() - start,
      message: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
};

const extractOptions = <TData,>(options?: AnalysisQueryOptions<TData>) => {
  const { cacheKeySuffix, telemetryName, enabled, ...rest } = options ?? {};
  return {
    cacheKeySuffix,
    telemetryName,
    enabled: enabled ?? false,
    rest,
  };
};

export const useMarketOpportunities = (
  params?: FindMarketOpportunitiesParams,
  options?: AnalysisQueryOptions<MarketSegment[]>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);

  return useQuery<MarketSegment[], Error>({
    queryKey: [ANALYSIS_KEYS.marketOpportunities, params, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'market-opportunity', () =>
        analysisClient.findMarketOpportunities(params)
      ),
    enabled,
    ...rest,
  });
};

export const useAgencySegments = (
  agencyId?: string,
  limit = 5,
  options?: AnalysisQueryOptions<AgencySegmentSnapshot[]>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);
  const finalEnabled = enabled && Boolean(agencyId);

  return useQuery<AgencySegmentSnapshot[], Error>({
    queryKey: [ANALYSIS_KEYS.agencySegments, { agencyId, limit }, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'agency-segments', () =>
        analysisClient.fetchAgencySegments(agencyId!, limit)
      ),
    enabled: finalEnabled,
    ...rest,
  });
};

export const useMarketSegmentDetail = (
  agencyId?: string,
  naicsCode?: string,
  options?: AnalysisQueryOptions<MarketSegmentDetail>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);
  const finalEnabled = enabled && Boolean(agencyId && naicsCode);

  return useQuery<MarketSegmentDetail, Error>({
    queryKey: [ANALYSIS_KEYS.marketDetail, { agencyId, naicsCode }, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'market-segment-detail', () =>
        analysisClient.getMarketSegmentDetail(agencyId!, naicsCode!)
      ),
    enabled: finalEnabled,
    ...rest,
  });
};

export const useSpendingMomentum = (
  params: SpendingMomentumParams,
  options?: AnalysisQueryOptions<GrowthSegment[]>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);

  return useQuery<GrowthSegment[], Error>({
    queryKey: [ANALYSIS_KEYS.spendingMomentum, params, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'spending-momentum', () =>
        analysisClient.getSpendingMomentum(params)
      ),
    enabled,
    ...rest,
  });
};

export const useAgencyContractVehicles = (
  params?: ContractVehicleParams,
  options?: AnalysisQueryOptions<ContractVehicleBreakdown[]>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);

  return useQuery<ContractVehicleBreakdown[], Error>({
    queryKey: [ANALYSIS_KEYS.agencyContractVehicles, params, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'agency-contract-vehicles', () =>
        analysisClient.getAgencyContractVehicles(params)
      ),
    enabled,
    ...rest,
  });
};

export const useAgencyQ4Surge = (
  params?: Q4SurgeParams,
  options?: AnalysisQueryOptions<Q4SurgeResult>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);

  return useQuery<Q4SurgeResult, Error>({
    queryKey: [ANALYSIS_KEYS.agencyQ4Surge, params, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'agency-q4-surge', () =>
        analysisClient.detectAgencyQ4Surge(params)
      ),
    enabled,
    ...rest,
  });
};

export const useAgencyProcurementVelocity = (
  params?: ProcurementVelocityParams,
  options?: AnalysisQueryOptions<ProcurementVelocityResult>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);

  return useQuery<ProcurementVelocityResult, Error>({
    queryKey: [ANALYSIS_KEYS.agencyProcurementVelocity, params, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'agency-procurement-velocity', () =>
        analysisClient.getAgencyProcurementVelocity(params)
      ),
    enabled,
    ...rest,
  });
};

export const useContractCycles = (
  params?: ContractCycleParams,
  options?: AnalysisQueryOptions<CyclePattern[]>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);
  const finalEnabled = enabled && Boolean(params);

  return useQuery<CyclePattern[], Error>({
    queryKey: [ANALYSIS_KEYS.contractCycles, params, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'contract-cycle', () =>
        analysisClient.getContractCycles(params!)
      ),
    enabled: finalEnabled,
    ...rest,
  });
};

export const useContractVelocity = (
  segment?: string,
  options?: AnalysisQueryOptions<VelocityAnalysis>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);
  const finalEnabled = enabled && Boolean(segment);

  return useQuery<VelocityAnalysis, Error>({
    queryKey: [ANALYSIS_KEYS.velocity, segment, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'contract-velocity', () =>
        analysisClient.analyzeContractVelocity(segment!)
      ),
    enabled: finalEnabled,
    ...rest,
  });
};

export const usePriceDistribution = (
  segment?: string,
  options?: AnalysisQueryOptions<PriceDistribution>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);
  const finalEnabled = enabled && Boolean(segment);

  return useQuery<PriceDistribution, Error>({
    queryKey: [ANALYSIS_KEYS.pricing, segment, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'price-distribution', () =>
        analysisClient.analyzePriceDistribution(segment!)
      ),
    enabled: finalEnabled,
    ...rest,
  });
};

export const useRequirementPatterns = (
  segment?: string,
  options?: AnalysisQueryOptions<RequirementPatterns>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);
  const finalEnabled = enabled && Boolean(segment);

  return useQuery<RequirementPatterns, Error>({
    queryKey: [ANALYSIS_KEYS.requirements, segment, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'description-mining', () =>
        analysisClient.analyzeRequirements(segment!)
      ),
    enabled: finalEnabled,
    ...rest,
  });
};

export const useCompetitiveMatrix = (
  params: CompetitivePositionParams,
  options?: AnalysisQueryOptions<CompetitiveMatrix>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);

  return useQuery<CompetitiveMatrix, Error>({
    queryKey: [ANALYSIS_KEYS.competitiveMatrix, params, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'competitive-position', () =>
        analysisClient.getCompetitiveMatrix(params)
      ),
    enabled,
    ...rest,
  });
};

export const useMarketIntelligence = (
  segment?: string,
  options?: AnalysisQueryOptions<MarketIntelligence>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);
  const finalEnabled = enabled && Boolean(segment);

  return useQuery<MarketIntelligence, Error>({
    queryKey: [ANALYSIS_KEYS.marketIntelligence, segment, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'competitive-intelligence', () =>
        analysisClient.getMarketIntelligence(segment!)
      ),
    enabled: finalEnabled,
    ...rest,
  });
};

export const useVendorProfile = (
  vendorId?: string,
  options?: AnalysisQueryOptions<VendorCompetitiveProfile>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);
  const finalEnabled = enabled && Boolean(vendorId);

  return useQuery<VendorCompetitiveProfile, Error>({
    queryKey: [ANALYSIS_KEYS.vendorProfile, vendorId, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'vendor-market', () =>
        analysisClient.getVendorProfile(vendorId!)
      ),
    enabled: finalEnabled,
    ...rest,
  });
};

export const useWinPrediction = (
  input?: OpportunityProfileInput,
  options?: AnalysisQueryOptions<WinPrediction>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);
  const finalEnabled = enabled && Boolean(input);

  return useQuery<WinPrediction, Error>({
    queryKey: [ANALYSIS_KEYS.winPrediction, input, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'win-rate', () => analysisClient.getWinPrediction(input!)),
    enabled: finalEnabled,
    ...rest,
  });
};

export const useSpendingByPeriod = (
  params: SpendingByPeriodParams,
  options?: AnalysisQueryOptions<SpendingByPeriodResult[]>,
) => {
  const { cacheKeySuffix, telemetryName, enabled, rest } = extractOptions(options);

  return useQuery<SpendingByPeriodResult[], Error>({
    queryKey: [ANALYSIS_KEYS.spendingByPeriod, params, cacheKeySuffix],
    queryFn: () =>
      instrumentQuery(telemetryName ?? 'agency-spending', () =>
        analysisClient.fetchSpendingByPeriod(params)
      ),
    enabled,
    ...rest,
  });
};
