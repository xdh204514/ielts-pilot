import { describe, expect, it } from 'vitest';
import { shuffleArray, shuffleOptions } from '../src/engine/shuffle';

describe('B2 deterministic seeded shuffle engine', () => {
  it('preserves correct option mapping accurately across 100 random seeds', () => {
    const baseOptions = ['Option Alpha', 'Option Bravo', 'Option Charlie', 'Option Delta'];
    const baseCorrect = 2;

    for (let s = 1; s <= 100; s++) {
      const res = shuffleOptions(baseOptions, baseCorrect, `q1:attempt_${s}`);
      expect(res.options[res.correctIndex]).toBe('Option Charlie');
      expect([...res.options].sort()).toEqual([...baseOptions].sort());
    }
  });

  it('produces identical order for same questionId+attemptId and distinct order across attempts', () => {
    const base = ['one', 'two', 'three', 'four', 'five'];
    const a1 = shuffleArray(base, 'L2.1_d0:attempt_1').items;
    const a1Repeat = shuffleArray(base, 'L2.1_d0:attempt_1').items;
    expect(a1).toEqual(a1Repeat);

    const distinctOrders = new Set<string>();
    for (let k = 1; k <= 12; k++) {
      distinctOrders.add(shuffleArray(base, `L2.1_d0:attempt_${k}`).items.join('|'));
    }
    expect(distinctOrders.size).toBeGreaterThan(3);
  });
});
