import sharp from 'sharp';
import qr from 'qrcode';
import { contentRepository as repo } from '@/lib/content/repository';
export async function GET(req: Request) {
  const url = new URL(req.url),
    path = url.searchParams.get('path') || '';
  if (!/^\/(events|letters)\/[a-z0-9-]+$/.test(path) && path !== '/')
    return new Response(null, { status: 404 });
  const [, type, id] = path.split('/');
  const item =
    type === 'events'
      ? await repo.getEventById(id)
      : type === 'letters'
        ? (await repo.getExplore()).letters.find((l) => l.id === id)
        : { title: '来抽一封限定来信' };
  if (!item) return new Response(null, { status: 404 });
  const link = new URL(
    path === '/' ? '/?room=lobby&focus=gacha' : path,
    process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3268',
  );
  const code = await qr.toBuffer(link.href, { width: 220, margin: 3 });
  const title = Array.from(item.title).slice(0, 30).join('').replace(/[<>&]/g, ' ');
  const text = title
    .match(/.{1,15}/gu)
    ?.map((line, i) => '<text x="64" y="' + (710 + i * 64) + '" font-size="48">' + line + '</text>')
    .join('');
  const base = Buffer.from(
    `<svg width="900" height="1120" xmlns="http://www.w3.org/2000/svg"><rect width="900" height="1120" fill="#fff5de"/><g font-family="sans-serif" font-weight="bold" fill="#232641"><text x="64" y="600" font-size="30" letter-spacing="4">DELTA SPACE / ${type === 'events' ? 'TICKET' : 'LETTER'}</text>${text}<path stroke="#25253b" stroke-width="4" stroke-dasharray="12 12" d="M0 832H900"/><text x="64" y="980" font-size="32">让每个年轻人找到自己的增量 △</text></g></svg>`,
  );
  const art = await sharp('public/world/' + (type === 'events' ? 'stage' : 'lobby') + '.webp')
    .resize(900, 510)
    .png()
    .toBuffer();
  const png = await sharp(base)
    .composite([
      { input: art, top: 0, left: 0 },
      { input: code, left: 640, top: 864 },
    ])
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'no-store' },
  });
}
