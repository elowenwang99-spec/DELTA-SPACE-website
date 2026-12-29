'use client';
import { useEffect, useState } from 'react';
import './event-list.css';
import Image from 'next/image';
import Link from 'next/link';
import type { EventItem } from '@/lib/content/schema';
import { EventList } from './event-list';
import { EventTicket } from '@/components/events/EventTicket';
export function useEvents(initial: EventItem[]) {
  const [sync, setSync] = useState('正在刷新排期…');
  const [rows, set] = useState(initial),
    [now, tick] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    let serial = 0;
    async function refresh() {
      const request = ++serial;
      tick(Date.now());
      if (document.hidden) return;
      try {
        const res = await fetch(
          (process.env.NEXT_PUBLIC_BASE_PATH || '') +
            '/events-feed.json?v=' +
            Math.floor(Date.now() / 15000),
          {
            cache: 'no-store',
            signal: ctrl.signal,
          },
        );
        if (res.ok) {
          const data = await res.json();
          if (!Array.isArray(data)) throw Error();
          if (request !== serial || ctrl.signal.aborted) return;
          set(data);
          setSync(
            '最近刷新 · ' +
              new Date().toLocaleTimeString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false }) +
              ' 北京时间',
          );
        } else throw Error();
      } catch {
        if (request === serial && !ctrl.signal.aborted) setSync('刷新失败，显示上次排期');
      }
    }
    void Promise.resolve().then(refresh);
    window.addEventListener('refresh-calendar', refresh);
    const timer = setInterval(refresh, 15000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('refresh-calendar', refresh);
      ctrl.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return {
    sync,
    events: rows.map((e): EventItem =>
      e.status === 'upcoming' && Date.parse(e.endAt || e.startAt) < now
        ? { ...e, status: 'past' }
        : e,
    ),
  };
}
export function EventBody({ event: e }: { event: EventItem }) {
  return (
    <>
      <p>{e.location}</p>
      <EventTicket event={e} layout="detail" />
      {e.summary && <p>{e.summary}</p>}
      {Array.from(new Set(e.photos)).map(
        (src) =>
          src && <Image key={src} src={src} width={960} height={640} unoptimized alt={e.title} />,
      )}
      {e.registerUrl && e.status === 'upcoming' && <a href={e.registerUrl}>活动报名 ↗　</a>}
      {(e.articles?.length?e.articles:e.recapUrl?[e.recapUrl]:[]).map((url,i)=><a key={url} href={url}>相关推文{(e.articles?.length??0)>1?' '+(i+1):''} ↗　</a>)}
    </>
  );
}
export function EventView({ initial, id }: { initial: EventItem[]; id?: string }) {
  const { events, sync } = useEvents(initial),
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
        <EventList sync={sync} events={events} />
      )}
    </div>
  );
}
