import { contentRepository } from '@/lib/content/repository';
import { publicEvents } from '@/lib/content/public-events';
import { EventView } from '../event-view';
import '../showcase.css';
export const dynamic = 'force-dynamic';
export default async function Events() {
  return <EventView initial={publicEvents(await contentRepository.getEvents())} />;
}
