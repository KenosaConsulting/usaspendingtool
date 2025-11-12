const EXTENT_COMPETED_LABELS: Record<string, string> = {
  A: 'Full & Open Competition',
  B: 'Full & Open (after exclusion)',
  C: 'Not Available for Competition',
  D: 'Full & Open (after exclusion)',
  E: 'Not Competed',
  F: 'Follow-On to Competed Action',
  G: 'Not Competed (Other)',
  CD: 'Competed under SAP',
  Z: 'Fair Opportunity / FAR 16.505',
};

const CONTRACT_TYPE_LABELS: Record<string, string> = {
  A: 'Fixed Price Redetermination',
  B: 'Fixed Price Level of Effort',
  C: 'Fixed Price Incentive (firm target)',
  D: 'Fixed Price Award Fee',
  E: 'Fixed Price Incentive (successive targets)',
  F: 'Fixed Price w/ Economic Price Adjustment',
  G: 'Fixed Price (Other)',
  H: 'Fixed Price Prospective Redetermination',
  J: 'Firm Fixed Price',
  K: 'Cost Plus Fixed Fee',
  L: 'Cost Plus Incentive Fee',
  M: 'Cost Plus Award Fee',
  N: 'Cost – No Fee',
  O: 'Cost Contract (Other)',
  R: 'Cost Sharing',
  S: 'Combination (Multiple Types)',
  T: 'Time & Materials',
  U: 'Labor Hours',
  V: 'Firm Fixed Price Level of Effort',
  Y: 'Time & Materials (Other)',
  Z: 'Other Contract Type',
};

const normalize = (value?: string | null): string | null => {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.toUpperCase();
};

export const describeExtentCompeted = (value?: string | null): string => {
  if (!value) return 'Competition TBD';
  const key = normalize(value);
  if (key && EXTENT_COMPETED_LABELS[key]) {
    return EXTENT_COMPETED_LABELS[key];
  }
  return value;
};

export const describeContractType = (value?: string | null): string => {
  if (!value) return '—';
  const key = normalize(value);
  if (key && CONTRACT_TYPE_LABELS[key]) {
    return CONTRACT_TYPE_LABELS[key];
  }
  return value;
};
