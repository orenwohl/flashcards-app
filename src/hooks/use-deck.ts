import { useEffect, useState } from 'react';
import { shuffle } from '@/lib/shuffle';
import type { CardDto } from '@/types/flashcards';

interface UseDeckResult {
  card: CardDto | undefined;
  position: number;
  total: number;
  flipped: boolean;
  instant: boolean;
  flip: () => void;
  next: () => void;
  reshuffle: () => void;
}

export function useDeck(cards: CardDto[]): UseDeckResult {
  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i));
  const [position, setPosition] = useState(0);
  const [flipped, setFlipped] = useState(false);
  // True for one frame right after leaving a flipped card, so callers can
  // snap the flip transition off instead of animating through it (which
  // would otherwise flash the next card's answer mid-rotation).
  const [instant, setInstant] = useState(false);

  // Re-arm the flip transition on the frame after an instant snap.
  useEffect(() => {
    if (!instant) return;
    const raf = requestAnimationFrame(() => setInstant(false));
    return () => cancelAnimationFrame(raf);
  }, [instant]);

  const card = cards[order[position] ?? 0];

  const flip = () => setFlipped((f) => !f);

  const next = () => {
    if (flipped) setInstant(true);
    setPosition((p) => (p + 1) % cards.length);
    setFlipped(false);
  };

  const reshuffle = () => {
    if (flipped) setInstant(true);
    setOrder(shuffle(cards.map((_, i) => i)));
    setPosition(0);
    setFlipped(false);
  };

  return { card, position, total: cards.length, flipped, instant, flip, next, reshuffle };
}
