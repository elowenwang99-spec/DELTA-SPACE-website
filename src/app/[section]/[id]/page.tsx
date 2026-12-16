import { Share } from '@/components/collect';
import { Stamp, Interest } from '@/components/collect';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { contentRepository as repo } from '@/lib/content/repository';
import { DemoBadge } from '@/components/common/DemoBadge';
export default async function Detail({
  params,
}: {
  params: Promise<{ section: string; id: string }>;
}) {
  const { section: s, id } = await params;
  const data = await repo.getExplore();
  const item = (
    s === 'team'
      ? data.members.filter((m) => m.nickname)
      : s === 'ideas'
        ? data.ideas
        : s === 'letters'
          ? data.letters
          : []
  ).find((i) => i.id === id);
  if (!item) notFound();
  return (
    <>
      <Link href={'/' + s}>← 返回列表</Link>
      <DemoBadge isDemo={item.isDemo} />
      <h1>{'title' in item ? item.title : item.nickname}</h1>
      <Share path={'/' + s + '/' + id} card={s === 'letters'} />
      {s === 'ideas' && <Interest id={id} />}
      <Stamp code={(s === 'ideas' ? '灯泡' : s === 'team' ? '名片' : '信封') + ':' + id} />
      <div className="lead">
        {'body' in item ? (
          <>
            {item.body}
            <p>—— {item.signature}</p>
          </>
        ) : 'summary' in item ? (
          <>
            {item.summary}
            {item.eventId && (await repo.getEventById(item.eventId)) && (
              <Link href={'/events/' + item.eventId}>查看活动</Link>
            )}
          </>
        ) : (
          <>
            {item.active && item.role}
            <p>{item.interests}</p>
            {item.quote}
          </>
        )}
      </div>
    </>
  );
}
