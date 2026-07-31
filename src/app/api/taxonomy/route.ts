import { taxonomyService } from '@/services/taxonomy.service';

export async function GET() {
  return Response.json(await taxonomyService.getTaxonomy());
}
