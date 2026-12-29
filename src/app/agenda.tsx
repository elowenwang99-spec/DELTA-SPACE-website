import { useRef, useState } from 'react';
import {
  atSpace,
  eventName,
  eventTimeline,
  scheduled,
  startClock,
  timeLabel,
  venueLabel,
} from '@/lib/content/event-view';
import { EventBook, EventStory, type EventsProps } from './event-book';

const dayKey = (iso: string) => new Date(Date.parse(iso) + 8 * 3600000).toISOString().slice(0, 10);
const inUse = (e: EventsProps['events'][number], day: string) =>
  (e.status === 'past' || e.status === 'upcoming') &&
  dayKey(e.startAt) <= day &&
  dayKey(e.endAt ?? e.startAt) >= day;

const week = '日一二三四五六';
const monthOf = (day: string) => day.slice(0, 7);
const pad = (n: number) => String(n).padStart(2, '0');

export function Agenda({
  events,
  schedule,
  sync,
  open,
}: EventsProps & { schedule: EventsProps['events']; sync: string }) {
  const available = events.filter(scheduled);
  const upcoming = available.filter((e) => e.status === 'upcoming');
  const past = available.filter((e) => e.status === 'past');
  const rows = eventTimeline(available);
  const allAtSpace = available.length > 0 && available.every(atSpace);
  const first = rows.find((row) => row.event === upcoming.at(-1)) ?? rows[0];
  const initial = first?.date ?? new Date().toISOString().slice(0, 7);
  const [selection, select] = useState<{ date: string; id?: string }>({
    date: initial,
    id: first?.event.id,
  });
  const [roomDate, setRoomDate] = useState<string | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const rooms = roomDate !== null;
  const active = roomDate ?? selection.date;
  const month = monthOf(active);
  const [year, num] = month.split('-').map(Number);
  const start = new Date(Date.UTC(year, num - 1, 1));
  const days = new Date(Date.UTC(year, num, 0)).getUTCDate();
  const monthRows = rows.filter((row) => monthOf(row.date) === month);
  const monthList = Array.from(new Set(monthRows.map(({ event }) => event)));
  const empty = !selection.id;
  function roomDefault(value: string) {
    const next = schedule.find(
      (e) =>
        e.status !== 'paused' && e.status !== 'cancelled' && dayKey(e.startAt).startsWith(value),
    );
    return next ? dayKey(next.startAt) : value + '-01';
  }
  const bookings = schedule
    .filter((e) => inUse(e, active))
    .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));

  // Changing the date should only move the timeline, never the whole document.
  function jump(date: string) {
    const index = rows.findIndex((row) => row.date === date);
    select({ date, id: rows[index]?.event.id });
    const pane = list.current;
    const stop = pane?.children[index];
    if (pane && stop instanceof HTMLElement) {
      pane.scrollTop = stop.offsetTop;
    }
  }
  function shift(step: number) {
    const next = new Date(Date.UTC(year, num - 1 + step, 1)).toISOString().slice(0, 7);
    if (rooms) setRoomDate(roomDefault(next));
    else jump(rows.find((row) => monthOf(row.date) === next)?.date ?? next);
  }
  function followScroll() {
    const pane = list.current;
    if (!pane || rooms) return;
    const current = pane.querySelector<HTMLElement>('[data-selected="true"]');
    const top = pane.scrollTop;
    const bottom = top + pane.clientHeight;
    if (current && current.offsetTop + current.offsetHeight > top && current.offsetTop < bottom)
      return;
    const index = Array.from(pane.children).findIndex(
      (el) => el instanceof HTMLElement && el.offsetTop + el.offsetHeight / 2 > top,
    );
    const row = rows[index];
    if (row) select({ date: row.date, id: row.event.id });
  }

  return (
    <div className="ds-diary">
      <div className="ev-tabs">
        <button aria-pressed={!rooms} onClick={() => setRoomDate(null)}>
          活动日历
        </button>
        <button
          aria-pressed={rooms}
          onClick={() => {
            setRoomDate(roomDefault(month));
            window.dispatchEvent(new Event('refresh-calendar'));
          }}
        >
          空间使用
        </button>
        <div className="ev-archives">
          <button onClick={() => open(<EventBook events={events} />)}>全部活动 ↗</button>
          <button onClick={() => open(<EventBook events={events} initialShelf />)}>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 18"
              width="21"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M2 2h20v4a3 3 0 000 6v4H2v-4a3 3 0 000-6Z" />
              <path strokeDasharray="2 2" d="M15 2v14" />
            </svg>
            收藏票册
          </button>
        </div>
      </div>
      <div className="ev-agenda-body">
        {rooms && (
          <div className="ev-rooms" aria-live="polite">
            <h3>{roomDate}</h3>
            <small>{sync}</small>
            {bookings.length ? (
              bookings.map((event) => (
                <div className="ev-booking" key={event.id}>
                  <time>{timeLabel(event)}</time>
                  <span>场地已占用{event.slotOnly ? '' : ' · ' + eventName(event)}</span>
                </div>
              ))
            ) : (
              <p>当日暂无公开排期</p>
            )}
          </div>
        )}
        <ol
          className="ev-timeline"
          aria-label="活动时间线"
          ref={list}
          onScroll={followScroll}
          hidden={rooms}
        >
          {rows.map(({ event, date }) => {
            const selected = selection.date === date && selection.id === event.id;
            const name = eventName(event);
            const weekday = week[new Date(date + 'T00:00Z').getUTCDay()];
            return (
              <li className="ev-stop" key={date + event.id} data-selected={selected}>
                <button
                  className="ev-entry"
                  data-date={date}
                  aria-pressed={selected}
                  onClick={() => select({ date, id: event.id })}
                >
                  <time dateTime={date}>
                    <span>{date.slice(5).replace('-', '.')}</span>周{weekday}
                  </time>
                  <span className="ev-hour">
                    {startClock(event)}
                    {event.isDemo && <small>示例</small>}
                    {event.status === 'upcoming' && <small>即将举办</small>}
                  </span>
                  <strong>{name}</strong>
                  {!allAtSpace && <span className="ev-venue">{venueLabel(event)}</span>}
                </button>
                <button
                  className="ev-details"
                  aria-label={'查看活动详情 · ' + name}
                  onClick={() => {
                    select({ date, id: event.id });
                    open(<EventStory event={event} />);
                  }}
                >
                  <span>详情</span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    stroke="currentColor"
                    strokeWidth="1.3"
                  >
                    <path d="M3 13 13 3M3.5 3H13v9.5" />
                  </svg>
                </button>
              </li>
            );
          })}
          {!rows.length && <li>当前没有公开活动</li>}
        </ol>
      </div>
      <aside aria-label="按日期查看活动">
        <div className="ev-month-label">
          <button onClick={() => shift(-1)} aria-label="上月">
            ‹
          </button>
          <span className="ev-month-title" aria-live="polite">
            {year} 年 {num} 月
            {allAtSpace && !rooms && (
              <span className="ev-common-venue">
                <svg
                  width="13"
                  height="15"
                  viewBox="0 0 14 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  aria-hidden="true"
                >
                  <path d="M12.5 6.5c0 3.7-5.5 8.4-5.5 8.4S1.5 10.2 1.5 6.5a5.5 5.5 0 0 1 11 0Z" />
                  <circle cx="7" cy="6.4" r="1.9" />
                </svg>
                DELTA SPACE
              </span>
            )}
          </span>
          <button onClick={() => shift(1)} aria-label="下月">
            ›
          </button>
        </div>
        <div className="ds-month">
          {Array.from(week, (d) => (
            <span key={d}>{d}</span>
          ))}
          {Array.from({ length: days }, (_, i) => {
            const date = month + '-' + pad(i + 1);
            const count = rooms
              ? schedule.filter((e) => inUse(e, date)).length
              : monthRows.filter((row) => row.date === date).length;
            return (
              <button
                key={date}
                aria-pressed={date === active}
                aria-label={date + (count ? (rooms ? ' · 有排期' : ' · ' + count + ' 场') : '')}
                data-dot={!!count}
                data-multi={count > 1}
                style={{ gridColumn: i === 0 ? start.getUTCDay() + 1 : undefined }}
                onClick={() => (rooms ? setRoomDate(date) : jump(date))}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        {!rooms && (
          <div className="ev-month-footer" aria-live="polite">
            {empty ? (
              <>
                <span>{monthRows.length ? '当日暂无活动' : '本月暂无活动'}</span>
                {first && (
                  <button onClick={() => jump(monthRows[0]?.date ?? initial)}>
                    {monthRows.length
                      ? '查看本月活动'
                      : '返回 ' + Number(initial.slice(5, 7)) + ' 月'}{' '}
                    ↗
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  onClick={() => open(<EventBook events={monthList} series={num + ' 月活动'} />)}
                >
                  本月 {monthList.length} 场
                </button>
                <button
                  disabled={!upcoming.length}
                  onClick={() => open(<EventBook events={upcoming} series="即将举办" />)}
                >
                  即将举办 {upcoming.length}
                </button>
                <button
                  disabled={!past.length}
                  onClick={() => open(<EventBook events={past} series="往期活动" />)}
                >
                  往期 {past.length}
                </button>
              </>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
