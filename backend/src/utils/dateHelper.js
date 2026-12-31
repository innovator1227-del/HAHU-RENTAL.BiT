const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function normalizeDateToUTCStart(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function calculateRentalDays(pickupDate, returnDate) {
  const start = normalizeDateToUTCStart(pickupDate);
  const end = normalizeDateToUTCStart(returnDate);

  if (!start || !end) {
    return 0;
  }

  const diffMs = end.getTime() - start.getTime();
  return Math.ceil(diffMs / MS_PER_DAY);
}

export function isPastDate(value) {
  const target = normalizeDateToUTCStart(value);
  const today = normalizeDateToUTCStart(new Date());
  if (!target || !today) {
    return true;
  }
  return target.getTime() < today.getTime();
}

export function datesOverlap(startA, endA, startB, endB) {
  const a1 = normalizeDateToUTCStart(startA)?.getTime();
  const a2 = normalizeDateToUTCStart(endA)?.getTime();
  const b1 = normalizeDateToUTCStart(startB)?.getTime();
  const b2 = normalizeDateToUTCStart(endB)?.getTime();
  if ([a1, a2, b1, b2].some((v) => typeof v !== "number")) return false;
  return a1 < b2 && b1 < a2;
}
