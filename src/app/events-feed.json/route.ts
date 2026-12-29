import { contentRepository } from '@/lib/content/repository';
export const dynamic = 'force-static';
export async function GET() {
  return Response.json(await contentRepository.getSchedule());
}
