import Link from 'next/link';
import { timeLabel, venueLabel } from '@/lib/content/event-view';
import type { EventItem } from '@/lib/content/schema';
import { eventStatusLabels } from '@/lib/content/format';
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
        <time dateTime={event.startAt}>{timeLabel(event)}</time>
      </p>
      <p>{venueLabel(event)}</p>
      <p className="muted">{event.summary}</p>
    </article>
  );
}
