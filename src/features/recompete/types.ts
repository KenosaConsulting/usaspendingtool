export interface RecompeteFilters {
  horizonDays?: number | null;
  minValue: number;
  agencyId?: string;
  naicsCodeId?: string;
  pscCodeId?: string;
  search?: string;
  setAside?: string;
  extentCompeted?: string;
  limit: number;
  offset: number;
  sortBy: 'endDate' | 'value';
  sortOrder: 'asc' | 'desc';
}

export interface RecompeteOpportunity {
  awardId: string;
  piid: string | null;
  title: string;
  description: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  daysUntilEnd: number;
  contractDuration: number;
  baseObligated: number;
  totalObligated: number;
  potentialValue: number | null;
  unexercisedValue: number | null;
  unexercisedPercent: number | null;
  agency: {
    id: string;
    code: string;
    name: string;
    toptierName: string | null;
    subtierName?: string | null;
    subtierCode?: string | null;
  } | null;
  incumbent: {
    id: string;
    name: string;
    uei: string | null;
    totalAwards: number;
    similarAwards: number;
  } | null;
  naicsCode: string | null;
  naicsDescription: string | null;
  pscCode: string | null;
  pscDescription: string | null;
  extentCompeted: string | null;
  numberOfOffers: number | null;
  setAsideType: string | null;
  contractType: string | null;
  modificationCount: number;
  totalModificationValue: number;
  latestModificationDate: string | null;
}

export interface RecompeteResponse {
  data: RecompeteOpportunity[];
  meta: {
    total: number;
    pageSize: number;
    offset: number;
    returned: number;
    hasMore: boolean;
    filters: Partial<RecompeteFilters>;
  };
}

export interface RecompeteDetailResponse {
  data: RecompeteOpportunity;
}
