/**
 * Shared analysis contracts mirrored from @usaspending/analysis.
 * These are intentionally simplified (no Decimal/BigInt) for web consumption.
 */

export interface SpendingByPeriodParams {
  agencyId?: string;
  periodType: 'month' | 'quarter' | 'fiscal_year';
  startDate?: string;
  endDate?: string;
}

export interface SpendingByPeriodResult {
  period: string;
  totalSpending: number;
  awardCount: number;
  averageAwardSize: number;
}

export interface FindMarketOpportunitiesParams {
  minSpend?: number;
  maxVendors?: number;
  minGrowth?: number;
  limit?: number;
  agencyId?: string;
  naicsCodeId?: string;
  pscCodeId?: string;
}

export interface AgencySegmentSnapshot {
  segmentId: string;
  code: string;
  description: string;
  codeType: 'NAICS' | 'PSC';
  totalSpend: number;
  vendorCount: number;
  yoyGrowth: number;
}

export interface MarketSegment {
  id: string;
  agency: string;
  agencyId: string;
  naicsCode?: string;
  pscCode?: string;
  totalSpend: number;
  vendorCount: number;
  avgContractValue: number;
  concentration: {
    hhi: number;
    top3Share: number;
    classification: 'HIGH' | 'MODERATE' | 'LOW';
  };
  opportunity: {
    score: number;
    reason: string;
    factors: {
      highSpend: boolean;
      lowCompetition: boolean;
      growingMarket: boolean;
      accessibleSize: boolean;
    };
  };
  trends: {
    spendGrowth: number;
    vendorGrowth: number;
    priceStability: number;
  };
  competitionData?: {
    fullyCompetedPercent: number;
    avgNumberOfOffers: number;
    competitionScore: number;
    competitionLevel: 'HIGH' | 'MODERATE' | 'LOW';
  };
}

export interface MarketSegmentDetail extends MarketSegment {
  topVendors: Array<{
    vendorId: string;
    name: string;
    marketShare: number;
    contractCount: number;
    avgContractSize: number;
  }>;
  historicalSpend: Array<{
    fiscalYear: number;
    totalSpend: number;
    vendorCount: number;
    avgContractValue: number;
  }>;
  contractSizeDistribution: {
    small: { count: number; totalValue: number };
    medium: { count: number; totalValue: number };
    large: { count: number; totalValue: number };
  };
  entryBarriers: {
    avgIncumbentTenure: number;
    newEntrantSuccess: number;
    typicalCertifications: string[];
    commonVehicles: string[];
  };
}

export interface GrowthSegment {
  segment: string;
  agencyId: string;
  agencyName: string;
  naicsCode: string;
  naicsDescription: string;
  growthMetrics: {
    currentPeriod: number;
    previousPeriod: number;
    growthRate: number;
    cagr?: number;
  };
  trendData: Record<string, number>;
  totalValue: number;
  classification: 'EXPLOSIVE' | 'HIGH_GROWTH' | 'STEADY_GROWTH' | 'DECLINING';
  confidence: number;
  insight: string;
  recommendation: string;
}

export interface ContractVehicleBreakdown {
  contractType: string;
  totalSpending: number;
  awardCount: number;
  percentOfTotal: number;
}

export interface Q4SurgeResult {
  q4Spending: number;
  yearlySpending: number;
  q4Percentage: number;
  hasSurge: boolean;
  quarterlyBreakdown: Array<{
    quarter: number;
    spending: number;
    percentage: number;
  }>;
}

export interface ProcurementVelocityResult {
  averageDaysToStart: number;
  medianDaysToStart: number;
  distribution: {
    under30Days: number;
    under90Days: number;
    under180Days: number;
    over180Days: number;
  };
}

export interface CyclePattern {
  pattern: string;
  type: 'MONTHLY' | 'WEEKLY' | 'DAILY' | 'MULTI_YEAR';
  timeframe: {
    description: string;
    startDay?: number;
    endDay?: number;
    dayOfWeek?: number;
    months?: number[];
  };
  concentration: number;
  totalValue: number;
  awardCount: number;
  confidence: number;
  insight: string;
  strategy: string;
}

export interface VelocityAnalysis {
  segment: string;
  timings: {
    avgGapDays: number;
    medianGapDays: number;
    distribution: {
      fast: number;
      typical: number;
      slow: number;
    };
  };
  bridgeContracts: {
    frequency: number;
    avgBridgeDuration: number;
  };
  byAgency: Array<{
    agencyId: string;
    agencyName: string;
    avgGapDays: number;
    reliability: number;
  }>;
  recommendations: {
    idealCaptureStart: number;
    minLeadTime: number;
    maxLeadTime: number;
  };
}

export interface PriceDistribution {
  segment: string;
  statistics: {
    mean: number;
    median: number;
    stdDev: number;
    percentiles: {
      p5: number;
      p25: number;
      p50: number;
      p75: number;
      p95: number;
    };
  };
  ranges: {
    small: { min: number; max: number; count: number };
    medium: { min: number; max: number; count: number };
    large: { min: number; max: number; count: number };
  };
  byVendor: Array<{
    vendorId: string;
    vendorName: string;
    avgPrice: number;
    positioning: 'PREMIUM' | 'COMPETITIVE' | 'VALUE';
  }>;
  trends: {
    direction: 'INCREASING' | 'STABLE' | 'DECREASING';
    rateOfChange: number;
  };
  byContractType?: Record<
    string,
    { median: number; mean: number; sampleSize: number; priceRange: { min: number; max: number } }
  >;
  byCompetitionLevel?: {
    fullyCompeted: { median: number; mean: number; sampleSize: number };
    limitedCompetition: { median: number; mean: number; sampleSize: number };
  };
}

