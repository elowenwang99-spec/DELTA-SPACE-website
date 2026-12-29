import { readFileSync, existsSync } from 'node:fs';
import explore from '../../../../content/explore.json';
import site from '../../../../content/site.json';
import events from '../../../../content/events.json';
import projects from '../../../../content/projects.json';
import calendar from '../../../../content/calendar.json';
import media from '../../../../content/event-media.json';
import eventGuide from '../../../../content/event-guide.json';
export function loadLocalContent() {
  // The handbook is curated independently of the event feed.
  if (existsSync('.data/current.json')) {
    const current = JSON.parse(readFileSync('.data/current.json', 'utf8')) as {
      site: typeof site;
      events: typeof events;
      projects: typeof projects;
      explore: typeof explore;
    };
    return { ...current, eventGuide };
  }
  // A matching editorial record (including a draft) overrides the imported snapshot.
  const overrides = new Set(events.map((e) => e.id));
  const combined = [
    ...events.filter((e) => !e.isDemo),
    ...calendar.filter((e) => !overrides.has(e.id)),
  ];
  const artwork = new Map(media.map((entry) => [entry.id, entry]));
  return {
    explore,
    site,
    projects,
    eventGuide,
    events: combined.map((event) => {
      // Never add archival imagery to an occupied slot or a renamed session.
      if ('slotOnly' in event && event.slotOnly) return event;
      const entry = artwork.get(event.id);
      if (!entry || entry.title.trim() !== event.title.trim()) return event;
      return {
        ...event,
        displayTitle: entry.displayTitle,
        partner: entry.partner,
        summary: entry.summary ?? event.summary,
        photos: 'photos' in event && event.photos?.length ? event.photos : (entry.photos ?? []),
        poster: ('poster' in event && event.poster) || entry.poster,
      };
    }),
  };
}
