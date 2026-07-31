// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { FlashcardViewer } from '../flashcard-viewer';

const cards = [
  { id: 1, hebrew: 'שָׁלוֹם', english: 'Hello / Peace' },
  { id: 2, hebrew: 'תּוֹדָה', english: 'Thank you' },
];

afterEach(cleanup);

describe('FlashcardViewer', () => {
  it('starts face-down on the first card with progress 1 / 2', () => {
    render(<FlashcardViewer cards={cards} />);
    const card = screen.getByRole('button', { name: /flip card/i });
    expect(card.getAttribute('data-flipped')).toBe('false');
    expect(screen.getByText('1 / 2')).toBeTruthy();
  });

  it('flips on click to reveal the English side', async () => {
    render(<FlashcardViewer cards={cards} />);
    const card = screen.getByRole('button', { name: /flip card/i });
    await userEvent.click(card);
    expect(card.getAttribute('data-flipped')).toBe('true');
    expect(screen.getByText('Hello / Peace').closest('[aria-hidden]')?.getAttribute('aria-hidden')).toBe('false');
  });

  it('Next advances, resets the flip, and wraps around', async () => {
    render(<FlashcardViewer cards={cards} />);
    const card = screen.getByRole('button', { name: /flip card/i });
    await userEvent.click(card); // flip first card
    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(card.getAttribute('data-flipped')).toBe('false');
    expect(screen.getByText('2 / 2')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByText('1 / 2')).toBeTruthy(); // wrapped
  });

  it('Shuffle keeps the same card set and resets to position 1', async () => {
    render(<FlashcardViewer cards={cards} />);
    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    await userEvent.click(screen.getByRole('button', { name: /shuffle/i }));
    expect(screen.getByText('1 / 2')).toBeTruthy();
    // Whatever the order, the visible Hebrew is one of ours:
    const visible = ['שָׁלוֹם', 'תּוֹדָה'].some((w) => screen.queryByText(w));
    expect(visible).toBe(true);
  });

  it('Next from a flipped card resets to face-down on the next card in the same tick (no answer leak)', async () => {
    render(<FlashcardViewer cards={cards} />);
    const card = screen.getByRole('button', { name: /flip card/i });
    await userEvent.click(card); // reveal English side of card 1
    expect(card.getAttribute('data-flipped')).toBe('true');
    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(card.getAttribute('data-flipped')).toBe('false');
    expect(screen.getByText('תּוֹדָה')).toBeTruthy();
  });
});
