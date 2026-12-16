import Link from 'next/link';
import { contentRepository } from '@/lib/content/repository';
import { DemoBadge } from '@/components/common/DemoBadge';
import { EventCard } from '@/components/events/EventCard';
import { ProjectCard } from '@/components/projects/ProjectCard';
export const dynamic = 'force-dynamic';
export default async function Home() {
  const [site, events, projects] = await Promise.all([
    contentRepository.getSite(),
    contentRepository.getEvents(),
    contentRepository.getProjects(),
  ]);
  return (
    <>
      <section className="hero">
        <DemoBadge isDemo={site.isDemo} />
        <p className="eyebrow">连接 / 创造 / 生长 / 涌现</p>
        <h1>{site.brandName}</h1>
        <p className="lead">{site.oneLiner}</p>
        <div className="actions">
          <Link className="action" href="/about">
            了解空间 →
          </Link>
          <Link className="action" href="/events">
            查看活动 →
          </Link>
        </div>
      </section>
      <section>
        <h2>活动动态</h2>
        <div className="grid">
          {events.length ? (
            [
              ...events.filter((e) => e.status === 'upcoming').reverse(),
              ...events.filter((e) => e.status === 'past'),
            ]
              .slice(0, 2)
              .map((event) => <EventCard key={event.id} event={event} />)
          ) : (
            <p>暂无已发布活动。</p>
          )}
        </div>
      </section>
      <section>
        <h2>项目展示</h2>
        <div className="grid">
          {projects.length ? (
            projects
              .slice(0, 3)
              .map((project) => <ProjectCard key={project.id} project={project} />)
          ) : (
            <p>暂无已授权发布的项目。</p>
          )}
        </div>
      </section>
    </>
  );
}
