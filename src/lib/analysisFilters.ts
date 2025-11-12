export type SegmentType = 'agency' | 'naics' | 'psc';

export interface GlobalAnalysisFilters {
  agencyId?: string;
  agencyName?: string;
  naicsCodeId?: string;
  naicsCode?: string;
  pscCodeId?: string;
  pscCode?: string;
  vendorId?: string;
  startDate?: string;
  endDate?: string;
  fiscalYear?: number;
  minSpend?: number;
  setAside?: string;
  extentCompeted?: string;
}

export const DEFAULT_GLOBAL_FILTERS: GlobalAnalysisFilters = {
  startDate: undefined,
  endDate: undefined,
  minSpend: undefined,
};

export type TypedSegment = `${SegmentType}:${string}`;
export type PairedSegment = `${string}:${string}`;

export function buildTypedSegment(type: SegmentType, id?: string): TypedSegment | null {
  if (!id) return null;
  return `${type}:${id}`;
}

export function buildPairedSegment(
  agencyId?: string,
  classificationId?: string
): PairedSegment | null {
  if (!agencyId || !classificationId) return null;
  return `${agencyId}:${classificationId}`;
}

export function resolveDateRange(
  filters: GlobalAnalysisFilters,
  fallbackDays = 365
): { start: string; end: string } {
  if (filters.startDate && filters.endDate) {
    return { start: filters.startDate, end: filters.endDate };
  }

  const end = filters.endDate ? new Date(filters.endDate) : new Date();
  const start = filters.startDate ? new Date(filters.startDate) : new Date(end);
  if (!filters.startDate) {
    start.setDate(end.getDate() - fallbackDays);
  }

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

export function isDefaultFilters(filters: GlobalAnalysisFilters): boolean {
  return (
    !filters.agencyId &&
    !filters.naicsCodeId &&
    !filters.pscCodeId &&
    !filters.vendorId &&
    !filters.startDate &&
    !filters.endDate &&
    !filters.minSpend &&
    !filters.setAside &&
    !filters.extentCompeted
  );
}
