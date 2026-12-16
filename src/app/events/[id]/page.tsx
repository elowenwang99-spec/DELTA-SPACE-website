import { Share } from '@/components/collect';
import { Stamp } from '@/components/collect';
import { action } from '@/lib/content/action';
export const dynamic = 'force-dynamic';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { contentRepository } from '@/lib/content/repository';
import { formatEventTime, eventStatusLabels } from '@/lib/content/format';
import { DemoBadge } from '@/components/common/DemoBadge';
import { ActionLink } from '@/components/common/ActionLink';
export default async function EventDetail({
  params,
  searchParams,
}: {
  searchParams: Promise<{ back?: string }>;
  params: Promise<{ id: string }>;
}) {
  const { back } = await searchParams;
  const { id } = await params;
  const e = await contentRepository.getEventById(id);
  if (!e) notFound();
  const a = action(e);
  return (
    <>
      <Link href={typeof back === 'string' && back.startsWith('/events?') ? back : '/events'}>
        ← 所有活动
      </Link>
      <p>
        <DemoBadge isDemo={e.isDemo} />
      </p>
      <h1>{e.title}</h1>
      <Stamp code={'票根:' + id} />
      <Share path={'/events/' + id} card />
      <p>
        {eventStatusLabels[e.status]} ·{' '}
        <time dateTime={e.startAt}>{formatEventTime(e.startAt)}</time>
      </p>
      <p>
        {e.location} · DELTA SPACE {e.deltaRole}
      </p>
      <section>
        <h2>活动介绍</h2>
        <p>{e.summary}</p>
        {e.category && <p>系列 · {e.category}</p>}
        {e.endAt && <p>结束时间 · {formatEventTime(e.endAt)}</p>}
        {e.guest && <p>嘉宾 · {e.guest}</p>}
        {e.partner && <p>合作方 · {e.partner}</p>}
        {e.agenda && <p style={{ whiteSpace: 'pre-line' }}>{e.agenda}</p>}
        <div className="actions">
          {a.url ? <ActionLink href={a.url}>{a.text}</ActionLink> : <b>{a.text}</b>}
          <ActionLink href={e.recapUrl}>查看回顾原文</ActionLink>
          {e.liveUrl && <ActionLink href={e.liveUrl}>图片直播</ActionLink>}
          {e.photos.length > 0 && <Link href="/albums">活动相册</Link>}
        </div>
      </section>
    </>
  );
}
