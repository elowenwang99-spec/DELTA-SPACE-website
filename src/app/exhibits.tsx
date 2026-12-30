import Image from 'next/image';
import { useState, type ReactNode } from 'react';
import type { ProjectItem, Explore, EventItem } from '@/lib/content/schema';
import { eventDay, eventName, scheduled } from '@/lib/content/event-view';
import { EventStory } from './event-book';
import { ProjectFeature } from './project-feature';

// The curves illustrate the sample exchange. There is no recording or microphone.
function Signal({ scene }: { scene: number }) {
  const phase = scene * 1.53;
  return (
    <svg className="echo-signal" viewBox="0 0 760 258" aria-hidden="true">
      <defs>
        <linearGradient id="echo-gradient">
          <stop offset="0" stopColor="#498dff" stopOpacity="0" />
          <stop offset=".16" stopColor="#5796fc" />
          <stop offset=".38" stopColor="#afd9ff" />
          <stop offset=".53" stopColor="#efe0ff" />
          <stop offset=".68" stopColor="#ffc392" />
          <stop offset=".84" stopColor="#fe9557" />
          <stop offset="1" stopColor="#fa7127" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="echo-blue">
          <stop stopColor="#437dff" stopOpacity=".28" />
          <stop offset="1" stopColor="#305672" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="echo-gold">
          <stop stopColor="#ff9554" stopOpacity=".19" />
          <stop offset="1" stopColor="#894124" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="265" cy="124" rx="253" ry="137" fill="url(#echo-blue)" />
      <ellipse cx="508" cy="147" rx="231" ry="120" fill="url(#echo-gold)" />
      <path d="M10 129h740" stroke="url(#echo-gradient)" strokeDasharray="1 6" opacity=".58" />
      {[0, 1, 2].map((layer) => (
        <g key={layer} className="echo-lines" stroke="url(#echo-gradient)" fill="none">
          {Array.from({ length: 18 }, (_, i) => {
            const t = (layer * 18 + i) / 53;
            const u = t * Math.PI * 1.35 + phase;
            const a = 79 * Math.sin(u),
              b = 138 * Math.sin(u + 1.75),
              c = 113 * Math.cos(u - 0.55);
            const d = 68 * Math.sin(u - 1.05),
              e = 51 * Math.cos(u + 1.1);
            const f = (n: number) => Math.round(129 + n);
            return (
              <path
                key={i}
                d={`M0 129 C65 129 90 ${f(d)} 156 ${f(a * 0.46)} S244 ${f(b)} 319 ${f(-a * 0.56)} S414 ${f(-b)} 480 ${f(c * 0.63)} S560 ${f(-c)} 614 ${f(e * 0.56)} S703 129 760 129`}
                strokeWidth={i === 0 ? 1.25 : 0.82}
                strokeOpacity={i === 0 ? '0.94' : (0.24 + 0.27 * Math.sin(t * Math.PI)).toFixed(3)}
              />
            );
          })}
        </g>
      ))}
    </svg>
  );
}

function ProjectSpotlight({ item: p }: { item: ProjectItem }) {
  const [scene, show] = useState(0);
  const sample = p.examples?.[scene];
  return (
    <div className="exhibit-body">
      <div className="exhibit-intro">
        <small>
          {p.track}
          {p.isDemo ? '　/　展示示例' : ''}
        </small>
        <h2>{p.name}</h2>
        <p>{p.tagline}</p>
        {p.examples && (
          <div className="echo-topics" role="group" aria-label="切换讨论片段">
            {p.examples.map((s, i) => (
              <button key={s.topic} aria-pressed={scene === i} onClick={() => show(i)}>
                <span>0{i + 1}</span>
                {s.topic}
                <svg width="20" height="16" viewBox="0 0 20 16" aria-hidden="true">
                  <path d="M1 8h17m-7-6 7 6-7 6" stroke="currentColor" fill="none" />
                </svg>
              </button>
            ))}
          </div>
        )}
      </div>
      {sample ? (
        <div className="echo-demo" aria-live="polite" aria-atomic="true">
          <div className="echo-fragment">
            <span>讨论片段</span>
            <blockquote key={scene}>“{sample.quote}”</blockquote>
          </div>
          <Signal scene={scene} />
          <div className="echo-output">
            <span>继续追问</span>
            <div key={scene} className="echo-question">
              {sample.question}
            </div>
          </div>
        </div>
      ) : (
        <Image
          className="exhibit-logo"
          unoptimized
          alt={p.name}
          src={p.logo}
          width={600}
          height={360}
        />
      )}
    </div>
  );
}

