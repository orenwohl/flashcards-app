import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cardsService } from '../cards.service';
import { cardsRepository } from '@/repositories/cards.repository';

vi.mock('@/repositories/cards.repository', () => ({
  cardsRepository: { findPack: vi.fn(), findCardsByPack: vi.fn() },
}));

describe('cardsService.getCardsForPack', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns null when the pack does not exist', async () => {
    vi.mocked(cardsRepository.findPack).mockResolvedValue(null);
    expect(await cardsService.getCardsForPack(999)).toBeNull();
    expect(cardsRepository.findCardsByPack).not.toHaveBeenCalled();
  });

  it('returns the pack cards when the pack exists', async () => {
    vi.mocked(cardsRepository.findPack).mockResolvedValue({ id: 1 } as never);
    vi.mocked(cardsRepository.findCardsByPack).mockResolvedValue([
      { id: 7, hebrew: 'שָׁלוֹם', english: 'Hello / Peace' },
    ]);
    expect(await cardsService.getCardsForPack(1)).toEqual([
      { id: 7, hebrew: 'שָׁלוֹם', english: 'Hello / Peace' },
    ]);
  });
});
