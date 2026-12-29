'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { EventItem } from '@/lib/content/schema';
import { Agenda } from './agenda';
export function useEvents(initial: EventItem[]) {
  const [rows, set] = useState(initial),
    [now, tick] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    async function refresh() {
      tick(Date.now());
      if (document.hidden) return;
      try {
        const res = await fetch((process.env.NEXT_PUBLIC_BASE_PATH || '') + '/events-feed.json?v=' + Math.floor(Date.now()/60000), {
          cache: 'no-store',
          signal: ctrl.signal,
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) set(data);
        }
      } catch {}
    }
    void Promise.resolve().then(refresh);
    const timer = setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      ctrl.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return rows.map((e): EventItem =>
    e.status === 'upcoming' && Date.parse(e.endAt || e.startAt) < now
      ? { ...e, status: 'past' }
      : e,
  );
}
export function EventBody({ event: e }: { event: EventItem }) {
  return (
    <>
      <p>{e.location}</p>
      {e.summary && <p>{e.summary}</p>}
      {Array.from(new Set([e.poster, ...e.photos])).map(
        (src) =>
          src && <Image key={src} src={src} width={960} height={640} unoptimized alt={e.title} />,
      )}
      {e.registerUrl && e.status === 'upcoming' && <a href={e.registerUrl}>活动报名 ↗　</a>}
      {e.recapUrl && <a href={e.recapUrl}>相关推文 ↗</a>}
    </>
  );
}
export function EventView({ initial, id }: { initial: EventItem[]; id?: string }) {
  const events = useEvents(initial),
    event = events.find((e) => e.id === id && !e.slotOnly);
  return (
    <div className="ds event-view">
      <nav>
        <Link href="/">DELTA SPACE</Link>
        <Link href={id ? '/events' : '/#events'}>← {id ? '活动日历' : '活动'}</Link>
      </nav>
      {id ? (
        event ? (
          <article>
            <small>
              {event.startAt.slice(0, 16).replace('T', '　')}{' '}
              {event.status === 'cancelled' ? '已取消' : ''}
            </small>
            <h1>{event.title}</h1>
            <EventBody event={event} />
          </article>
        ) : (
          <p>此活动已下架</p>
        )
      ) : (
        <Agenda events={events} />
      )}
    </div>
  );
}
