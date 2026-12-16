import explore from '../../../../content/explore.json';
import site from '../../../../content/site.json';
import events from '../../../../content/events.json';
import projects from '../../../../content/projects.json';
import calendar from '../../../../content/calendar.json';
export function loadLocalContent() {
  // A matching editorial record (including a draft) overrides the imported snapshot.
  const overrides = new Set(events.map((e) => e.id));
  const combined = [
    ...events.filter((e) => !e.isDemo),
    ...calendar.filter((e) => !overrides.has(e.id)),
  ];
  return { explore, site, events: combined, projects };
}
