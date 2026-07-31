import { cardsRepository } from '@/repositories/cards.repository';
import type { CardDto } from '@/types/flashcards';

export const cardsService = {
  /** Cards of one pack in stable order; null when the pack doesn't exist. */
  async getCardsForPack(packId: number): Promise<CardDto[] | null> {
    const pack = await cardsRepository.findPack(packId);
    if (!pack) return null;
    return cardsRepository.findCardsByPack(packId);
  },
};
