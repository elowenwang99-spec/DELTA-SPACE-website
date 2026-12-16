import { contentRepository as repo } from '@/lib/content/repository';
export async function GET() {
  return Response.json(
    (await repo.getEvents()).flatMap((e) =>
      e.photos.map((src) => ({ src, title: e.title, id: e.id })),
    ),
  );
}
