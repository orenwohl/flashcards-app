import { errorResponse } from '@/lib/api-response';
import { taxonomyService } from '@/services/taxonomy.service';

export async function GET() {
  try {
    return Response.json(await taxonomyService.getTaxonomy());
  } catch (err) {
    console.error(err);
    return errorResponse('Something went wrong', 500);
  }
}
