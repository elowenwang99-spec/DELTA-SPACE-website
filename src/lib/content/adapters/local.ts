import site from '../../../../content/site.json';
import events from '../../../../content/events.json';
import projects from '../../../../content/projects.json';
export function loadLocalContent() {
  return { site, events, projects };
}
