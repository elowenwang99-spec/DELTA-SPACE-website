import { contentRepository as repo } from '@/lib/content/repository';
import { store, sign, valid } from '@/lib/db';
import { z } from 'zod';
export async function PUT(req: Request) {
  if (!valid(req)) return new Response(null, { status: 403 });
  const data = z
    .object({ id: z.string(), visitor: z.uuid(), interested: z.boolean().optional() })
    .safeParse(await req.json().catch(() => null));
  if (!data.success) return new Response(null, { status: 400 });
  const { id, visitor, interested } = data.data;
  if (!(await repo.getExplore()).ideas.some((i) => i.id === id))
    return new Response(null, { status: 404 });
  const db = store(),
    hash = sign('visitor:' + visitor);
  db.prepare('INSERT OR IGNORE INTO votes(idea,visitor) VALUES(?,?)').run(id, hash);
  if (interested !== undefined)
    db.prepare('UPDATE votes SET interested=? WHERE idea=? AND visitor=?').run(
      +interested,
      id,
      hash,
    );
  return Response.json(
    db.prepare('SELECT interested FROM votes WHERE idea=? AND visitor=?').get(id, hash),
  );
}
