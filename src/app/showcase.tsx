'use client';
import Image from 'next/image';
import { useState, useRef, type ReactNode } from 'react';
import type { Explore, EventItem, GuideEntry, ProjectItem } from '@/lib/content/schema';
import { Projects, Partners } from './exhibits';
import { useEvents } from './event-view';
import { Agenda } from './agenda';
import { Institution, StoryMotion, Titles, tourUrl, simulatorUrl } from './story';
import { storyType } from './story-type';
import { Events } from './event-book';
import { EventGuide } from './event-guide';
const nav = [
  ['home', '首页'],
  ['space', '关于空间'],
  ['events', '活动'],
  ['projects', '项目'],
  ['partners', '合作伙伴'],
];
type Props = Pick<Explore, 'partners'> & {
  events: EventItem[];
  guide: GuideEntry[];
  projects: ProjectItem[];
  contact: string | null;
};
export default function Showcase({ partners, events: initial, guide, projects, contact }: Props) {
  const { events: schedule, sync } = useEvents(initial);
  const events = schedule.filter((event) => !event.slotOnly);
  const [active, setActive] = useState('home');
  const [body, setBody] = useState<ReactNode>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  function open(content: ReactNode) {
    setBody(content);
    dialog.current?.showModal();
  }
  function screen(id: string, chapter: string, content: ReactNode, next?: string, label?: string) {
    return (
      <section
        id={id}
        className="ds-screen"
        data-page={chapter !== 'home' && chapter !== 'space' ? '' : undefined}
        data-chapter={chapter}
        tabIndex={-1}
      >
        <div className="ds-stage">
          {id in storyType && <Titles id={id as keyof typeof storyType} />}
          <div className="ds-inner">{content}</div>
          {next && (
            <a className="ds-next" href={'#' + next}>
              {label}　{next === 'space' || next === 'gate' ? '↓' : '↗'}
            </a>
          )}
        </div>
      </section>
    );
  }
  const logo = (
    <Image unoptimized src="/studio/logo.svg" alt="DELTA SPACE" width={811} height={318} priority />
  );
  return (
    <div className="ds">
      <link rel="preload" href="/studio/light.webp" as="image" fetchPriority="high" />
      <link
        rel="preload"
        href="/studio/flow/round-vf.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
      <link rel="preload" href="/studio/flow/current.webp" as="image" />
      <link rel="preload" href="/studio/model.webp" as="image" />
      <StoryMotion onChapter={setActive} />
      <div className="ds-top">
        <a href="#home">{logo}</a>
        {nav.map(([id, name]) => (
          <a key={id} aria-current={active === id ? 'location' : undefined} href={id === 'events' ? '#series' : '#' + id}>
            {name}
          </a>
        ))}
        <a href="#contact">联系我们 ↗</a>
      </div>
      {screen(
        'home',
        'home',
        <div className="ds-center">
          {logo}
          <h1>让每个年轻人找到自己的增量</h1>
          <div className="ds-links">
            <a href="#space">探索空间</a>
            <a href="#series">近期活动 ↗</a>
          </div>
        </div>,
        'space',
        '杭州 · 浙江大学紫金港校区旁',
      )}
      {screen(
        'space',
        'space',
        <div className="ds-split">
          <div>
            <small>DELTA SPACE</small>
            <h2>
              浙大校门口的
              <br />
              年轻人原生创新空间
            </h2>
            <p>
              为一切有想法并愿意行动的年轻人创造可能。
              <br />
              只要你愿意开始认真解决一个问题，这里就有你的一席之地。
            </p>
            <div className="ds-links space-links">
              <a href={tourUrl}>空间导览 ↗</a>
              <a href={simulatorUrl} target="_blank" rel="noopener noreferrer">
                DELTA SPACE 模拟器 ↗
              </a>
            </div>
          </div>
          <a className="ds-model" aria-label="进入 3D 漫游" href={tourUrl}>
            <Image src="/studio/model.webp" width={850} height={734} alt="迭代空间微缩模型" />
          </a>
        </div>,
        'gate',
        '了解我们',
      )}
      {screen(
        'gate',
        'space',
        <div className="ds-split">
          <div>
            <small>在校门口，让 Δ 持续发生</small>
            <h2>向内</h2>课堂、实验室、社团与校园生活
            <p>你可以带着问题、草图、作品、技术成果或者一个刚刚做出来的 Demo，与更多人讨论。</p>
          </div>
          <div>
            <h2>向外</h2>用户、产业、市场与真实世界
            <p>
              一个 Demo 可以被用户使用，
              <br />
              一项技术可以进入产业场景。
            </p>
          </div>
        </div>,
      )}
      {screen(
        'delta',
        'space',
        <div className="ds-split">
          <div>
            <h2>
              来这里，
              <br />
              找到你的 Delta
            </h2>
            <p>在数学中，Δ 代表变化量。</p>
            <p>
              对创新，商业模式友好的渐进式创新。
              <br />
              对个体，在真实试错中累积确定的增量。
            </p>
          </div>
          <div className="mobile-art" />
        </div>,
      )}
      {screen(
        'potential',
        'space',
        <div className="ds-split">
          <div className="mobile-art" />
          <div>
            <h2>
              你可以从一个
              <br />
              还说不清的想法开始
            </h2>
            <p>
              你可以做出原型、组织小规模测试、发起共创活动，也可以参与工作坊、黑客松、路演或 Office
              Hour。
            </p>
            <a href="#series">参与活动 ↗</a>
          </div>
        </div>,
      )}
      {screen(
        'founders',
        'space',
        <div className="ds-center">
          <small>发起方</small>
          <Institution kind="capital" />
          {logo}
          <small>联合运营</small>
          <Institution kind="lab" />
          <Institution kind="dx" />
        </div>,
      )}
      {screen(
        'unfinished',
        'space',
        <div className="ds-center">
          这个空间，或许永远<h2>尚未完成</h2>
          <p>
            真正让它趋于完整的，是持续来到这里的人，是被提出的问题，
            <br />
            是被做出来的作品，是一次次发生的讨论，以及人与人之间逐渐建立的信任。
          </p>
          <div className="ds-links">
            <a href="#series">参与活动 ↗</a>
            <a href="#contact">联系我们 ↗</a>
          </div>
        </div>,
      )}
      {screen('series', 'events', <EventGuide entries={guide} events={events} open={open} />)}
      {screen('events', 'events', <Events open={open} events={events} dialogOpen={!!body} />)}
      {screen(
        'calendar',
        'events',
        <Agenda events={events} schedule={schedule} sync={sync} open={open} />,
        'projects',
        '项目',
      )}
      {screen('projects', 'projects', <Projects projects={projects} />)}
      {screen('partners', 'partners', <Partners partners={partners} />)}
      {screen(
        'contact',
        'contact',
        <div className="ds-split">
          <div>
            <h2>你也可以与我们一起</h2>
            <p>
              发起一场活动，提出一道命题，
              <br />
              开放一批用户，支持一个项目，
              <br />
              或者只是认真听完一个还不成熟的想法。
            </p>
            <div className="ds-links">
              <button
                onClick={() =>
                  open(
                    <>
                      <h2>我想办活动</h2>
                      <p>请添加小助手，告诉我们活动主题、希望举办的时间和预计参与人数。</p>
                      <Image
                        unoptimized
                        src="/studio/assistant.jpg"
                        width={182}
                        height={182}
                        alt="小助手二维码"
                      />
                    </>,
                  )
                }
              >
                我想办活动 ↗
              </button>
              <button
                onClick={() =>
                  open(
                    <>
                      <h2>项目入驻咨询</h2>
                      <p>扫码添加空间小助手，聊聊你的项目想为谁解决什么问题、目前做到了哪一步，以及希望获得哪些支持。</p>
                      <p>如果已有作品或原型，也可以一起发来。</p>
                      <Image
                        unoptimized
                        src="/studio/assistant.jpg"
                        width={182}
                        height={182}
                        alt="小助手二维码"
                      />
                    </>,
                  )
                }
              >
                我想入驻项目 ↗
              </button>
            </div>
          </div>
          <div className="ds-center">
            <h3>联系合作</h3>
            <div className="ds-codes">
              <div>
                <Image
                  unoptimized
                  src="/studio/account.jpg"
                  width={190}
                  height={190}
                  alt="公众号二维码"
                />
                <p>关注公众号</p>
              </div>
              <div>
                <Image
                  unoptimized
                  src="/studio/assistant.jpg"
                  width={190}
                  height={190}
                  alt="小助手二维码"
                />
                <p>添加小助手</p>
              </div>
            </div>
            {contact && <a href={contact}>联系小助手 ↗</a>}
          </div>
        </div>,
        'home',
        '返回首页',
      )}
      <dialog
        aria-label="详情"
        onClose={() => setBody(null)}
        ref={dialog}
        onClick={(e) => {
          if (
            e.target === dialog.current ||
            (e.target as HTMLElement).closest('a:not([download]):not([target="_blank"])')
          )
            dialog.current?.close();
        }}
      >
        <div>
          <button aria-label="关闭" className="ds-close" onClick={() => dialog.current?.close()}>
            ×
          </button>
          {body}
        </div>
      </dialog>
    </div>
  );
}
