import { notFound } from 'next/navigation';
import Link from 'next/link';
import { contentRepository } from '@/lib/content/repository';
import { DemoBadge } from '@/components/common/DemoBadge';
import { ActionLink } from '@/components/common/ActionLink';
export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await contentRepository.getProjectById(id);
  if (!p) notFound();
  return (
    <>
      <Link href="/projects">← 所有项目</Link>
      <p>
        <DemoBadge isDemo={p.isDemo} />
      </p>
      <h1>{p.name}</h1>
      <p className="lead">{p.tagline}</p>
      <section>
        <h2>团队与进展</h2>
        <p>{p.team}</p>
        <p>{p.stage}</p>
      </section>
      <section>
        <h2>资源与合作</h2>
        <p>{p.needs}</p>
        <p>{p.contactText}</p>
        <ActionLink href={p.websiteUrl}>项目公开链接</ActionLink>
        <p>
          <Link href="/about#contact">联系空间 →</Link>
        </p>
      </section>
    </>
  );
}
