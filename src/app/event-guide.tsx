import Image from 'next/image';
import { useState, useEffect } from 'react';
import { eventName, guideEvents } from '@/lib/content/event-view';
import type { GuideEntry } from '@/lib/content/schema';
import { EventBook, EventStory, type EventsProps } from './event-book';
import styles from './event-guide.module.css';

const routes = { series: '活动系列', themes: '主题 IP', regular: '常态化活动' };
type View = keyof typeof routes;
function preview(item: GuideEntry, series = false) {
  const src = series ? item.cover : item.artwork || item.cover;
  return src.includes('/guide/') ? src.replace('.webp', '-small.webp') : src;
}

export function EventGuide({ entries, events, open }: EventsProps & { entries: GuideEntry[] }) {
  const [view, choose] = useState<View>('series');
  useEffect(() => {
    const timer = setTimeout(() => {
      for (const item of entries) {
        const img = new window.Image();
        img.fetchPriority = 'low';
        img.src = preview(item);
        void img.decode().catch(() => {});
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [entries]);
  const choices = entries.filter((entry) => entry.views.includes(view));
  function details(item: GuideEntry) {
    const list = guideEvents(item, events);
    const reading = events.find(
      (e) => e.id === item.reading?.eventId && !e.slotOnly && e.status === 'past',
    );
    open(
      <>
        <Image
          loading="eager"
          fetchPriority="high"
          style={{ background: 'url(' + preview(item, view === 'series') + ') center / contain no-repeat' }}
          className={styles.original}
          unoptimized
          src={view === 'series' ? item.cover : item.artwork || item.cover}
          width={1200}
          height={900}
          alt={item.name}
        />
        <h3>
          {item.name} · {item.focus}
        </h3>
        <p>{item.description}</p>
        {item.category === 'DELTA BITES' ? (
          <p>仅限受邀参加</p>
        ) : (
          <>
            {list.map((e) => (
              <button
                className={styles.related}
                key={e.id}
                onClick={() => open(<EventStory event={e} />)}
              >
                {eventName(e)} ↗
              </button>
            ))}
            {reading?.recapUrl && (
              <a href={reading.recapUrl} target="_blank" rel="noreferrer">
                {item.reading?.title} ↗
              </a>
            )}
          </>
        )}
      </>,
    );
  }
  return (
    <div className={styles.guide}>
      <div className={styles.head}>
        <h2>活动导览</h2>
        <button onClick={() => open(<EventBook events={events} />)}>
          全部活动 {events.length} ↗
        </button>
      </div>
      <div className={styles.switcher} data-view={view} role="group" aria-label="活动分类">
        {(Object.keys(routes) as View[]).map((key) => (
          <button key={key} aria-pressed={key === view} onClick={() => choose(key)}>
            {routes[key]}
          </button>
        ))}
      </div>
      <div className={styles.gallery} key={view} data-view={view}>
        {choices.map((item) => (
          <button key={item.id} aria-label={'放大查看' + item.name} onClick={() => details(item)}>
            <Image
              unoptimized
              width={800}
              height={600}
              loading="eager"
              src={preview(item, view === 'series')}
              alt={item.name}
            />
            <strong>{item.name} ↗</strong>
            <small>
              {item.category === 'DELTA BITES' ? '小范围闭门研讨 · 仅限受邀' : item.focus}
            </small>
            {view === 'themes' && <p>{item.description}</p>}
          </button>
        ))}
      </div>
    </div>
  );
}
