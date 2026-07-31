'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useDeck } from '@/hooks/use-deck';
import type { CardDto } from '@/types/flashcards';

interface FlashcardViewerProps {
  cards: CardDto[];
}

// prefers-reduced-motion has no jsdom implementation; treat "no matchMedia" as "no preference".
function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

// One fixed size for every card on both faces — sizing by string length made
// the card visibly "jump" between cards, which read as a glitch. text-3xl is
// the largest size that still wraps the seed data's longest strings (~48
// chars) comfortably at 390px width.
const FACE_TEXT_CLASS = 'text-3xl';

export function FlashcardViewer({ cards }: FlashcardViewerProps) {
  const { card, position, total, flipped, instant, flip, next, reshuffle } = useDeck(cards);
  // Two-phase (lift -> settle) riffle flourish, ~200ms each, played on Shuffle only.
  const [riffle, setRiffle] = useState<'idle' | 'lift' | 'settle'>('idle');

  // Advances lift -> settle -> idle; each phase is a plain CSS transition,
  // not a keyframe animation, so no globals.css changes are needed.
  useEffect(() => {
    if (riffle === 'idle') return;
    const timer = window.setTimeout(() => {
      setRiffle((r) => (r === 'lift' ? 'settle' : 'idle'));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [riffle]);

  const handleReshuffle = () => {
    reshuffle();
    if (!prefersReducedMotion()) setRiffle('lift');
  };

  // Keyboard: Space/Enter flips (native button behavior), ArrowRight advances.
  // `next` is recreated by useDeck each render closing over the latest
  // flipped/position, so resubscribing on it avoids a stale closure.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next]);

  if (!card) return null;

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="relative h-72 w-full max-w-xl">
        {/* Riffle ghost: a static card-shaped decoy that peeks out and retreats behind
            the real card. Always mounted (never conditionally rendered) so its class
            changes always have a "from" state to transition out of. */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-lg border border-border bg-card shadow-sm transition-all duration-200 ease-out motion-reduce:transition-none ${
            riffle === 'lift'
              ? 'translate-x-3 -translate-y-1 rotate-[-3deg] opacity-70'
              : 'translate-x-0 translate-y-0 rotate-0 opacity-0'
          }`}
        />
        <button
          type="button"
          aria-label="Flip card"
          data-flipped={flipped}
          onClick={flip}
          className={`group relative h-full w-full perspective-distant transition-transform duration-200 ease-out motion-reduce:transition-none ${
            riffle === 'lift' ? '-translate-y-1.5 rotate-[4deg]' : 'translate-y-0 rotate-0'
          }`}
        >
          <div
            className={`relative h-full w-full rounded-lg transform-3d ${
              instant
                ? 'transition-none'
                : 'transition-transform duration-500 motion-reduce:transition-none'
            } ${flipped ? 'transform-[rotateY(180deg)]' : ''}`}
          >
            <div
              aria-hidden={flipped}
              className="absolute inset-0 flex items-center justify-center rounded-lg border border-border bg-card px-6 backface-hidden"
            >
              <span
                key={card.id}
                dir="rtl"
                lang="he"
                className={`animate-in fade-in text-balance text-center duration-150 font-serif ${FACE_TEXT_CLASS} text-foreground`}
              >
                {card.hebrew}
              </span>
            </div>
            <div
              aria-hidden={!flipped}
              className="absolute inset-0 flex items-center justify-center rounded-lg border border-border bg-card px-6 backface-hidden transform-[rotateY(180deg)]"
            >
              <span className={`text-balance text-center font-serif ${FACE_TEXT_CLASS} text-foreground`}>
                {card.english}
              </span>
            </div>
          </div>
        </button>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={handleReshuffle}>
          Shuffle
        </Button>
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {position + 1} / {total}
        </span>
        <Button onClick={next}>Next</Button>
      </div>
    </div>
  );
}
