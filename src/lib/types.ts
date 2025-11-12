export interface ScoreFactors {
  recompeteTimingScore: number;
  marketOpportunityScore: number;
  incumbentVulnerabilityScore: number;
  competitivePositionScore: number;
  relationshipScore: number;
  capabilityMatchScore: number;
}

export interface ScoreWeights {
  recompeteTimingScore: number;
  marketOpportunityScore: number;
  incumbentVulnerabilityScore: number;
  competitivePositionScore: number;
  relationshipScore: number;
  capabilityMatchScore: number;
}

export interface ScoreRationale {
  recompeteTiming?: string;
  marketOpportunity?: string;
  incumbentVulnerability?: string;
  competitivePosition?: string;
  relationship?: string;
  capabilityMatch?: string;
}

export interface CompositeScore {
  score: number;
  factors: ScoreFactors;
  weights: ScoreWeights;
  rationale: ScoreRationale;
}

export interface Opportunity {
  awardId: string;
  title: string;
  value: {
    annual: number;
    total: number;
    currency: string;
  };
  currentEnd: string;
  estimatedRfpDate: string;
  daysUntilEnd: number;
  daysUntilRfp: number;
  incumbent?: {
    id: string;
    name: string;
    vulnerabilityScore: number;
  };
  agency?: {
    id: string;
    name: string;
    subtierName?: string | null;
    subtierCode?: string | null;
  };
  classification?: {
    naicsCode: string;
    naicsDescription: string;
    pscCode: string;
  };
  action: string;
  captureWindow?: {
    start: string;
    optimal: string;
    end: string;
  };
  insights?: string[];
  compositeScore?: CompositeScore;
  priority?: number;
  recommendations?: string[];
  rawAward?: {
    piid?: string;
    fain?: string;
    uri?: string;
    awardId: string;
    awardType: string;
    contractType?: string;
    idvType?: string;
    baseObligatedAmount: number;
    totalObligatedAmount: number;
    baseExercisedOptions?: number;
    currentTotalValue?: number;
    potentialTotalValue?: number;
    periodOfPerformanceStart?: string;
    periodOfPerformanceEnd?: string;
    signedDate?: string;
    lastModifiedDate?: string;
    description?: string;
    extentCompeted?: string;
    numberOfOffers?: number;
    setAsideType?: string;
    qualityScore?: number;
    dataSource: string;
    vendor?: {
      legalBusinessName: string;
      doingBusinessAs?: string;
      uei?: string;
      duns?: string;
      cageCode?: string;
      addressLine1?: string;
      city?: string;
      state?: string;
      zipCode?: string;
      businessTypes: string[];
    };
    agency?: {
      code: string;
      name: string;
      toptierCode?: string;
      toptierName?: string;
      subtierCode?: string;
      subtierName?: string;
    };
    naicsCode?: {
      code: string;
      description: string;
    };
    pscCode?: {
      code: string;
      description: string;
    };
  };
}

export interface Vendor {
  id: string;
  name: string;
  duns: string;
  revenue?: number;
  employees?: number;
  contracts?: VendorContract[];
}

export interface VendorContract {
  id: string;
  title: string;
  value: number;
  startDate: string;
  endDate: string;
  agency: string;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  error?: string;
}

export interface WinTheme {
  theme: string;
  description: string;
  strength: 'high' | 'medium' | 'low';
  evidence: string[];
  confidence: number;
}

export interface TeamingStrategy {
  shouldTeam: boolean;
  teamingRationale: string;
  recommendations: string[];
}

export interface PriceToWin {
  estimated: number;
  lowEnd: number;
  highEnd: number;
  basis: string;
}

export interface PricingStrategy {
  priceToWin: PriceToWin;
  competitiveBand: 'low' | 'mid' | 'high';
  approach: 'low_price' | 'best_value' | 'premium';
  riskLevel: 'low' | 'medium' | 'high';
  rationale: string;
  confidence: number;
}

export interface Discriminator {
  category: 'technical' | 'cost' | 'management' | 'past_performance';
  title: string;
  description: string;
  strength: number;
  evidence: string[];
}

export interface Differentiation {
  discriminators: Discriminator[];
}

export interface Milestone {
  milestone: string;
  date: string;
  activities: string[];
  estimatedHours: number;
}

export interface Timeline {
  milestones: Milestone[];
}

export interface CaptureStrategy {
  awardId: string;
  title: string;
  value: {
    annual: number;
    total: number;
    currency: string;
  };
  winThemes: WinTheme[];
  teamingStrategy: TeamingStrategy;
  pricingStrategy: PricingStrategy;
  differentiation: Differentiation;
  timeline: Timeline;
}
