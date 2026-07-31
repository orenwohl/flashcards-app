import { describe, expect, it } from 'vitest';
import { shuffle } from '../shuffle';

describe('shuffle', () => {
  it('returns a new array with the same members', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect(result).not.toBe(input);
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(input).toEqual([1, 2, 3, 4, 5]); // input not mutated
  });

  it('handles empty and single-element arrays', () => {
    expect(shuffle([])).toEqual([]);
    expect(shuffle(['x'])).toEqual(['x']);
  });

  it('produces a different order eventually (sanity, not determinism)', () => {
    const input = Array.from({ length: 20 }, (_, i) => i);
    const changed = Array.from({ length: 10 }, () => shuffle(input)).some(
      (r) => r.some((v, i) => v !== input[i]),
    );
    expect(changed).toBe(true);
  });
});
