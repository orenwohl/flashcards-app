import { errorResponse } from '@/lib/api-response';
import { cardsService } from '@/services/cards.service';
import { packIdSchema } from '@/validators/pack-id.validator';

export async function GET(
  _request: Request,
  ctx: RouteContext<'/api/packs/[id]/cards'>,
) {
  try {
    const { id } = await ctx.params;

    const parsed = packIdSchema.safeParse(id);
    if (!parsed.success) {
      return errorResponse('Invalid pack id', 400);
    }

    const cards = await cardsService.getCardsForPack(parsed.data);
    if (cards === null) {
      return errorResponse('Pack not found', 404);
    }

    return Response.json(cards);
  } catch (err) {
    console.error(err);
    return errorResponse('Something went wrong', 500);
  }
}
