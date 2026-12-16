import { describe, expect, it } from 'vitest';
import {
  calculateBalanceDue,
  calculateLandedUnitCost,
  calculateLineTotal,
} from '@/utils/calculations';

describe('calculations utilities', () => {
  it('calculates line total with discount without going negative', () => {
    expect(calculateLineTotal(3, 45.5, 6.5)).toBe(130);
    expect(calculateLineTotal(1, 20, 50)).toBe(0);
  });

  it('calculates remaining balance due accurately', () => {
    expect(calculateBalanceDue(250, 100)).toBe(150);
    expect(calculateBalanceDue(250, 300)).toBe(0);
  });

  it('calculates landed unit cost including shipping and transport', () => {
    expect(calculateLandedUnitCost(1000, 150, 50)).toBe(23);
    expect(calculateLandedUnitCost(1000, 150, 0)).toBe(0);
  });
});
