import { contentRepository } from '@/lib/content/repository';
import { EventCalendar } from '@/components/events/EventCalendar';
export const dynamic = 'force-dynamic';
export default async function Events({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  return <EventCalendar events={await contentRepository.getEvents()} query={await searchParams} />;
}
