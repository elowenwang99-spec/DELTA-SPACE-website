import { catalog } from '@/lib/catalog';
import { sign, valid } from '@/lib/db';
import { draw } from '@/lib/draw';
import { bundleSchema } from '@/lib/content/schema';
import { loadLocalContent } from '@/lib/content/adapters/local';
import { z } from 'zod';
const schema = z.object({
  round: z.uuid().optional(),
  owned: z.array(z.string().max(160)).max(600),
  claims: z.record(z.string(), z.string()).default({}),
});
export async function POST(req: Request) {
  if (!valid(req)) return new Response(null, { status: 403 });
  const input = schema.safeParse(await req.json().catch(() => null));
  if (!input.success) return new Response(null, { status: 400 });
  const { round, owned, claims } = input.data;
  const limited = bundleSchema
    .parse(loadLocalContent())
    .explore.letters.filter((l) => l.limited && l.publicationStatus === 'published')
    .map((l) => ({
      key: '信封:' + l.id,
      title: '限定 · ' + l.title,
      body: l.body + ' —— ' + l.signature,
      url: '',
      proof: sign('letter:' + l.id),
    }));
  const normal = await catalog();
  const pool = [...normal, ...limited];
  if (!round)
    return Response.json([...normal, ...limited.filter((l) => claims[l.key] === l.proof)]);
  const key = draw(
    round,
    pool.map((p) => p.key),
    owned,
  );
  return Response.json(pool.find((p) => p.key === key) ?? null);
}