export interface RequirementPatterns {
  segment: string;
  sampleSize: number;
  certifications: Array<{ name: string; frequency: number; percentage: number }>;
  clearances: Array<{ level: string; frequency: number; percentage: number }>;
  locations: {
    onsite: number;
    remote: number;
    hybrid: number;
    states: Array<{ state: string; frequency: number }>;
  };
  technologies: Array<{ term: string; frequency: number; trending: boolean }>;
  emergingTrends: string[];
}

export interface OpportunityProfileInput {
  vendorId: string;
  agencyId: string;
  naicsCodeId?: string;
  estimatedValue: number;
  isIncumbent: boolean;
  hasRelevantExperience: boolean;
  teamStrength?: 'STRONG' | 'MODERATE' | 'WEAK';
}

export interface WinFactorScore {
  score: number;
  weight: number;
  impact: number;
  reasoning: string;
}

export interface WinPrediction {
  probability: number;
  confidence: number;
  factors: Record<string, WinFactorScore>;
  recommendation: 'PURSUE_AGGRESSIVELY' | 'CONDITIONAL_PURSUIT' | 'MONITOR_ONLY' | 'NO_BID';
  improvements: Array<{
    action: string;
    expectedImpact: number;
    feasibility: 'HIGH' | 'MEDIUM' | 'LOW';
    reasoning: string;
  }>;
  competitiveAnalysis: {
    typicalWinners: string[];
    marketShare: Array<{ vendorName: string; percentage: number; awardCount: number }>;
  };
  insight: string;
  enrichmentUsed?: {
    competition: boolean;
    contractType: boolean;
    offers: boolean;
    setAside: boolean;
    adjustmentApplied: number;
  };
}

export interface VendorCompetitiveProfile {
  vendorId: string;
  vendorName: string;
  marketPresence: {
    primarySegments: string[];
    geographicFocus: string[];
    agencyPreferences: string[];
  };
  performance: {
    totalRevenue: number;
    contractCount: number;
    avgContractSize: number;
    winRate: number;
    recompeteWinRate: number;
    competitionMetrics?: {
      competitiveWins: number;
      competitiveWinRate: number;
      avgCompetitionFaced: number;
      contractTypeExperience: Array<{ type: string; count: number; totalValue: number }>;
    };
  };
  capabilities: {
    naicsCodes: Array<{ code: string; description: string; marketShare: number }>;
    certifications: string[];
    vehicles: string[];
  };
  competitive: {
    topCompetitors: string[];
    headToHeadWins: number;
    headToHeadLosses: number;
    differentiators: string[];
  };
  growth: {
    trajectory: 'EXPANDING' | 'STABLE' | 'DECLINING';
    cagr: number;
    newSegmentsEntered: number;
  };
}

export interface MarketIntelligence {
  segment: string;
  opportunity: {
    score: number;
    classification: string;
    reason: string;
    totalSpend: number;
    vendorCount: number;
    growthRate: number;
  };
  competition: {
    topCompetitors: Array<{ vendorName: string; marketShare: number; position: string }>;
    concentration: { hhi: number; classification: string };
    dynamics: { trend: string; churnRate: number };
  };
  pricing: {
    typical: { median: number; mean: number; p25: number; p75: number };
    priceToWin: { targetPrice: number; confidence: number };
  };
  enrichmentData?: {
    competitionMetrics: {
      fullyCompetedPercent: number;
      avgNumberOfOffers: number;
      competitionScore: number;
      competitionLevel: 'HIGH' | 'MODERATE' | 'LOW';
    };
    contractTypeIntel: {
      distribution: Array<{ type: string; count: number; percent: number; avgValue: number }>;
      recommendedType: string;
      rationale: string;
    };
    setAsideOpportunities: Array<{ type: string; count: number; totalValue: number; avgValue: number }>;
    enrichmentCoverage: {
      competitionPercent: number;
      contractTypePercent: number;
      setAsidePercent: number;
      overall: 'HIGH' | 'MEDIUM' | 'LOW';
    };
  };
  analysis: {
    timestamp: string;
    dataQuality: 'HIGH' | 'MEDIUM' | 'LOW';
    warnings: string[];
  };
}

export interface VendorPosition {
  vendorId: string;
  vendorName: string;
  marketShare: number;
  growthRate: number;
  position: 'LEADER' | 'CHALLENGER' | 'NICHE' | 'NEW_ENTRANT' | string;
  quadrant: {
    x: number;
    y: number;
    label: string;
  };
  metrics: {
    totalValue: number;
    contractCount: number;
    avgContractSize: number;
    winRate: number;
  };
  trajectory: {
    trend: 'RISING' | 'DECLINING' | 'STABLE';
    momentum: number;
    forecast: number;
  };
  competitionProfile?: {
    fullyCompetedWins: number;
    fullyCompetedPercent: number;
    limitedCompetitionWins: number;
    avgOffersCompeted: number;
  };
  contractTypeProfile?: {
    primaryType: string;
    typeDistribution: Record<string, { count: number; value: number }>;
  };
  setAsideUtilization?: {
    usesSetAsides: boolean;
    types: string[];
    setAsidePercent: number;
  };
}

export interface CompetitiveMatrix {
  segment: string;
  period: { start: string; end: string };
  vendors: VendorPosition[];
  segmentation: {
    leaders: VendorPosition[];
    challengers: VendorPosition[];
    niche: VendorPosition[];
    newEntrants: VendorPosition[];
  };
  marketDynamics: {
    churnRate: number;
    entryRate: number;
    consolidation: 'INCREASING' | 'STABLE' | 'FRAGMENTING';
  };
  visualization: {
    bubbleChart: Array<{ vendor: string; x: number; y: number; size: number; color: string }>;
  };
}
