// Formats a numeric dollar amount for UI display (e.g. 1250 -> "1,250.00")
export function formatCurrency(amount) {
  const num = Number(amount);
  // Fall back to 0 so invalid or empty values still render safely as "0.00"
  const safeAmount = Number.isFinite(num) ? num : 0;
  return safeAmount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
