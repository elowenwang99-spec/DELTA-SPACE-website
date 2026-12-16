import type { EventItem } from './schema';
const localTime = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
function wallTime(iso: string) {
  return localTime.format(new Date(iso)).replace(' ', 'T');
}
export function calendarPayload(events: EventItem[]) {
  const records = events
    .filter((e) => e.publicationStatus === 'published')
    .map((e) => ({
      id: e.id,
      name: (e.isDemo ? '【示例】' : '') + (e.status === 'cancelled' ? '【已取消】' : '') + e.title,
      type: e.category,
      cancelled: e.status === 'cancelled',
      finish: e.endAt && Date.parse(e.endAt),
      start: wallTime(e.startAt),
      end: e.endAt && wallTime(e.endAt),
      brief: e.summary,
      place: e.location,
      form: e.deltaRole,
      partner: e.partner,
      guest: e.guest,
      agenda: e.agenda,
      scale: e.scale,
    }));
  return JSON.stringify({ records }).replaceAll('<', '\\u003c');
}
