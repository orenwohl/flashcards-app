import { cardsService } from '@/services/cards.service';
import { packIdSchema } from '@/validators/pack-id.validator';

export async function GET(
  _request: Request,
  ctx: RouteContext<'/api/packs/[id]/cards'>,
) {
  const { id } = await ctx.params;

  const parsed = packIdSchema.safeParse(id);
  if (!parsed.success) {
    return Response.json({ error: 'Invalid pack id' }, { status: 400 });
  }

  const cards = await cardsService.getCardsForPack(parsed.data);
  if (cards === null) {
    return Response.json({ error: 'Pack not found' }, { status: 404 });
  }

  return Response.json(cards);
}
