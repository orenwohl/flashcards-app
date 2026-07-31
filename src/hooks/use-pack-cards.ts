import { useEffect, useState } from 'react';
import type { CardDto } from '@/types/flashcards';

interface FetchResult {
  packId: number;
  status: 'ready' | 'error';
  cards: CardDto[];
}

interface UsePackCardsResult {
  status: 'idle' | 'loading' | 'error' | 'ready';
  cards: CardDto[];
  retry: () => void;
}

export function usePackCards(packId: number | null): UsePackCardsResult {
  const [fetched, setFetched] = useState<FetchResult | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (packId === null) return;
    let cancelled = false;
    fetch(`/api/packs/${packId}/cards`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<CardDto[]>;
      })
      .then((cards) => {
        if (!cancelled) setFetched({ packId, status: 'ready', cards });
      })
      .catch(() => {
        if (!cancelled) setFetched({ packId, status: 'error', cards: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [packId, attempt]);

  const status =
    packId === null ? 'idle' : fetched?.packId !== packId ? 'loading' : fetched.status;
  const cards = status === 'ready' && fetched ? fetched.cards : [];

  const retry = () => setAttempt((a) => a + 1);

  return { status, cards, retry };
}
