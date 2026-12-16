// Pure financial and inventory calculation helpers (rounded to 2 decimal places).

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateLineTotal(
  quantity: number,
  unitPrice: number,
  discountAmount = 0
): number {
  const gross = quantity * unitPrice;
  return Math.max(0, roundMoney(gross - discountAmount));
}

export function calculateBalanceDue(totalAmount: number, paidAmount: number): number {
  return Math.max(0, roundMoney(totalAmount - paidAmount));
}

export function calculateLandedUnitCost(
  subtotal: number,
  extraCosts: number,
  totalUnits: number
): number {
  if (totalUnits <= 0) return 0;
  return roundMoney((subtotal + extraCosts) / totalUnits);
}
