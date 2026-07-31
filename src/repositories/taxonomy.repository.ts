import { db } from '@/lib/db';

/**
 * The contract only declares forward FKs (Level.tier, Pack.level) — there are
 * no inverse relations to `.include()` from the parent side, so the tree is
 * built from three ordered flat lists nested in memory.
 */
export const taxonomyRepository = {
  async findTree() {
    const [tiers, levels, packs] = await Promise.all([
      db.orm.public.Tier.select('id', 'name', 'sortOrder')
        .orderBy((t) => t.sortOrder.asc())
        .all(),
      db.orm.public.Level.select('id', 'name', 'color', 'sortOrder', 'tierId')
        .orderBy((l) => l.sortOrder.asc())
        .all(),
      db.orm.public.Pack.select('id', 'name', 'sortOrder', 'levelId')
        .orderBy((p) => p.sortOrder.asc())
        .all(),
    ]);

    return tiers.map((tier) => ({
      ...tier,
      levels: levels
        .filter((level) => level.tierId === tier.id)
        .map((level) => ({
          ...level,
          packs: packs.filter((pack) => pack.levelId === level.id),
        })),
    }));
  },
};
