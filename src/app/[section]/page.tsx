import { Take } from '@/components/collect';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { contentRepository as repo } from '@/lib/content/repository';
import { DemoBadge } from '@/components/common/DemoBadge';
export default async function Index({ params }: { params: Promise<{ section: string }> }) {
  const { section: s } = await params;
  const { members, letters, ideas, partners } = await repo.getExplore();
  if (s === 'team')
    return (
      <>
        <h1>Delta Group</h1>
        <p>在不同阶段一起建设迭代空间的朋友们。</p>
        <div className="tiles">
          {members.map((m) => (
            <article className="card" key={m.id}>
              <Image src={m.portrait} width={150} height={160} alt={m.nickname || '成员像素形象'} />
              <DemoBadge isDemo={m.isDemo} />
              {!m.nickname && <Take code={'名片:' + m.id} />}
              {m.nickname && <Link href={'/team/' + m.id}>{m.nickname}</Link>}
            </article>
          ))}
        </div>
      </>
    );
  if (s === 'partners')
    return (
      <>
        <h1>合作伙伴</h1>
        {Array.from(new Set(partners.map((p) => p.group))).map((g) => (
          <section key={g}>
            <h2>{g}</h2>
            <div className="tiles">
              {partners
                .filter((p) => p.group === g)
                .map((p) => (
                  <article className="card" key={p.id}>
                    <Image src={p.logo} width={160} height={80} alt="" />
                    <DemoBadge isDemo={p.isDemo} />
                    {p.name}
                  </article>
                ))}
            </div>
          </section>
        ))}
      </>
    );
  if (s === 'albums') {
    const reels = (await repo.getEvents()).filter((e) => e.photos.length);
    return (
      <>
        <h1>空间胶卷</h1>
        {!reels.length && <p>第一卷照片正在整理中。</p>}
        {reels.map((e) => (
          <section key={e.id} id={e.id}>
            <Link href={'/events/' + e.id}>{e.title}</Link>
            <p>{e.startAt.slice(0, 10)}</p>
            {e.photos.map((p) => (
              <Image
                key={p}
                unoptimized
                src={p}
                width={320}
                height={240}
                alt={e.title}
                style={{ maxWidth: '100%', height: 'auto' }}
              />
            ))}
          </section>
        ))}
      </>
    );
  }
  if (s !== 'letters' && s !== 'ideas') notFound();
  return (
    <>
      <h1>{s === 'letters' ? '空间来信' : '正在酝酿的活动'}</h1>
      <div className="grid">
        {(s === 'letters' ? letters : ideas).map((i) => (
          <article className="card" key={i.id}>
            <DemoBadge isDemo={i.isDemo} />
            <h2>
              <Link href={'/' + s + '/' + i.id}>{i.title}</Link>
            </h2>
            {'summary' in i ? i.summary : i.signature}
          </article>
        ))}
      </div>
    </>
  );
}
