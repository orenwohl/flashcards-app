import { db } from '@/lib/db';

/** All DB access for packs and cards. No business logic. */
export const cardsRepository = {
  findPack(id: number) {
    return db.orm.public.Pack.first({ id });
  },

  findCardsByPack(packId: number) {
    return db.orm.public.Card.select('id', 'hebrew', 'english')
      .where({ packId })
      .orderBy((c) => c.id.asc())
      .all();
  },
};
