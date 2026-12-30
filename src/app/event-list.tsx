import { UsageBar } from './usage-bar';
import { useState } from 'react';
import type { EventItem } from '@/lib/content/schema';
import Link from 'next/link';
function stamp(date: string) {
  return new Date(Date.parse(date) + 8 * 3600000).toISOString();
}
export function EventList({ events, sync }: { sync: string; events: EventItem[] }) {
  const visible = events.filter((e) => !e.slotOnly);
  const [rooms, setRooms] = useState(false),
    [past, setPast] = useState(!visible.some((e) => e.status === 'upcoming'));
  const [month, setMonth] = useState(
    () =>
      new Date(
        stamp(
          visible.findLast((e) => e.status === 'upcoming')?.startAt ||
            visible[0]?.startAt ||
            events[0]?.startAt ||
            new Date().toISOString(),
        ).slice(0, 7) + '-01T00:00:00Z',
      ),
  );
  const [day, select] = useState(0);
  const key = month.toISOString().slice(0, 7);
  const monthEvents = (rooms ? events : visible).filter(
    (e) => stamp(e.startAt).slice(0, 7) <= key && stamp(e.endAt || e.startAt).slice(0, 7) >= key,
  );
  const onDay = (e: EventItem, n: number) => {
    const d = key + '-' + String(n).padStart(2, '0');
    return stamp(e.startAt).slice(0, 10) <= d && stamp(e.endAt || e.startAt).slice(0, 10) >= d;
  };
  const schedule = monthEvents
    .filter((e) => !day || onDay(e, day))
    .sort((a, b) => a.startAt.localeCompare(b.startAt));
  const list = monthEvents
    .filter(
      (e) => (!day || onDay(e, day)) && (past ? e.status !== 'upcoming' : e.status === 'upcoming'),
    )
    .sort((a, b) => (past ? -1 : 1) * (Date.parse(a.startAt) - Date.parse(b.startAt)));
  function shift(n: number) {
    const next = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + n, 1));
    setMonth(next);
    setPast(
      !visible.some(
        (e) =>
          e.status === 'upcoming' && stamp(e.startAt).startsWith(next.toISOString().slice(0, 7)),
      ),
    );
    select(0);
  }
  return (
    <div className="ds-agenda">
      <div>
        <div className="ds-links">
          <button aria-pressed={!rooms} onClick={() => setRooms(false)}>
            活动日历
          </button>
          <button
            aria-pressed={rooms}
            onClick={() => {
              setRooms(true);
              window.dispatchEvent(new Event('refresh-calendar'));
            }}
          >
            空间使用
          </button>
        </div>
        <h2 className="agenda-title">{rooms ? '空间排期' : '活动列表'}</h2>
        {rooms && <small>{sync}</small>}
        {rooms &&
          Array.from(
            {
              length: new Date(
                Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0),
              ).getUTCDate(),
            },
            (_, i) => i + 1,
          ).map((n) => {
            const bookings = schedule.filter((e) => onDay(e, n));
            if (!bookings.length || (day && day !== n)) return null;
            const date = key + '-' + String(n).padStart(2, '0');
            return (
              <div className="event-row" key={date}>
                <strong>{date}</strong>
                <UsageBar date={date} bookings={bookings} />
              </div>
            );
          })}
        {!rooms &&
          list.map((e) => (
            <Link className="event-row" key={e.id} href={'/events/' + e.id}>
              <small>
                {stamp(e.startAt).slice(5, 16).replace('T', '　')}
                {e.endAt && ' – ' + stamp(e.endAt).slice(11, 16)}
              </small>
              <h3>{e.title}　↗</h3>
              <span>{e.location}</span>
            </Link>
          ))}
        {!(rooms ? schedule : list).length && <p>{rooms ? '暂无场地使用记录' : '暂无公开活动'}</p>}
      </div>
      <aside>
        <div className="ds-links">
          <button onClick={() => shift(-1)} aria-label="上月">
            ‹
          </button>
          <button onClick={() => select(0)}>{key}</button>
          <button onClick={() => shift(1)} aria-label="下月">
            ›
          </button>
        </div>
        <div className="ds-month">
          {Array.from('日一二三四五六', (d) => (
            <span key={d}>{d}</span>
          ))}
          {Array.from(
            {
              length: new Date(
                Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0),
              ).getUTCDate(),
            },
            (_, i) => {
              const n = i + 1,
                items = monthEvents.filter((e) => onDay(e, n));
              return (
                <button
                  key={n}
                  style={{ gridColumn: i === 0 ? month.getUTCDay() + 1 : undefined }}
                  aria-pressed={day === n}
                  aria-label={key + '-' + String(n).padStart(2, '0')}
                  data-dot={!!items.length}
                  onClick={() => {
                    select(day === n ? 0 : n);
                    history.replaceState(
                      null,
                      '',
                      '?month=' + key + '&day=' + (day === n ? 0 : n) + location.hash,
                    );
                    if (items.some((e) => !e.slotOnly))
                      setPast(
                        items.filter((e) => !e.slotOnly).every((e) => e.status !== 'upcoming'),
                      );
                  }}
                >
                  {n}
                </button>
              );
            },
          )}
        </div>
        {!rooms && (
          <div className="ds-links">
            <button
              aria-pressed={!past}
              onClick={() => {
                setPast(false);
                select(0);
              }}
            >
              即将举办
            </button>
            <button
              aria-pressed={past}
              onClick={() => {
                setPast(true);
                select(0);
              }}
            >
              往期
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
