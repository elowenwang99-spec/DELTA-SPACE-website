import { Share } from '@/components/collect';
import { Stamp } from '@/components/collect';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { contentRepository } from '@/lib/content/repository';
import { DemoBadge } from '@/components/common/DemoBadge';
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
      <Stamp code={'拼图:' + id} />
      <Share path={'/projects/' + id} />
      <p className="lead">{p.tagline}</p>
      <span className="mark" style={{ backgroundImage: 'url(' + p.logo + ')' }} />
      <p>{p.track}</p>
    </>
  );
}
