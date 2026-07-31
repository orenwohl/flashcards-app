// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDeck } from '../use-deck';

const cards = [
  { id: 1, hebrew: 'שָׁלוֹם', english: 'Hello / Peace' },
  { id: 2, hebrew: 'תּוֹדָה', english: 'Thank you' },
];

describe('useDeck', () => {
  it('starts at position 0, unflipped', () => {
    const { result } = renderHook(() => useDeck(cards));
    expect(result.current.position).toBe(0);
    expect(result.current.flipped).toBe(false);
    expect(result.current.total).toBe(2);
  });

  it('flip toggles the flipped state', () => {
    const { result } = renderHook(() => useDeck(cards));
    act(() => result.current.flip());
    expect(result.current.flipped).toBe(true);
    act(() => result.current.flip());
    expect(result.current.flipped).toBe(false);
  });

  it('next advances and wraps, resetting flip', () => {
    const { result } = renderHook(() => useDeck(cards));
    act(() => result.current.next());
    expect(result.current.position).toBe(1);
    expect(result.current.flipped).toBe(false);
    act(() => result.current.next());
    expect(result.current.position).toBe(0); // wrapped
  });

  it('reshuffle keeps the same card set and resets position', () => {
    const { result } = renderHook(() => useDeck(cards));
    act(() => result.current.next());
    act(() => result.current.reshuffle());
    expect(result.current.position).toBe(0);
    expect(result.current.flipped).toBe(false);
    expect(cards.some((c) => c.id === result.current.card?.id)).toBe(true);
  });

  it('sets instant true when advancing from a flipped card', () => {
    const { result } = renderHook(() => useDeck(cards));
    act(() => result.current.flip());
    expect(result.current.flipped).toBe(true);
    act(() => result.current.next());
    expect(result.current.instant).toBe(true);
    expect(result.current.flipped).toBe(false);
  });
});
