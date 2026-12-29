import { publicEvents } from '@/lib/content/public-events';
import { contentRepository as repo } from '@/lib/content/repository';
import Showcase from './showcase';
import WorldEntry from './world/page';
import './showcase.css';

const wall = [
  19, 24, 15, 30, 17, 1, 39, 5, 6, 7, 9, 10, 12, 14, 16, 20, 23, 27, 31, 33, 34, 37, 42, 38,
];
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ room?: string; focus?: string }>;
}) {
  const params = await searchParams;
  if (params.room || params.focus) return <WorldEntry />;
  const [{ partners }, events, site] = await Promise.all([
    repo.getExplore(),
    repo.getEvents(),

    repo.getSite(),
  ]);
  return (
    <Showcase
      partners={wall.flatMap((id) => partners.filter((p) => p.id === 'p' + id && !p.isDemo))}
      events={publicEvents(events)}

      contact={site.contactUrl}
    />
  );
}
