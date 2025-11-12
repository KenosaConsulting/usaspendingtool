import api from '../../lib/api';
import type { RecompeteFilters, RecompeteResponse, RecompeteDetailResponse } from './types';

const sanitizeParams = (filters: RecompeteFilters): Record<string, string | number> => {
  const params: Record<string, string | number> = {};

  if (filters.horizonDays !== undefined) {
    params.horizonDays = filters.horizonDays === null ? 'all' : filters.horizonDays;
  }

  if (filters.minValue !== undefined) params.minValue = filters.minValue;
  if (filters.agencyId) params.agencyId = filters.agencyId;
  if (filters.naicsCodeId) params.naicsCodeId = filters.naicsCodeId;
  if (filters.pscCodeId) params.pscCodeId = filters.pscCodeId;
  if (filters.search && filters.search.trim().length > 0) params.search = filters.search.trim();
  if (filters.setAside) params.setAside = filters.setAside;
  if (filters.extentCompeted) params.extentCompeted = filters.extentCompeted;
  if (filters.limit) params.limit = filters.limit;
  if (filters.offset) params.offset = filters.offset;
  params.sortBy = filters.sortBy;
  params.sortOrder = filters.sortOrder;

  return params;
};

export const fetchRecompetes = async (filters: RecompeteFilters) => {
  const response = await api.get<RecompeteResponse>('/recompetes', {
    params: sanitizeParams(filters),
  });
  return response.data;
};

export const fetchRecompeteDetail = async (awardId: string) => {
  const response = await api.get<RecompeteDetailResponse>(`/recompetes/${awardId}`);
  return response.data;
};
