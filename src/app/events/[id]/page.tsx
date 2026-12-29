import { contentRepository } from '@/lib/content/repository';
import { publicEvents } from '@/lib/content/public-events';
import { EventView } from '../../event-view';
import { notFound } from 'next/navigation';
import '../../showcase.css';
export const dynamic = 'force-dynamic';
export default async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await contentRepository.getEventById(id);
  const initial = publicEvents(e ? [e] : []);
  if (!initial.length || initial[0].slotOnly) notFound();
  return <EventView id={id} initial={initial} />;
}
