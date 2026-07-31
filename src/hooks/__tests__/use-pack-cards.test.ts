// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePackCards } from '../use-pack-cards';

const cards = [
  { id: 1, hebrew: 'שָׁלוֹם', english: 'Hello / Peace' },
  { id: 2, hebrew: 'תּוֹדָה', english: 'Thank you' },
];

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('usePackCards', () => {
  it('is idle when packId is null', () => {
    const { result } = renderHook(() => usePackCards(null));
    expect(result.current.status).toBe('idle');
    expect(result.current.cards).toEqual([]);
  });

  it('becomes ready with the fetched cards on success', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(cards),
    });
    const { result } = renderHook(() => usePackCards(1));
    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.cards).toEqual(cards);
  });

  it('becomes error when the fetch fails', async () => {
    (fetch as ReturnType<typeof vi.fn>).mockResolvedValue({ ok: false, status: 500 });
    const { result } = renderHook(() => usePackCards(1));
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.cards).toEqual([]);
  });

  it('retry re-runs the fetch for the current packId', async () => {
    const mockFetch = fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockResolvedValueOnce({ ok: false, status: 500 });
    const { result } = renderHook(() => usePackCards(1));
    await waitFor(() => expect(result.current.status).toBe('error'));

    mockFetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(cards) });
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.cards).toEqual(cards);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
