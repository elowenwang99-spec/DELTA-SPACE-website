import Image from 'next/image';
import { useRef, useState, type ReactNode } from 'react';
import type { ProjectItem, EventItem } from '@/lib/content/schema';
import { eventDay } from '@/lib/content/event-view';
import { EventStory } from './event-book';
import styles from './project-feature.module.css';

type FeatureProps = {
  project: ProjectItem;
  profile: NonNullable<ProjectItem['profile']>;
  event?: EventItem;
  open: (body: ReactNode) => void;
  next?: () => void;
};
type View = 'team' | 'story' | 'join';
const questions = ['想为谁解决什么问题？', '目前做到了哪一步？', '希望空间帮忙做什么？'];
function External({ to, children }: { to: string; children: ReactNode }) {
  return (
    <a href={to} target="_blank" rel="noopener noreferrer">
      {children} ↗
    </a>
  );
}

export function ProjectFeature({ project, profile: item, event, open, next }: FeatureProps) {
  const [view, select] = useState<View>('team');
  const panel = useRef<HTMLElement>(null);
  function show(target: View) {
    select(target);
    panel.current?.closest<HTMLElement>('.ds-screen')?.scrollIntoView({ block: 'start' });
    panel.current?.focus({ preventScroll: true });
  }
  const team = view === 'team';
  const join = view === 'join';
  return (
    <article
      className={styles.feature}
      ref={panel}
      data-view={view}
      tabIndex={-1}
      aria-label={project.name}
    >
      <header className={styles.head}>
        {team ? (
          <h2>入驻项目</h2>
        ) : (
          <div className={styles.path}>
            <button onClick={() => show('team')}>←　入驻项目</button>
            <span>/</span>
            <h2>{join ? '入驻咨询' : project.name}</h2>
          </div>
        )}
        {join ? (
          <button onClick={() => show('team')}>再看看 {project.name}　←</button>
        ) : (
          <button onClick={() => show('join')}>我也想入驻　→</button>
        )}
      </header>
      <div key={view} className={styles.spread}>
        <div className={styles.lead}>
          <div className={styles.label}>
            {team ? (
              <>
                {item.school}
                <span>/</span>
                {project.track}
              </>
            ) : join ? (
              '我也想入驻'
            ) : (
              '团队作品'
            )}
          </div>
          {team ? (
            <>
              <h3>
                {project.name}
                <Image unoptimized src={project.logo} width={190} height={190} alt="" />
              </h3>
              <h4>{item.question}</h4>
              <p>{project.tagline}</p>
              <div className={styles.actions}>
                <button onClick={() => show('story')}>看项目故事　→</button>
                <External to={item.demo}>体验 {item.work}</External>
              </div>
            </>
          ) : join ? (
            <>
              <h3>
                带上你的项目，
                <br />
                聊聊下一步。
              </h3>
              <p>
                可以从一张草图、一个正在试用的原型，或一句用户的反馈讲起。我们想知道，你已经试了什么，下一步想和谁一起做。
              </p>
              <div className={styles.actions}>
                <a href="#contact">联系空间小助手　→</a>
              </div>
            </>
          ) : (
            <>
              <h3>{item.work}</h3>
              {item.story.map((part) => (
                <section key={part.title}>
                  <h4>{part.title}</h4>
                  <p>{part.text}</p>
                </section>
              ))}
              <div className={styles.actions}>
                <External to={item.demo}>打开演示</External>
                <External to={item.source}>开源项目</External>
              </div>
            </>
          )}
        </div>
        {join ? (
          <section className={styles.example}>
            <div>
              以 {project.name} 举个例子 <small>模拟填写，非团队原话</small>
            </div>
            <ol>
              {questions.map((q, i) => (
                <li key={q}>
                  <h4>{q}</h4>
                  <p>{item.example[i]}</p>
                </li>
              ))}
            </ol>
          </section>
        ) : (
          <figure>
            <Image
              unoptimized
              src={team ? item.portrait : item.workspace}
              width={team ? 611 : 838}
              height={team ? 391 : 320}
              alt={team ? item.caption : item.work + ' 论文阅读界面'}
            />
            <figcaption>
              <span>{team ? item.caption : item.annotation}</span>
              {team ? (
                <External to={item.article}>{item.credit}</External>
              ) : (
                <External to={item.demo}>{item.work}</External>
              )}
            </figcaption>
          </figure>
        )}
      </div>
      <footer className={styles.foot}>
        {team ? (
          <>
            {event && (
              <>
                <span>在 DELTA SPACE</span>
                <button onClick={() => open(<EventStory event={event} />)}>
                  {eventDay(event).replaceAll('-', '.')}　{item.eventLine}
                </button>
              </>
            )}
            <External to={item.team}>认识团队</External>
            {next && <button onClick={next}>下一个项目 →</button>}
          </>
        ) : join ? (
          <>
            <span>带项目来聊聊</span>
            <div>把这三段介绍和作品链接发给空间小助手</div>
          </>
        ) : (
          <>
            <span>继续了解</span>
            <External to={item.article}>团队采访</External>
            <External to={item.more}>其他作品</External>
            <button onClick={() => show('join')}>带你的项目来聊聊　→</button>
          </>
        )}
      </footer>
    </article>
  );
}
