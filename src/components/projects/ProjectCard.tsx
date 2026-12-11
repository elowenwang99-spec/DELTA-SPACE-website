import Link from 'next/link';
import type { ProjectItem } from '@/lib/content/schema';
import { DemoBadge } from '../common/DemoBadge';
export function ProjectCard({ project }: { project: ProjectItem }) {
  return (
    <article className="card">
      <DemoBadge isDemo={project.isDemo} />
      <h2>
        <Link href={`/projects/${project.id}`}>{project.name}</Link>
      </h2>
      <p>{project.tagline}</p>
      <p className="muted">{project.stage}</p>
    </article>
  );
}
