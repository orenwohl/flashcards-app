import { taxonomyRepository } from '@/repositories/taxonomy.repository';
import type { TaxonomyDto } from '@/types/flashcards';

export const taxonomyService = {
  /** The full tier → level → pack tree, shaped for the selector UI. */
  async getTaxonomy(): Promise<TaxonomyDto> {
    const tiers = await taxonomyRepository.findTree();
    return {
      tiers: tiers.map((tier) => ({
        id: tier.id,
        name: tier.name,
        levels: tier.levels.map((level) => ({
          id: level.id,
          name: level.name,
          color: level.color,
          packs: level.packs.map((pack) => ({ id: pack.id, name: pack.name })),
        })),
      })),
    };
  },
};
