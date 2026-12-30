import { contentRepository as repo } from '@/lib/content/repository';
import Showcase from './showcase';
import WorldEntry from './world/page';
import './showcase.css';
import './event-book.css';
import './exhibits.css';

const wall = [
  7, 42, 23, 1, 17, 39, 2, 44, 19, 24, 15, 5, 6, 12, 14, 16, 20, 27, 31, 33, 34, 37, 38,
];
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ room?: string; focus?: string }>;
}) {
  const params = await searchParams;
  if (params.room || params.focus) return <WorldEntry />;
  const [{ partners }, events, projects, site, guide] = await Promise.all([
    repo.getExplore(),
    repo.getSchedule(),
    repo.getProjects(),
    repo.getSite(),
    repo.getEventGuide(),
  ]);
  return (
    <Showcase
      partners={wall.flatMap((id) => partners.filter((p) => p.id === 'p' + id && !p.isDemo))}
      events={events}
      guide={guide}
      projects={projects.filter(p=>!p.isDemo)}
      contact={site.contactUrl}
    />
  );
}
