import { beforeEach, describe, expect, it, vi } from 'vitest';
import { taxonomyService } from '../taxonomy.service';
import { taxonomyRepository } from '@/repositories/taxonomy.repository';

vi.mock('@/repositories/taxonomy.repository', () => ({
  taxonomyRepository: { findTree: vi.fn() },
}));

describe('taxonomyService.getTaxonomy', () => {
  beforeEach(() => vi.clearAllMocks());

  it('maps the repository tree to the dropdown-ready DTO', async () => {
    vi.mocked(taxonomyRepository.findTree).mockResolvedValue([
      {
        id: 1,
        name: 'Freedom',
        sortOrder: 3,
        levels: [
          {
            id: 9,
            name: 'Dark Green',
            color: '#2F6B47',
            sortOrder: 1,
            tierId: 1,
            packs: [
              { id: 15, name: 'Pack 1', sortOrder: 1, levelId: 9 },
              { id: 16, name: 'Pack 2', sortOrder: 2, levelId: 9 },
            ],
          },
        ],
      },
    ] as never);

    const result = await taxonomyService.getTaxonomy();

    expect(result).toEqual({
      tiers: [
        {
          id: 1,
          name: 'Freedom',
          levels: [
            {
              id: 9,
              name: 'Dark Green',
              color: '#2F6B47',
              packs: [
                { id: 15, name: 'Pack 1' },
                { id: 16, name: 'Pack 2' },
              ],
            },
          ],
        },
      ],
    });
  });
});
