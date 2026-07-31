import 'dotenv/config';
import { db } from '../prisma/db.ts';
import { VOCABULARY } from './data.ts';
import { TAXONOMY } from './taxonomy.ts';

/** Key for looking up a vocabulary entry by leaf. */
function leafKey(level: string, type: number | null): string {
  return `${level}|${type ?? ''}`;
}

async function main(): Promise<void> {
  const vocabByLeaf = new Map(
    VOCABULARY.map((entry) => [leafKey(entry.level, entry.type), entry.pairs]),
  );

  await db.transaction(async (tx) => {
    // Idempotent: wipe in FK order, then re-insert everything.
    // Flat accessors (tx.sql.card) don't exist on @prisma-next/postgres 0.16 —
    // the runtime proxies only resolve namespace ids, so the public.* coordinate
    // form is required.
    await tx.execute(tx.sql.public.card.delete().build());
    await tx.execute(tx.sql.public.pack.delete().build());
    await tx.execute(tx.sql.public.level.delete().build());
    await tx.execute(tx.sql.public.tier.delete().build());

    for (const [tierIndex, tierDef] of TAXONOMY.entries()) {
      const tier = await tx.orm.public.Tier.create({
        name: tierDef.name,
        sortOrder: tierIndex + 1,
      });

      for (const [levelIndex, levelDef] of tierDef.levels.entries()) {
        const level = await tx.orm.public.Level.create({
          name: levelDef.name,
          color: levelDef.color,
          sortOrder: levelIndex + 1,
          tierId: tier.id,
        });

        for (let packNo = 1; packNo <= levelDef.packCount; packNo++) {
          const type = levelDef.packCount === 1 ? null : packNo;
          const pairs = vocabByLeaf.get(leafKey(levelDef.name, type));
          if (!pairs) {
            throw new Error(`No vocabulary for leaf ${levelDef.name}/${type}`);
          }

          const pack = await tx.orm.public.Pack.create({
            name: type === null ? null : `Pack ${packNo}`,
            sortOrder: packNo,
            levelId: level.id,
          });

          for (const pair of pairs) {
            await tx.orm.public.Card.create({
              hebrew: pair.hebrew,
              english: pair.english,
              packId: pack.id,
            });
          }
        }
      }
    }
  });

  const total = await db.orm.public.Card.aggregate((a) => ({ cards: a.count() }));
  console.log(`Seeded ${total.cards} cards.`);
}

try {
  await main();
} finally {
  await db.close(); // Postgres pool keeps the event loop alive otherwise; must run on the error path too
}
