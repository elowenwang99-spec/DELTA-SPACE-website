import { bundleSchema, type EventItem, type ProjectItem, type SiteConfig } from './schema';
export interface ContentRepository {
  getSite(): Promise<SiteConfig>;
  getEvents(): Promise<EventItem[]>;
  getEventById(id: string): Promise<EventItem | undefined>;
  getProjects(): Promise<ProjectItem[]>;
  getProjectById(id: string): Promise<ProjectItem | undefined>;
}
// Parse once at the boundary: Zod strips unknown/private fields.
export function createRepository(raw: unknown): ContentRepository {
  const data = bundleSchema.parse(raw);
  function currentEvent(e: EventItem): EventItem {
    const item = structuredClone(e);
    if (item.status === 'upcoming' && item.endAt && Date.parse(item.endAt) < Date.now())
      item.status = 'past';
    return item;
  }
  const events = data.events
    .filter((r) => r.publicationStatus === 'published')
    .sort((a, b) => Date.parse(b.startAt) - Date.parse(a.startAt));
  const projects = data.projects.filter((r) => r.publicationStatus === 'published');
  return {
    async getSite() {
      return structuredClone(data.site);
    },
    async getEvents() {
      return events.map(currentEvent);
    },
    async getEventById(id) {
      const event = events.find((r) => r.id === id);
      return event && currentEvent(event);
    },
    async getProjects() {
      return structuredClone(projects);
    },
    async getProjectById(id) {
      return structuredClone(projects.find((r) => r.id === id));
    },
  };
}
