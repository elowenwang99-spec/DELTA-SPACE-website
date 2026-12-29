"use client";
import { GateArt } from "./gate-art";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef, type ReactNode } from "react";
import type { Explore, EventItem } from "@/lib/content/schema";
import { Agenda } from "./agenda";
import {useEvents} from "./event-view";
import { Institution, StoryMotion, Titles } from "./story";
import { storyType } from "./story-type";
const brands = [
  ["MARTINI", "三角特调", "开放分享与社交活动系列"],
  ["BITES", "三角饭团", "小范围闭门研讨活动系列"],
  ["BUILD", "三角工坊", "实践与创造活动系列"],
  ["DRIVE", "三角引擎", "成员与项目成长支持系列"],
];
const collections = [
  ["四个 Delta 系列", "三大主题 IP", "常态化活动"],
  [
    ["迭代研究所","前沿研究 · 学科交叉 · AI for Science","一个好的研究问题是怎么被发现的？和不同学科的研究者一起，走近科学研究正在发生的现场。"],
    ["迭代游乐园","游戏 · 创造力","我们研究游戏，也自己做游戏。从校园解谜到游戏创作，探索游戏与创造力的关系。"],
    ["迭代合伙人","创业 · 商业 · 产业","和创业者、投资人和产业伙伴一起，讨论企业如何经营，市场中还有哪些值得探索的机会。"]
  ],
  [
    ["DELTA SPACE 小酒馆","思想交流","聚焦人文社科、哲学思辨与技术变革下的社会议题。"],
    ["爆米花客厅","开放讨论","每隔 2—3 周，邀请 8—10 位怀有共同好奇心的年轻人，讨论前沿产品、技术探索与创意议题。"],
    ["DELTA BITES · 内邀","小范围闭门研讨","没有固定的主讲人，也没有台上台下。大家围绕同一个问题，交流各自的观察与判断。"]
  ]
] as const;
const posters = ['/studio/regular-bar','/studio/regular-popcorn','/studio/regular-bites'];
const ipArt = ['/studio/ip-research.png','/studio/ip-play.png','/studio/ip-partners.png'];
const nav = [
  ["home", "首页"],
  ["space", "关于空间"],
  ["events", "活动"],
];
function tour(){window.open("https://delta-space-real.ai-business953234.chatgpt.site","_blank","noopener,noreferrer")}
function BrandDetail({
  brand,
  events,
}: {
  brand: string[];
  events: EventItem[];
}) {
  const [title, name, text] = brand;
  const list = useEvents(events).events.filter((e) => !e.slotOnly&&e.category === "DELTA " + title);
  return (
    <>
      <Image
        src={"/studio/" + title + ".webp"}
        alt={name}
        width={420}
        height={298}
      />
      <h3>
        DELTA {title} · {name}
      </h3>
      <p>{text}</p>
      {list.map((e) => (
        <details key={e.id}>
          <summary>
            <small>
              {e.startAt.slice(0, 10)} {e.isDemo ? "示例" : ""}{" "}
              {e.status === "cancelled" ? "已取消" : ""}
            </small>
            <br />
            {e.title}
          </summary>
          <p>{e.summary}</p>
          <Link href={"/events/" + e.id}>查看详情 ↗</Link>
        </details>
      ))}
      <a href="#calendar">活动日历 ↗</a>
    </>
  );
}
function Events({
  open,
  events,
}: {
  open: (body: ReactNode) => void;
  events: EventItem[];
}) {
  const [turn,set]=useState(0);const index=((turn%4)+4)%4;
  const [en, cn, desc] = brands[index];
  const start = useRef(0);
  function move(n: number) {
    set(i=>i+n);
  }
  function details(i: number) {
    open(<BrandDetail brand={brands[i]} events={events} />);
  }
  return (
    <div className="ds-events">
      <div className="ds-links">
        <a href="#contact">＋ 我想办活动</a>
        <a href="#series">活动系列 ↗</a>
        <a href="#calendar">活动日历 ↗</a>
      </div>
      <h2>DELTA SPACE Events</h2>
      <div
        className="ds-reel" onPointerDown={e=>{start.current=e.clientX}} onPointerUp={e=>{if(e.pointerType==="mouse"&&Math.abs(start.current-e.clientX)>40){move(Math.sign(start.current-e.clientX));start.current=-9999}}}
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = start.current - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 45) move(Math.sign(dx));
        }}
      >
        {[-2,-1,0,1,2].map(pos => {
          const i = turn + pos;
          const brandIndex = (index + pos + brands.length) % brands.length;
          const [name,title] = brands[brandIndex];
          return (
            <button
              key={i} aria-hidden={Math.abs(pos)>1} data-pos={Math.abs(pos)>1?2:pos} style={{transform:"translateX("+(-50+pos*101)+"%) scale("+(pos?0.85:1)+")"}}
              tabIndex={Math.abs(pos)>1 ? -1 : 0}
              onClick={()=>{if(start.current===-9999){start.current=0;return} if(pos)move(pos);else details(brandIndex)}}
            >
              <Image
                src={"/studio/" + name + ".webp"}
                alt={title}
                width={600}
                height={424}
              />
            </button>
          );
        })}
      </div>
      <div className="ds-controls">
        <button aria-label="上一品牌" onClick={() => move(-1)}>
          ←
        </button>
        <div aria-live="polite">
          DELTA {en} · {cn}
          <p>{desc}</p>
          <small>0{index + 1}　/　04</small>
        </div>
        <button aria-label="下一品牌" onClick={() => move(1)}>
          →
        </button>
      </div>
    </div>
  );
}
type Props = Pick<Explore, "partners"> & {
  events: EventItem[];

  contact: string | null;
};
export default function Showcase({

  partners,
  events:initial,
  contact,
}: Props) {
  const {events,sync}=useEvents(initial);
  const [collection, choose] = useState(0);
  const [active, setActive] = useState("home");
  const [body, setBody] = useState<ReactNode>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  function open(content: ReactNode) {
    setBody(content);
    dialog.current?.showModal();
  }
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          e.target.classList.toggle("in-view", e.isIntersecting);
          if (e.isIntersecting)
            setActive(e.target.getAttribute("data-chapter") || "home");
        }),
      { rootMargin: "-35% 0px -35%" },
    );
    document.querySelectorAll(".ds-screen").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  function screen(
    id: string,
    chapter: string,
    content: ReactNode,
    next?: string,
    label = "继续",
  ) {
    return (
      <section id={id} className="ds-screen" data-chapter={chapter}>
        <div className="ds-stage">
          {id === "gate" && <GateArt />}
          {id in storyType && (
            <Titles
              id={id as keyof typeof storyType}
              tour={tour}
            />
          )}
          <div className="ds-inner">{content}</div>
          {next && (
            <a className="ds-next" href={"#" + next}>
              {id in storyType ? "了解我们" : label}　↓
            </a>
          )}
        </div>
      </section>
    );
  }
  const logo = (
    <Image
      unoptimized
      src="/studio/logo.svg"
      alt="DELTA SPACE"
      width={811}
      height={318}
      priority
    />
  );
  return (
    <div className="ds">
      <link
        rel="preload"
        href="/studio/light.webp"
        as="image"
        fetchPriority="high"
      />
      <link
        rel="preload"
        href="/studio/round.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
      <StoryMotion />

      <div className="ds-top">
        <a href="#home">{logo}</a>
        {nav.map(([id, name]) => (
          <a
            key={id}
            aria-current={active === id ? "location" : undefined}
            href={"#" + id}
          >
            {name}
          </a>
        ))}
        <a href="#contact">联系我们 ↗</a>
      </div>
      {screen(
        "home",
        "home",
        <div className="ds-center">
          {logo}
          <h1>让每个年轻人找到自己的增量</h1>
          <div className="ds-links">
            <a href="#space">探索空间</a>
            <a href="#events">近期活动 ↗</a>
          </div>
        </div>,
        "space",
        "杭州 · 浙江大学紫金港校区旁",
      )}
      {screen(
        "space",
        "space",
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
            <button onClick={tour}>空间导览 ↗</button>
          </div>
          <button
            className="ds-model"
            aria-label="打开微缩模型"
            onClick={tour}
          >
            <Image
              src="/studio/model.webp"
              width={850}
              height={734}
              alt="迭代空间微缩模型"
            />
          </button>
        </div>,
        "gate",
        "了解我们",
      )}
      {screen(
        "gate",
        "space",
        <div className="ds-split">
          <div>
            <small>在校门口，让 Δ 持续发生</small>
            <h2>向内</h2>课堂、实验室、社团与校园生活
            <p>
              你可以带着问题、草图、作品、技术成果或者一个刚刚做出来的
              Demo，与更多人讨论。
            </p>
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
        "delta",
        "在校门口，让 Δ 持续发生",
      )}
      {screen(
        "delta",
        "space",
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
        "potential",
      )}
      {screen(
        "potential",
        "space",
        <div className="ds-split">
          <div className="mobile-art" />
          <div>
            <h2>
              你可以从一个
              <br />
              还说不清的想法开始
            </h2>
            <p>
              你可以做出原型、组织小规模测试、发起共创活动，也可以参与工作坊、黑客松、路演或
              Office Hour。
            </p>
            <a href="#events">参与活动 ↗</a>
          </div>
        </div>,
        "founders",
      )}
      {screen(
        "founders",
        "space",
        <div className="ds-center">
          <small>发起方</small>
          <Institution kind="capital" />
          {logo}
          <small>联合运营</small>
          <Institution kind="lab" />
          <Institution kind="dx" />
        </div>,
        "unfinished",
      )}
      {screen(
        "unfinished",
        "space",
        <div className="ds-center">
          这个空间，或许永远<h2>尚未完成</h2>
          <p>
            真正让它趋于完整的，是持续来到这里的人，是被提出的问题，
            <br />
            是被做出来的作品，是一次次发生的讨论，以及人与人之间逐渐建立的信任。
          </p>
          <div className="ds-links">
            <a href="#events">参与活动 ↗</a>
            <a href="#contact">联系我们 ↗</a>
          </div>
        </div>,
        "events",
      )}
      {screen("events", "events", <Events open={open} events={events} />)}
      {screen(
        "series",
        "events",
        <>
          <div className="series-tabs">{collections[0].map((name,i)=><button key={name} aria-pressed={collection===i} onClick={()=>choose(i)}>{name}</button>)}</div>
          {collection ? <div className={collection===2?"series-text regular":"series-text"}>{collections[collection===1?1:2].map(([name,tag,text],i)=><article key={name}>
              {collection===2 ? <button className="ip-art" aria-label={"放大查看"+name} onClick={()=>open(<><Image className="poster-full" unoptimized src={posters[i]+".png"} alt={name} width={i===2?2400:2000} height={i===2?3200:2438}/><h3>{name}</h3><p>{text}</p></>)}><Image unoptimized src={posters[i]+".webp"} width={i===2?675:738} height={900} alt={name}/></button> : <button className="ip-art" aria-label={'放大查看'+name} onClick={()=>open(<><Image className="ip-full" unoptimized src={ipArt[i]} alt={name} width={619} height={263}/><h3>{name}</h3><p>{text}</p></>)}>
                <Image unoptimized src={ipArt[i]} width={619} height={263} alt={name} />
              </button>}
              <small>0{i+1}　/　{tag}</small><h3>{name}</h3><p>{text}</p></article>)}</div> : (
          <div className="ds-brands">
            {brands.map(([en, cn, desc]) => (
              <button
                key={en}
                onClick={() =>
                  open(<BrandDetail brand={[en, cn, desc]} events={events} />)
                }
              >
                <Image
                  width={360}
                  height={255}
                  src={"/studio/" + en + ".webp"}
                  alt={en}
                />
                {cn}
                <p>{desc}</p>
              </button>
            ))}
          </div>)}

        </>,
        "calendar",
        "活动日历",
      )}
      {screen(
        "calendar",
        "events",
        <Agenda sync={sync} events={events} />,
        "partners",
        "合作伙伴",
      )}
      {screen(
        "partners",
        "partners",
        <div>
          <h2>合作伙伴</h2>
          <div className="ds-wall">
            {partners.map((p) => (
              <div key={p.id}>
                <Image
                  unoptimized
                  width={220}
                  height={78}
                  src={p.logo}
                  alt={p.name}
                />
                {p.id === "p9"
                  ? "国科长三角资本"
                  : p.id === "p10"
                    ? "Delta X"
                    : p.name}
              </div>
            ))}
          </div>
        </div>,
        "contact",
        "联系我们",
      )}
      {screen(
        "contact",
        "contact",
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
                      <p>内容合作｜加入 DELTA SPACE 发起的活动</p>
                      <p>联合共创｜与 DELTA SPACE 共同发起活动</p>
                      <p>活动协办｜在 DELTA SPACE 落地活动</p>
                      <p>
                        请添加小助手，告诉我们活动主题、希望举办的时间和预计参与人数。
                      </p>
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
              <a href="#calendar">参与活动 ↗</a>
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
        "home",
        "返回首页",
      )}
      <dialog
        aria-label="详情"
        ref={dialog}
        onClick={(e) => {
          if (
            e.target === dialog.current ||
            (e.target as HTMLElement).closest("a")
          )
            dialog.current?.close();
        }}
      >
        <div>
          <button
            aria-label="关闭"
            className="ds-close"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          {body}
        </div>
      </dialog>
    </div>
  );
}
