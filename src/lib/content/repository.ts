import 'server-only';
import { cache } from 'react';
import { createRepository, type ContentRepository } from './create-repository';
import { loadLocalContent } from './adapters/local';
const current = cache(() => createRepository(loadLocalContent()));
export const contentRepository: ContentRepository = {
  getSchedule: () => current().getSchedule(),
  getSite: () => current().getSite(),
  getExplore: () => current().getExplore(),
  getProjects: () => current().getProjects(),
  getEvents: () => current().getEvents(),
  getEventGuide: () => current().getEventGuide(),
  getEventById: (id) => current().getEventById(id),
  getProjectById: (id) => current().getProjectById(id),
};
