export const dynamic = 'force-dynamic';
import { contentRepository } from '@/lib/content/repository';
import { ProjectCard } from '@/components/projects/ProjectCard';
export default async function Projects() {
  const projects = await contentRepository.getProjects();
  return (
    <>
      <h1>项目展示</h1>
      <p className="lead">只发布已确认可公开的项目资料。</p>
      <div className="grid">
        {projects.length ? (
          projects.map((project) => <ProjectCard key={project.id} project={project} />)
        ) : (
          <p>暂无已授权发布的项目。</p>
        )}
      </div>
    </>
  );
}
