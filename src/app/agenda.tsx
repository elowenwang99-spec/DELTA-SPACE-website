import { useState } from 'react';
import type { EventItem } from '@/lib/content/schema';
const slots = [
  ['路演区', '14:00 – 16:00', 2, 2],
  ['大会议室', '10:00 – 12:00', 1, 2],
  ['茶歇区', '18:00 – 20:00', 4, 2],
] as const;
function stamp(date: string) {
  return new Date(Date.parse(date) + 8 * 3600000).toISOString();
}
export function Agenda({ events }: { events: EventItem[] }) {
  const [rooms, setRooms] = useState(false),
    [past, setPast] = useState(false);
  const [month, setMonth] = useState(
    () =>
      new Date(
        stamp(
          events.findLast((e) => e.status === 'upcoming')?.startAt ||
            events[0]?.startAt ||
            new Date().toISOString(),
        ).slice(0, 7) + '-01T00:00:00Z',
      ),
  );
  const [day, select] = useState(0);
  const key = month.toISOString().slice(0, 7);
  const monthEvents = events.filter((e) => stamp(e.startAt).startsWith(key));
  const list = monthEvents
    .filter(
      (e) =>
        (!day || Number(stamp(e.startAt).slice(8, 10)) === day) &&
        (past ? e.status !== 'upcoming' : e.status === 'upcoming'),
    )
    .sort((a, b) => (past ? -1 : 1) * (Date.parse(a.startAt) - Date.parse(b.startAt)));
  function shift(n: number) {
    setMonth(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + n, 1)));
    select(0);
  }
  return (
    <div className="ds-agenda">
      <div>
        <div className="ds-links">
          <button aria-pressed={!rooms} onClick={() => setRooms(false)}>
            活动日历
          </button>
          <button aria-pressed={rooms} onClick={() => setRooms(true)}>
            空间使用
          </button>
        </div>
        {rooms ? (
          <>
            <h3>
              {key}-{String(day || 20).padStart(2, '0')}　<small>排期示例 · 非实时</small>
            </h3>
            {key === '2026-12' && (!day || day === 20) ? (
              slots.map(([room, time, col, span]) => (
                <div className="ds-slot" key={room}>
                  {room}
                  <span style={{ gridColumn: col + 1 + ' / span ' + span }}>{time}</span>
                </div>
              ))
            ) : (
              <p>当日暂无公开排期</p>
            )}
            <p>色块表示有安排的时段</p>
          </>
        ) : (
          <>
            {list.map((e) => (
              <details key={e.id}>
                <summary>
                  <small>
                    {stamp(e.startAt).slice(5, 16).replace('T', '　')}　{e.isDemo ? '示例' : ''}
                  </small>
                  <h3>
                    {e.status === 'cancelled' ? '已取消 · ' : ''}
                    {e.title}
                  </h3>
                  {e.location}
                </summary>
                <p>{e.summary}</p>
                {e.registerUrl && e.status === 'upcoming' && <a href={e.registerUrl}>报名 ↗</a>}
                {e.recapUrl && <a href={e.recapUrl}>活动回顾 ↗</a>}
              </details>
            ))}
            {!list.length && <p>暂无符合条件的活动</p>}
          </>
        )}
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
                items = monthEvents.filter((e) => Number(stamp(e.startAt).slice(8, 10)) === n);
              return (
                <button
                  key={n}
                  style={{ gridColumn: i === 0 ? month.getUTCDay() + 1 : undefined }}
                  aria-pressed={day === n}
                  data-dot={rooms ? key === '2026-12' && n === 20 : !!items.length}
                  onClick={() => {
                    select(day === n ? 0 : n);
                    if (items.length) setPast(items.every((e) => e.status !== 'upcoming'));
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
