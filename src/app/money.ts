// Money is kept in whole cents, because in JavaScript 0.1 + 0.2 is 0.30000000000000004.

export function toCents(eur: number): number {
  return Math.round(eur * 100);
}

/** 2000 becomes "20.00 EUR". */
export function formatEur(cents: number): string {
  return (cents / 100).toFixed(2) + ' EUR';
}
