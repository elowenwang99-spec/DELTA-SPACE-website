import Link from 'next/link';
import type { EventItem } from '@/lib/content/schema';
import { formatEventTime, eventStatusLabels } from '@/lib/content/format';
import { DemoBadge } from '../common/DemoBadge';
export function EventCard({ event, back }: { event: EventItem; back?: string }) {
  return (
    <article className="card">
      <DemoBadge isDemo={event.isDemo} />
      <p className="eyebrow">{eventStatusLabels[event.status]}</p>
      <h2>
        <Link href={`/events/${event.id}${back ? '?back=' + encodeURIComponent(back) : ''}`}>
          {event.title}
        </Link>
      </h2>
      <p>
        <time dateTime={event.startAt}>{formatEventTime(event.startAt)}</time>
      </p>
      <p>
        {event.location} · {event.deltaRole}
      </p>
      <p className="muted">{event.summary}</p>
    </article>
  );
}
