import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { EventItem } from '@/lib/content/schema';
import { calendarPayload } from '@/lib/content/calendar';
// The sandbox has an opaque origin. Embed the font to avoid a cross-origin request.
const font = readFileSync(join(process.cwd(), 'public/calendar/dancing-script.woff2'));
const template = readFileSync(
  join(process.cwd(), 'src/components/events/calendar.html'),
  'utf8',
).replace('/calendar/dancing-script.woff2', 'data:font/woff2;base64,' + font.toString('base64'));
export function EventCalendar({ events }: { events: EventItem[] }) {
  return (
    <iframe
      className="event-calendar"
      title="DELTA SPACE 活动日历"
      sandbox="allow-scripts allow-top-navigation-by-user-activation"
      srcDoc={template.replace('__EVENTS__', () => calendarPayload(events))}
    />
  );
}
