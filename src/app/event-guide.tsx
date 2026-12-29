import Image from 'next/image';
import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  MessagesSquare,
  Bookmark,
  LockKeyhole,
} from 'lucide-react';
import { eventName, guideConnections, guideEvents } from '@/lib/content/event-view';
import type { GuideEntry } from '@/lib/content/schema';
import { EventBook, EventStory, type EventsProps } from './event-book';
import styles from './event-guide.module.css';

const routes = {
  themes: { question: '对什么感兴趣？', label: '主题', Icon: Compass },
  series: { question: '想怎么参与？', label: '形式', Icon: MessagesSquare },
  regular: { question: '有哪些常设栏目？', label: '栏目', Icon: Bookmark },
};

type View = keyof typeof routes;
const labelFor = (entry: GuideEntry, view: View) =>
  view === 'regular' ? entry.name : (entry.choice ?? entry.name);

export function EventGuide({ entries, events, open }: EventsProps & { entries: GuideEntry[] }) {
  // Browsing from an event's labels keeps that example in view. A fresh choice
  // from the directory opens the programme's own featured reading.
  const [selection, select] = useState<{ id: string; eventId?: string }>({ id: 'play' });
  const item = entries.find((entry) => entry.id === selection.id) ?? entries[0];
  if (!item) return null;

  const list = guideEvents(item, events);
  const reading = events.find(
    (event) => event.id === item.reading?.eventId && event.status === 'past' && !event.isDemo,
  );
  const invited = item.category === 'DELTA BITES';
  const example =
    list.find((e) => e.id === selection.eventId && e.status === 'past') ??
    list.find((e) => e.id === reading?.id) ??
    list.find((e) => e.status === 'past');
  const links = example ? guideConnections(entries, example) : [];
  const exampleTitle = links.find(({ entry }) => entry.reading?.eventId === example?.id)?.entry
    .reading?.title;
  const showList = list.length > 1 || (list.length === 1 && !example);
  const recap = example ?? reading;

  return (
    <div className={styles.guide}>
      <div className={styles.head}>
        <h2>活动导览</h2>
        <div className={styles.nav}>
          <button onClick={() => open(<EventBook events={events} />)}>
            全部活动 {events.length} <ArrowUpRight aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className={styles.body}>
        <div className={styles.index}>
          {(Object.keys(routes) as View[]).map((view) => {
            const { question, Icon } = routes[view];
            const choices = entries.filter((entry) => entry.views.includes(view));
            if (!choices.length) return null;
            return (
              <div className={styles.group} role="group" aria-label={question} key={view}>
                <h3>
                  <Icon aria-hidden="true" />
                  {question}
                </h3>
                <div className={styles.choices}>
                  {choices.map((entry) => (
                    <button
                      key={entry.id}
                      aria-pressed={item.id === entry.id}
                      aria-controls="guide-feature guide-example"
                      onClick={() => select({ id: entry.id })}
                    >
                      {labelFor(entry, view)}
                      {entry.category === 'DELTA BITES' && (
                        <LockKeyhole role="img" aria-label="仅限受邀" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div id="guide-feature" aria-live="polite" aria-atomic="true">
          <div key={item.id} className={styles.feature}>
            <div className={styles.art} data-guide={item.id}>
              {item.artwork && (
                <button
                  type="button"
                  className={styles.zoom}
                  aria-label={'放大查看' + item.name}
                  onClick={() =>
                    open(
                      <Image
                        className={styles.original}
                        unoptimized
                        width={1920}
                        height={1080}
                        src={item.artwork!}
                        alt={item.name}
                      />,
                    )
                  }
                >
                  <span aria-hidden="true">↗</span>
                </button>
              )}
              <Image
                fill
                unoptimized
                alt={item.category ?? item.name}
                src={item.cover}
                draggable={false}
              />
            </div>
            <div className={styles.copy}>
              <div className={styles.identity}>
                <span>
                  {item.name} <span className={styles.focus}> / {item.focus}</span>
                </span>
                {invited ? (
                  <span>仅限受邀</span>
                ) : showList ? (
                  <button onClick={() => open(<EventBook events={list} series={item.name} />)}>
                    查看 {list.length} 场活动 <ArrowRight aria-hidden="true" />
                  </button>
                ) : null}
              </div>
              <h3>{item.question}</h3>
              <p>{item.description}</p>
            </div>
          </div>
        </div>
      </div>
      <div id="guide-example" className={styles.example}>
        {invited ? (
          <div className={styles.note}>三角饭团是以闭门研讨为形式的常设栏目，仅限受邀参加。</div>
        ) : (
          <>
            {example && (
              <>
                <div className={styles.story}>
                  <small>往期活动</small>
                  <button onClick={() => open(<EventStory event={example} />)}>
                    {exampleTitle ?? eventName(example)}
                    <ArrowUpRight aria-hidden="true" />
                  </button>
                </div>
                <div className={styles.connections} role="group" aria-label="从不同角度看这场活动">
                  {links.map(({ view, entry }) => {
                    const label = view === 'series' ? entry.focus : labelFor(entry, view);
                    const title = view === 'regular' ? entry.name : label + ' · ' + entry.name;
                    return (
                      <div key={view + entry.id}>
                        <small>{routes[view].label}</small>
                        {entry.id === item.id ? (
                          <span>
                            {label}
                            {view !== 'regular' && (
                              <span className={styles.fullName}> · {entry.name}</span>
                            )}
                          </span>
                        ) : (
                          <button onClick={() => select({ id: entry.id, eventId: example.id })}>
                            {title} <ArrowRight aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
            {recap?.recapUrl && (
              <a className={styles.article} href={recap.recapUrl} target="_blank" rel="noreferrer">
                {example ? '回顾原文' : '延伸阅读　' + item.reading?.title}{' '}
                <ArrowUpRight aria-hidden="true" />
              </a>
            )}
          </>
        )}
      </div>
    </div>
  );
}
