"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef, type ReactNode } from "react";
import type { Explore, EventItem, ProjectItem } from "@/lib/content/schema";
import { Agenda } from "./agenda";
import { LiquidIntro } from "./liquid-intro";
import { Institution, StoryMotion, Titles } from "./story";
import { storyType } from "./story-type";
const brands = [
  ["MARTINI", "三角特调", "思想碰撞与前沿雷达"],
  ["BITES", "三角饭团", "小规模闭门深度研讨"],
  ["BUILD", "三角工坊", "脑洞大开的创造力实验"],
  ["DRIVE", "三角引擎", "创业与职业赋能"],
];
const nav = [
  ["home", "首页"],
  ["space", "关于空间"],
  ["events", "活动"],
  ["projects", "项目"],
];
const guide = [
  [
    "路演区",
    "落地窗旁的木质方凳和阶梯座位，可以随活动调整。这里适合分享、路演和工作坊。",
  ],
  ["大会议室", "前台后方的橙黄色会议室，配有长桌和显示屏，适合项目讨论。"],
  ["共享工位", "沿窗的开放办公区设有带软隔断的工位，适合独立工作或小组协作。"],
  ["茶歇区", "从路演区沿走廊向里，吧台和沙发之间可以继续刚才的讨论。"],
  ["独立办公室", "沿走廊两侧分布的独立房间，为团队留出专注工作的空间。"],
];
function Tour() {
  const [i, set] = useState(0);
  return (
    <>
      <h2>空间导览</h2>
      <div className="ds-map">
        <Image
          src="/studio/model.webp"
          alt="空间模型"
          width={640}
          height={550}
        />
      </div>
      <div className="ds-links">
        {guide.map(([name], j) => (
          <button key={name} aria-pressed={i === j} onClick={() => set(j)}>
            {name}
          </button>
        ))}
      </div>
      <p>{guide[i][1]}</p>
      <Link href="/world">进入互动空间 ↗</Link>
    </>
  );
}
function BrandDetail({
  brand,
  events,
}: {
  brand: string[];
  events: EventItem[];
}) {
  const [title, name, text] = brand;
  const list = events.filter((e) => e.category === "DELTA " + title);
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
  const [index, set] = useState(0);
  const [en, cn, desc] = brands[index];
  const start = useRef(0);
  function move(n: number) {
    set((i) => (i + n + 4) % 4);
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
        className="ds-reel"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = start.current - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 45) move(Math.sign(dx));
        }}
      >
        {brands.map(([name, title], i) => {
          const pos = ((i - index + 5) % 4) - 1;
          return (
            <button
              key={name}
              data-pos={pos}
              tabIndex={pos === 2 ? -1 : 0}
              onClick={() => (pos ? set(i) : details(i))}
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
type Props = Pick<Explore, "partners" | "members"> & {
  events: EventItem[];
  projects: ProjectItem[];
  contact: string | null;
};
export default function Showcase({
  members,
  partners,
  events,
  projects,
  contact,
}: Props) {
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
          {id in storyType && (
            <Titles
              id={id as keyof typeof storyType}
              tour={() => open(<Tour />)}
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
      <LiquidIntro />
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
            <button onClick={() => open(<Tour />)}>空间导览 ↗</button>
          </div>
          <button
            className="ds-model"
            aria-label="打开微缩模型"
            onClick={() => open(<Tour />)}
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
          <h2>活动系列</h2>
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
          </div>
          <button
            className="ds-theme"
            onClick={() =>
              open(
                <>
                  <small>主题系列 · 示例</small>
                  <h2>从想法到原型</h2>
                  <p>三角特调 × 三角工坊</p>
                  在交流中澄清问题，在行动中找到伙伴，在真实场景中获得反馈。
                </>,
              )
            }
          >
            主题系列　　从想法到原型　<small>示例 ↗</small>
          </button>
        </>,
        "calendar",
        "活动日历",
      )}
      {screen(
        "calendar",
        "events",
        <Agenda events={events} />,
        "projects",
        "项目",
      )}
      {screen(
        "projects",
        "projects",
        <>
          <h3>创业项目</h3>
          {projects.map((p) => (
            <div key={p.id} className="ds-split">
              <div>
                <small>
                  {p.track} {p.isDemo ? " · 展示示例" : ""}
                </small>
                <h2>{p.name}</h2>
                <p>{p.tagline}</p>
              </div>
              <div className="ds-sound">
                {[36, 67, 100, 74, 50, 30].map((h) => (
                  <i key={h} style={{ height: h + "%" }} />
                ))}
              </div>
            </div>
          ))}
        </>,
        "partners",
        "合作伙伴",
      )}
      {screen(
        "partners",
        "partners",
        <div className="ds-community">
          <div className="ds-center" id="group">
            <h2>Delta Group</h2>
            <div className="ds-people">
              {members.map((m, i) => (
                <button
                  key={m.id}
                  aria-label={"认识成员 " + (i + 1)}
                  onClick={() =>
                    open(
                      <div className="ds-center">
                        <Image
                          unoptimized
                          style={{
                            maskImage: /^\/media\/team\d+\.webp$/.test(
                              m.portrait,
                            )
                              ? "url(" +
                                m.portrait
                                  .replace("/media/", "/studio/")
                                  .replace(".webp", ".svg") +
                                ")"
                              : undefined,
                            maskSize: "100% 100%",
                          }}
                          src={m.portrait}
                          width={240}
                          height={240}
                          alt=""
                        />
                        <h2>
                          {m.nickname ||
                            "Delta Group · " + String(i + 1).padStart(2, "0")}
                        </h2>
                        {m.isDemo && <small>示例</small>}
                        <p>{m.role || "空间运营团队"}</p>
                        {m.interests}
                        <p>
                          {m.quote || (!m.nickname ? "个人简介待补充" : "")}
                        </p>
                      </div>,
                    )
                  }
                >
                  <Image
                    unoptimized
                    style={{
                      maskImage: /^\/media\/team\d+\.webp$/.test(m.portrait)
                        ? "url(" +
                          m.portrait
                            .replace("/media/", "/studio/")
                            .replace(".webp", ".svg") +
                          ")"
                        : undefined,
                      maskSize: "100% 100%",
                    }}
                    src={m.portrait}
                    width={252}
                    height={252}
                    alt=""
                  />
                </button>
              ))}
            </div>
            <p>点击人物，认识一下 ↗</p>
          </div>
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
