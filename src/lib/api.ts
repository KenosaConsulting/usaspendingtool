import axios from 'axios';
import type { Opportunity, Vendor, CaptureStrategy } from './types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

export interface OpportunityFilters {
  horizonMonths?: number;
  minValue?: number;
  agency?: string;
  limit?: number;
  scored?: boolean;
}

export const opportunitiesApi = {
  getAll: async (params?: OpportunityFilters): Promise<Opportunity[]> => {
    const response = await api.get('/opportunities', { params });
    return response.data.data;
  },

  getById: async (id: string, scored?: boolean): Promise<Opportunity> => {
    const response = await api.get(`/opportunities/${id}`, {
      params: scored ? { scored: true } : undefined
    });
    return response.data.data;
  }
};

export const vendorsApi = {
  getProfile: async (id: string): Promise<Vendor> => {
    const response = await api.get(`/vendors/${id}`);
    return response.data;
  },

  search: async (query: string, limit?: number): Promise<Vendor[]> => {
    const response = await api.get('/vendors/search', {
      params: { q: query, limit }
    });
    return response.data;
  }
};

export const captureApi = {
  getStrategy: async (awardId: string): Promise<CaptureStrategy> => {
    const response = await api.get(`/capture/strategy/${awardId}`);
    return response.data.data;
  }
};

export interface SpendingTrendDataPoint {
  fiscalYear: number;
  fiscalQuarter?: number;
  fiscalMonth?: number;
  periodStart: string;
  periodEnd: string;
  totalObligatedAmount: number;
  awardCount: number;
  avgAwardValue: number;
  growthRate?: number;
  yoyGrowthRate?: number;
  movingAvg3?: number;
}

export interface SpendingTrendResponse {
  data: SpendingTrendDataPoint[];
  metadata: {
    granularity: 'annual' | 'quarterly' | 'monthly';
    dateRange: { start: string; end: string };
    filters: Record<string, unknown>;
    totalRecords: number;
  };
}

export interface AnalyticsFilters {
  granularity?: 'annual' | 'quarterly' | 'monthly';
  startYear?: number;
  endYear?: number;
  agencyId?: string;
  vendorId?: string;
  naicsCodeId?: string;
  pscCodeId?: string;
}

export const analyticsApi = {
  getSpendingTrends: async (params?: AnalyticsFilters): Promise<SpendingTrendResponse> => {
    const response = await api.get('/analytics/spending-trends', { params });
    return response.data;
  }
};

export interface AgencySearchResult {
  id: string;
  code: string | null;
  name: string;
  toptierName: string | null;
}

export const directoryApi = {
  searchAgencies: async (query: string, limit = 10): Promise<AgencySearchResult[]> => {
    const response = await api.get('/agencies/search', {
      params: { q: query, limit }
    });
    return response.data.data ?? [];
  },
  getAgency: async (id: string): Promise<AgencySearchResult> => {
    const response = await api.get('/agencies/lookup', { params: { id } });
    return response.data.data;
  }
};

export default api;
