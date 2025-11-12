export const buildUsaSpendingUrl = (awardId?: string | null): string | null => {
  if (!awardId) return null;
  return `https://www.usaspending.gov/award/${awardId}`;
};
