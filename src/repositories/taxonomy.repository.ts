import { db } from '@/lib/db';

/**
 * All DB access for the taxonomy tree. No business logic.
 *
 * The contract only declares forward FKs (Level.tier, Pack.level) — there are
 * no inverse relations (Tier.levels, Level.packs) to `.include()` from the
 * parent side. Instead we fetch the three ordered flat lists and nest them
 * in memory, which is still pure data shaping (no domain rules).
 */
export const taxonomyRepository = {
  /** Full tree, ordered for display: tiers → levels → packs. */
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
