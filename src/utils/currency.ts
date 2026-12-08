/**
 * Format numeric rupee amount into Indian currency notation (e.g., ₹1,499).
 */
export function formatINR(amount: number): string {
  const safeValue = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safeValue);
}
