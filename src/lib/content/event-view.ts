import type { EventItem, GuideEntry } from './schema';

function local(iso: string) {
  if (iso.length === 10) return iso;
  return new Date(Date.parse(iso) + 8 * 3600000).toISOString().slice(0, 16);
}

export const eventDay = (event: EventItem) => local(event.startAt).slice(0, 10);
export const eventName = (e: EventItem) => e.displayTitle || e.title;
export const atSpace = (e: EventItem) => e.location === 'DELTA SPACE 迭代空间';
export function venueLabel(e: EventItem) {
  return atSpace(e) ? '杭州 · DELTA SPACE' : e.location;
}
export const startClock = (e: EventItem) => local(e.startAt).slice(11) || '时间待核';
export const scheduled = (e: EventItem) =>
  !e.slotOnly && (e.status === 'past' || e.status === 'upcoming');

// A related article alone never makes an event part of a programme.
function inGuide(entry: GuideEntry, event: EventItem) {
  return (
    event.publicationStatus === 'published' &&
    !event.isDemo &&
    scheduled(event) &&
    (entry.category ? event.category === entry.category : entry.eventIds.includes(event.id))
  );
}

export function guideEvents(entry: GuideEntry, events: EventItem[]) {
  return events.filter((event) => inGuide(entry, event));
}

export function guideConnections(entries: GuideEntry[], event: EventItem) {
  const matches = entries.filter((entry) => inGuide(entry, event));
  return (['themes', 'regular', 'series'] as const).flatMap((view) =>
    matches.filter((entry) => entry.views.includes(view)).map((entry) => ({ view, entry })),
  );
}

export function timeLabel(e: EventItem) {
  const start = local(e.startAt);
  const end = e.endAt && local(e.endAt);
  const days = [eventDay(e), ...(e.additionalDates ?? [])];
  const date = days.map((day, i) => (i ? day.slice(5) : day).replaceAll('-', '.')).join(' / ');
  if (start.length === 10) return date;
  const range = !end
    ? ''
    : ' – ' +
      (end.startsWith(eventDay(e))
        ? end.slice(11)
        : end.slice(5).replace('-', '.').replace('T', ' '));
  return date + '　' + start.slice(11) + range;
}

export function photoEvents(events: EventItem[]) {
  return events.filter(
    (e) => !e.slotOnly && e.status === 'past' && e.photos.length > 0 && !e.isDemo,
  );
}

export function eventsOnDay(events: EventItem[], day: string) {
  return events
    .filter((e) => scheduled(e) && (eventDay(e) === day || e.additionalDates?.includes(day)))
    .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
}

// A multi-date event has one ticket, but each scheduled day needs its own stop.
export function eventTimeline(events: EventItem[]) {
  return events
    .filter(scheduled)
    .flatMap((event) =>
      Array.from(new Set([eventDay(event), ...(event.additionalDates ?? [])]), (date) => ({
        date,
        event,
      })),
    )
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || Date.parse(a.event.startAt) - Date.parse(b.event.startAt),
    );
}
