import Link from 'next/link';
import type { EventItem } from '@/lib/content/schema';
import { EventCard } from './EventCard';
import { eventsOnDay, scheduled } from '@/lib/content/event-view';
const date = (s: string) => new Date(Date.parse(s) + 28800000).toISOString().slice(0, 10);
export function EventCalendar({
  events,
  query: q,
}: {
  events: EventItem[];
  query: Record<string, string>;
}) {
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(q.month)
    ? q.month
    : date(new Date().toISOString()).slice(0, 7);
  const first = new Date(month + '-01T00:00Z');
  const shift = (i: number) =>
    new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + i, 1));
  const url = (m = month, d = '', series = q.series || '', view = '') =>
    '/events?' + new URLSearchParams({ month: m, day: d, series, view });
  const seriesNames = ['DELTA MARTINI', 'DELTA BITES', 'DELTA BUILD', 'DELTA DRIVE'];
  const items = events.filter(
    (e) =>
      !q.series ||
      (q.series === '其他' ? !seriesNames.includes(e.category || '') : e.category === q.series),
  );
  const shown = items.filter((e) =>
    q.view === 'past'
      ? e.status === 'past'
      : q.view === 'all'
        ? true
        : q.day
          ? eventsOnDay([e], month + '-' + q.day).length > 0
          : scheduled(e) && date(e.startAt).startsWith(month),
  );
  return (
    <>
      <p className="eyebrow">DELTA SPACE / EVENTS</p>
      <h1>活动日历</h1>
      <p>
        <Link href="/#series">活动导览 · 按兴趣、参与方式或栏目找活动 ↗</Link>
      </p>
      <div className="filters">
        {['', ...seriesNames, '其他'].map((s) => (
          <Link key={s} aria-current={(q.series || '') === s} href={url(month, '', s, 'all')}>
            {s || '全部系列'}
          </Link>
        ))}
      </div>
      <section className="cal">
        <div className="months">
          <Link href={url(shift(-1).toISOString().slice(0, 7))}>← 上月</Link>
          <Link href={url()}>{month}</Link>
          <Link href={url(shift(1).toISOString().slice(0, 7))}>下月 →</Link>
        </div>
        <div className="days">
          {[...'一二三四五六日'].map((w) => (
            <b key={w}>{w}</b>
          ))}
          {Array.from({ length: new Date(+shift(1) - 1).getUTCDate() }, (_, i) => {
            const day = String(i + 1).padStart(2, '0'),
              key = month + '-' + day;
            return (
              <Link
                key={day}
                aria-label={key}
                style={i ? {} : { gridColumnStart: ((first.getUTCDay() + 6) % 7) + 1 }}
                className={eventsOnDay(items, key).length ? 'marked' : ''}
                aria-current={q.day === day}
                href={url(month, day)}
              >
                {i + 1}
              </Link>
            );
          })}
        </div>
      </section>
      <div className="filters">
        <Link href={url(month, '', '', 'all')}>全部活动</Link>
        <Link href={url(month, '', '', 'past')}>往期回顾</Link>
      </div>
      <h2>活动列表</h2>
      <div className="grid">
        {shown.length ? (
          shown.map((e) => (
            <EventCard key={e.id} event={e} back={url(month, q.day, q.series, q.view)} />
          ))
        ) : (
          <p>暂无活动，试试其他日期或查看全部活动。</p>
        )}
      </div>
    </>
  );
}
