import { Share } from '@/components/collect';
import { Stamp } from '@/components/collect';
import { action } from '@/lib/content/action';
export const dynamic = 'force-dynamic';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { EventTicket } from '@/components/events/EventTicket';
import { timeLabel, venueLabel } from '@/lib/content/event-view';
import { contentRepository } from '@/lib/content/repository';
import { eventStatusLabels } from '@/lib/content/format';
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
      <EventTicket event={e} layout="detail" />
      {e.status !== 'paused' && <Stamp code={'票根:' + id} />}
      <Share path={'/events/' + id} card />
      <p>
        {eventStatusLabels[e.status]} · <time dateTime={e.startAt}>{timeLabel(e)}</time>
      </p>
      <p>{venueLabel(e)}</p>
      <section>
        <h2>活动介绍</h2>
        <p>{e.summary}</p>
        {e.category && <p>系列 · {e.category}</p>}
        {e.guest && <p>嘉宾 · {e.guest}</p>}
        {e.partner && <p>合作方 · {e.partner}</p>}
        <div className="actions">
          {a.url ? <ActionLink href={a.url}>{a.text}</ActionLink> : <b>{a.text}</b>}
          <ActionLink href={e.recapUrl}>查看回顾原文</ActionLink>
          {e.liveUrl && <ActionLink href={e.liveUrl}>图片直播</ActionLink>}
          {e.photos.length > 0 && <Link href={'/albums#' + e.id}>活动相册</Link>}
        </div>
      </section>
    </>
  );
}
