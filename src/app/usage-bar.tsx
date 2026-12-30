import type { EventItem } from '@/lib/content/schema';
import { startClock } from '@/lib/content/event-view';
import './usage.css';
const pad = (n: number) => String(n).padStart(2, '0');
export function UsageBar({ date, bookings }: { date: string; bookings: EventItem[] }) {
  const midnight = Date.parse(date + 'T00:00:00+08:00');
  const minute = (iso: string) => Math.min(1440, Math.max(0, (Date.parse(iso) - midnight) / 60000));
  const clock = (m: number) => pad(Math.floor(m / 60)) + ':' + pad(Math.floor(m % 60));
  const ranges: number[][] = [];
  for (const e of bookings) {
    const start = minute(e.startAt);
    const end = e.endAt ? minute(e.endAt) : e.startAt.length === 10 ? 1440 : start;
    if (end <= start) continue;
    const last = ranges.at(-1);
    if (last && last[1] >= start) last[1] = Math.max(last[1], end);
    else ranges.push([start, end]);
  }
  return (
    <>
      <div className="usage-track">
        {ranges.map(([a, b]) => (
          <span
            key={a}
            className="usage-block"
            title={clock(a) + ' – ' + clock(b)}
            style={{ left: a / 14.4 + '%', width: (b - a) / 14.4 + '%' }}
          />
        ))}
      </div>
      <div className="usage-axis">
        {[0, 6, 12, 18, 24].map((h) => (
          <span key={h}>{pad(h)}:00</span>
        ))}
      </div>
      <p>
        {ranges.length
          ? '场地已占用　' + ranges.map(([a, b]) => clock(a) + ' – ' + clock(b)).join('、')
          : !bookings.length && '当日暂无排期'}
      </p>
      {bookings
        .filter((e) => !e.endAt && e.startAt.length > 10)
        .map((e) => (
          <p key={e.id}>场地已占用　{startClock(e)} 起</p>
        ))}
    </>
  );
}
