import { db } from '@/lib/db';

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
