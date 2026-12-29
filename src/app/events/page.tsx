import { contentRepository } from '@/lib/content/repository';
import { EventView } from '../event-view';
import '../showcase.css';
export const dynamic = 'force-dynamic';
export default async function Events() {
  return <EventView initial={await contentRepository.getSchedule()} />;
}
