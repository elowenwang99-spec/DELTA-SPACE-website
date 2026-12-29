import { contentRepository as repo } from '@/lib/content/repository';
import Showcase from './showcase';
import WorldEntry from './world/page';
import './showcase.css';
import './event-book.css';
import './exhibits.css';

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
  const [{ members, partners }, events, projects, site, guide] = await Promise.all([
    repo.getExplore(),
    repo.getEvents(),
    repo.getProjects(),
    repo.getSite(),
    repo.getEventGuide(),
  ]);
  return (
    <Showcase
      members={members}
      partners={wall.flatMap((id) => partners.filter((p) => p.id === 'p' + id && !p.isDemo))}
      events={events}
      guide={guide}
      projects={projects}
      contact={site.contactUrl}
    />
  );
}