export function Projects({
  projects,
  events,
  open,
}: {
  projects: ProjectItem[];
  events: EventItem[];
  open: (body: ReactNode) => void;
}) {
  const [current, set] = useState(0);
  const selected = projects[current];
  if (selected?.profile)
    return (
      <ProjectFeature
        key={selected.id}
        project={selected}
        profile={selected.profile}
        event={events.find((e) => e.id === selected.profile?.eventId)}
        open={open}
        next={projects.length > 1 ? () => set((current + 1) % projects.length) : undefined}
      />
    );
  return (
    <div className="exhibit">
      <div className="exhibit-head">
        <h3>创业项目</h3>
        {projects.length > 1 && (
          <div className="exhibit-switch">
            <button
              aria-label="上一个项目"
              onClick={() => set((current + projects.length - 1) % projects.length)}
            >
              ←
            </button>
            {current + 1} / {projects.length}
            <button aria-label="下一个项目" onClick={() => set((current + 1) % projects.length)}>
              →
            </button>
          </div>
        )}
        <a href="#contact">带项目来聊聊 ↗</a>
      </div>
      {selected ? (
        <ProjectSpotlight key={selected.id} item={selected} />
      ) : (
        <p>目前没有公开项目。</p>
      )}
    </div>
  );
}

type Partner = Explore['partners'][number];
// Only adapt the dark wall. Keep the published asset unchanged in the profile.
function wallSource(img: HTMLImageElement, id: string) {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return img.src;
  ctx.drawImage(img, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = pixels.data;
  const paper = d[3] === 255 && Math.min(d[0],d[1],d[2]) > 245;
  for (let i=0; i<d.length; i+=4) {
    if (!d[i+3]) continue;
    const high = Math.max(d[i],d[i+1],d[i+2]);
    const low = Math.min(d[i],d[i+1],d[i+2]);
    if (id === 'p38') {
      if (high < 15) d[i+3] = 0;
      continue;
    }
    if (paper && low > 235) d[i+3] = 0;
    else if (high-low < 18 && (paper || high < 96)) {
      if (paper) d[i+3] *= (255-high)/255;
      d[i] = d[i+1] = d[i+2] = 255;
    }
  }
  ctx.putImageData(pixels,0,0);
  return canvas.toDataURL();
}

function PartnerMark({ partner, name, wall=false }: { partner: Partner; name: string; wall?: boolean }) {
  const [source,setSource]=useState(partner.logo);
  const image = (
    <Image
      unoptimized
      src={source}
      onLoad={wall && source === partner.logo ? e=>setSource(wallSource(e.currentTarget,partner.id)) : undefined}
      alt={name}
      width={partner.id === 'p1' ? 440 : 220}
      height={partner.id === 'p1' ? 79 : 82}
    />
  );
  return partner.id === 'p1' ? <div className="tian-mark">{image}</div> : image;
}
const fullNames: Record<string, string> = {
  p9: '国科长三角资本',
  p10: 'Delta X',
  p20: '求是 AI 联盟',
  p42: '浙江大学历史学院数智史学交叉实验室',
};

function PartnerProfile({ partner, events }: { partner: Partner; events: EventItem[] }) {
  const [selected, select] = useState<EventItem>();
  const name = fullNames[partner.id] ?? partner.name;
  const kind =
    partner.id === 'p30' || partner.id === 'p10'
      ? '联合运营方'
      : partner.id === 'p9'
        ? '空间发起方'
        : partner.group;
  // Only use explicitly credited collaborators, never infer a relationship from a title.
  const related = events.filter(
    (e) =>
      !e.isDemo &&
      scheduled(e) &&
      e.partner?.split('、').some((value) => [partner.name, name].includes(value.trim())),
  );
  if (selected)
    return (
      <>
        <button className="ev-back" onClick={() => select(undefined)}>
          ← {name}
        </button>
        <EventStory event={selected} />
      </>
    );
  return (
    <div className="partner-original">
      <small>{kind}</small>
      <h2>{name}</h2>
      <div data-mark={partner.id}>
        <PartnerMark name={name} partner={partner} />
      </div>
      {related.length > 0 && (
        <section className="partner-activities">
          <h3>一起做过的活动</h3>
          {related.map((e) => (
            <button key={e.id} onClick={() => select(e)}>
              <time dateTime={eventDay(e)}>{eventDay(e).replaceAll('-', '.')}</time>
              <span>{eventName(e)}</span>
              <span aria-hidden="true">↗</span>
            </button>
          ))}
        </section>
      )}
      <a href="#contact">联系合作 ↗</a>
    </div>
  );
}

export function Partners({
  partners,
  events,
  open,
}: {
  partners: Partner[];
  events: EventItem[];
  open: (value: ReactNode) => void;
}) {
  return (
    <div className="partner-directory">
      <div className="partner-head">
        <h2>合作伙伴</h2>
      </div>
      <div className="ds-wall">
        {partners.map((p, i) => {
          const name = fullNames[p.id] ?? p.name;
          return (
            <button
              key={p.id}
              data-mark={p.id}
              aria-label={name}
              style={{ animationDelay: Math.min(i * 22, 330) + 'ms' }}
              onClick={() => open(<PartnerProfile partner={p} events={events} />)}
            >
              <PartnerMark wall name={name} partner={p} />
            </button>
          );
        })}
      </div>
      <div className="partner-foot">
        <a href="#contact">联系合作 ↗</a>
      </div>
    </div>
  );
}
