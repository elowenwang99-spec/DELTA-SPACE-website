import Image from 'next/image';
import { EventTicket } from '@/components/events/EventTicket';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { action } from '@/lib/content/action';
import type { EventItem } from '@/lib/content/schema';
import { eventStatusLabels } from '@/lib/content/format';
import { eventDay, eventName, timeLabel, venueLabel } from '@/lib/content/event-view';

export type EventsProps = {
  open: (body: ReactNode) => void;
  events: EventItem[];
};

const padded = (value: number) => String(value).padStart(2, '0');

function useSwipe(move: (direction: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart(e: React.TouchEvent) {
      const t = e.touches[0];
      start.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd(e: React.TouchEvent) {
      const t = e.changedTouches[0];
      if (!start.current || !t) return;
      const x = start.current.x - t.clientX;
      const y = start.current.y - t.clientY;
      start.current = null;
      if (Math.abs(x) > 42 && Math.abs(x) > Math.abs(y) * 1.2) move(Math.sign(x));
    },
    onKeyDown(e: React.KeyboardEvent) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      move(e.key === 'ArrowRight' ? 1 : -1);
    },
  };
}

export function Events({ events, open, dialogOpen }: EventsProps & { dialogOpen: boolean }) {
  const reel = ["ds-20261227-1300","ds-20260916-1830","ds-20261021-1900","ds-20260921-1830","ds-20261126-1400","ds-20261101-1600"].flatMap(id =>
    events.filter(e => e.id === id && e.featured && !e.slotOnly && !e.isDemo &&
      e.status !== 'cancelled' && e.photos.length)
  ).sort((a,b) => Date.parse(b.startAt) - Date.parse(a.startAt));
  const count = reel.length;
  const [index, set] = useState(0);
  const [paused, pause] = useState(false);
  const [hover, setHover] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const contact = useRef<{ x: number; y: number; dragging: boolean } | null>(null);
  const current = index % (count || 1);
  const focus = reel[current];
  const playing = onScreen && count > 1 && !paused && !hover && !dialogOpen;

  useEffect(() => {
    const root = wrap.current;
    if (!root) return;
    let visible = false;
    const sync = () => setOnScreen(visible && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.55;
        sync();
      },
      { threshold: [0, 0.55] },
    );
    observer.observe(root);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  function move(n: number, manual = true) {
    if (count < 2) return;
    if (manual) pause(true);
    set((i) => (i + n + count) % count);
  }

  function release(node: HTMLDivElement) {
    contact.current = null;
    node.removeAttribute('data-drag');
    node.style.removeProperty('--travel');
  }

  return (
    <div
      className="ds-events"
      ref={wrap}
      data-playing={playing}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        move(e.key === 'ArrowLeft' ? -1 : 1);
      }}
    >
      <h2>DELTA SPACE Events</h2>
      {focus && (
        <>
          <div
            className="ds-reel"
            role="group"
            aria-roledescription="轮播"
            aria-label="活动现场回顾"
            onFocus={(e) => {
              if (!dialogOpen && e.target.matches(':focus-visible')) pause(true);
            }}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              contact.current = { x: e.clientX, y: e.clientY, dragging: false };
              setHover(true);
            }}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse') setHover(true);
              const start = contact.current;
              if (!start || !e.isPrimary || count < 2) return;
              const dx = e.clientX - start.x;
              if (!start.dragging) {
                if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - start.y)) return;
                start.dragging = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                e.currentTarget.dataset.drag = 'true';
              }
              e.currentTarget.style.setProperty(
                '--travel',
                Math.max(-130, Math.min(130, dx * 0.64)) + 'px',
              );
            }}
            onPointerLeave={(e) => {
              if (!contact.current?.dragging) {
                setHover(false);
                release(e.currentTarget);
              }
            }}
            onPointerUp={(e) => {
              const start = contact.current;
              if (start?.dragging && Math.abs(e.clientX - start.x) > 40)
                move(e.clientX > start.x ? -1 : 1);
              release(e.currentTarget);
              setHover(false);
            }}
            onPointerCancel={(e) => {
              release(e.currentTarget);
              setHover(false);
            }}
          >
            {reel.map((event, i) => {
              const rel = (i - current + count) % count;
              const pos = rel > count / 2 ? rel - count : rel;
              const hidden = Math.abs(pos) > 1;
              return (
                <button
                  key={event.id}
                  data-pos={Math.max(-2, Math.min(2, pos))}
                  aria-hidden={hidden}
                  tabIndex={hidden ? -1 : 0}
                  aria-label={(pos === 0 ? '查看现场回顾 · ' : '切换到 · ') + eventName(event)}
                  onClick={() =>
                    pos === 0 ? open(<EventStory event={event} photosFirst />) : move(pos)
                  }
                >
                  <Image
                    unoptimized
                    draggable={false}
                    src={event.photos[0] || event.poster || ({'DELTA MARTINI':'/studio/MARTINI.webp','DELTA DRIVE':'/studio/DRIVE.webp','DELTA BUILD':'/studio/BUILD.webp','DELTA BITES':'/studio/BITES.webp'} as Record<string,string>)[event.category||''] || '/studio/light.webp'}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    alt={eventName(event)}
                    width={780}
                    height={520}
                  />
                </button>
              );
            })}
          </div>
          <div className="ds-controls">
            <button disabled={count < 2} aria-label="上一场现场回顾" onClick={() => move(-1)}>
              ←
            </button>
            <div>
              <div className="ev-caption" aria-live={playing ? 'off' : 'polite'}>
                <button
                  className="ev-name"
                  onClick={() => open(<EventStory event={focus} photosFirst />)}
                >
                  <span key={focus.id}>{eventName(focus)} ↗</span>
                </button>
                <p key={focus.id}>
                  {eventDay(focus).replaceAll('-', '.')}　·　
                  {focus.location === 'DELTA SPACE 迭代空间' ? 'DELTA SPACE' : focus.location}
                </p>
              </div>
              <div className="ev-player">
                <small>
                  精选活动　{padded(current + 1)} / {padded(count)}
                </small>
                {count > 1 && (
                  <>
                    <div className="ev-cues" role="group" aria-label="选择现场回顾">
                      {reel.map((item, i) => (
                        <button
                          key={item.id}
                          aria-label={'跳到现场 · ' + eventName(item)}
                          aria-pressed={i === current}
                          onClick={() => move(i - current)}
                        >
                          {i === current && (
                            <i
                              className="ev-clock"
                              onAnimationEnd={() => {
                                if (playing) move(1, false);
                              }}
                            />
                          )}
                        </button>
                      ))}
                    </div>
                    <button
                      className="ev-toggle"
                      aria-label={paused ? '播放轮播' : '暂停轮播'}
                      onClick={() => {
                        pause(!paused);
                        setHover(false);
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        {paused ? (
                          <path d="M3 1 15 8 3 15Z" />
                        ) : (
                          <path d="M3 2h3v12H3zm7 0h3v12h-3z" />
                        )}
                      </svg>
                    </button>
                  </>
                )}
              </div>
            </div>
            <button disabled={count < 2} aria-label="下一场现场回顾" onClick={() => move(1)}>
              →
            </button>
          </div>
        </>
      )}
      <button className="ev-all" onClick={() => open(<EventBook events={events} />)}>
        全部活动　{events.length} ↗
      </button>
    </div>
  );
}

export function EventBook({
  events,
  series,
  initialShelf = false,
}: {
  events: EventItem[];
  series?: string;
  initialShelf?: boolean;
}) {
  const [selected, select] = useState<EventItem | null>(null);
  const [filter, set] = useState('全部');
  const [shelf, showShelf] = useState(initialShelf);
  const heading = shelf ? (series ? series + ' · 收藏票册' : '收藏票册') : (series ?? '全部活动');
  const scroller = useRef<HTMLDivElement>(null);
  const selectedButton = useRef<HTMLButtonElement | null>(null);
  const scrollTop = useRef(0);
  useEffect(() => {
    const dialog = scroller.current?.closest('dialog');
    if (!dialog) return;
    if (selected) {
      dialog.scrollTop = 0;
      scroller.current
        ?.querySelector<HTMLButtonElement>('.ev-back')
        ?.focus({ preventScroll: true });
    } else if (selectedButton.current) {
      dialog.scrollTop = scrollTop.current;
      selectedButton.current.focus({ preventScroll: true });
    }
  }, [selected]);
  const collection = shelf ? events.filter((e) => e.poster) : events;
  const shown = collection.filter(
    (e) =>
      filter === '全部' ||
      (filter === '现场照片' ? !!e.photos.length : eventDay(e).slice(0, 7) === filter),
  );
  const months = Array.from(new Set(collection.map((e) => eventDay(e).slice(0, 7))));
  return (
    <div className="ev-book" ref={scroller}>
      <div hidden={!!selected}>
        <div className="ev-heading">
          <h2>
            {heading} <small>{collection.length}</small>
          </h2>
          <button
            type="button"
            onClick={() => {
              if (!shelf && !shown.some((e) => e.poster)) set('全部');
              showShelf(!shelf);
            }}
          >
            {shelf ? '看列表' : '收藏票册'}
          </button>
        </div>
        <div className="ev-filters">
          {['全部', ...months, ...(events.some((e) => e.photos.length) ? ['现场照片'] : [])].map(
            (f) => (
              <button key={f} aria-pressed={filter === f} onClick={() => set(f)}>
                {months.includes(f)
                  ? months.some((m) => m.slice(0, 4) !== f.slice(0, 4))
                    ? f
                    : Number(f.slice(5)) + ' 月'
                  : f}
              </button>
            ),
          )}
        </div>
        {!shown.length && <p>暂无活动记录</p>}
        <div className={shelf ? 'ev-shelf' : undefined}>
          {shown.map((e) => (
            <button
              className="ev-row"
              key={e.id}
              aria-label={
                shelf
                  ? eventDay(e) + ' · ' + eventName(e) + ' · ' + eventStatusLabels[e.status]
                  : undefined
              }
              onClick={(evt) => {
                selectedButton.current = evt.currentTarget;
                scrollTop.current = evt.currentTarget.closest('dialog')?.scrollTop ?? 0;
                select(e);
              }}
            >
              {shelf && <EventTicket event={e} layout="shelf" />}
              {(!shelf || !e.poster) && (
                <span>
                  <small>
                    {eventDay(e).replaceAll('-', '.')} · {eventStatusLabels[e.status]}
                    {e.photos.length ? ' · ' + e.photos.length + ' 张现场照' : ''}
                  </small>
                  <b>
                    {e.isDemo ? '示例 · ' : ''}
                    {eventName(e)}
                  </b>
                </span>
              )}
              {!shelf && <span aria-hidden="true">↗</span>}
            </button>
          ))}
        </div>
      </div>
      {selected && (
        <>
          <button className="ev-back" onClick={() => select(null)}>
            ← 返回{heading}
          </button>
          <EventStory event={selected} />
        </>
      )}
    </div>
  );
}

function Photos({ event: e }: { event: EventItem }) {
  const [index, set] = useState(0);
  const count = e.photos.length;
  function move(n: number) {
    set((i) => (i + n + count) % count);
  }
  const swipe = useSwipe(move);
  return (
    <div className="ev-album" role="group" aria-label="现场照片" {...swipe}>
      <Image
        unoptimized
        width={1000}
        height={680}
        src={e.photos[index]}
        alt={eventName(e) + ' · 现场照片 ' + (index + 1)}
      />
      {count > 1 && (
        <div>
          <button aria-label="上一张照片" onClick={() => move(-1)}>
            ←
          </button>
          <small aria-live="polite">
            现场照片　{padded(index + 1)} / {padded(count)}
          </small>
          <button aria-label="下一张照片" onClick={() => move(1)}>
            →
          </button>
        </div>
      )}
    </div>
  );
}

export function EventStory({
  event: e,
  photosFirst = false,
}: {
  event: EventItem;
  photosFirst?: boolean;
}) {
  const target = action(e);
  const ticket = <EventTicket event={e} layout="story" />;
  return (
    <article className="ev-story">
      <small>
        {e.isDemo ? '示例 · ' : ''}
        {e.category ?? 'DELTA SPACE'}　/　{eventStatusLabels[e.status]}
      </small>
      <h2>{eventName(e)}</h2>
      <div>
        {timeLabel(e)}
        <br />
        {venueLabel(e)}
      </div>
      {!photosFirst && ticket}
      {e.photos.length > 0 && <Photos event={e} />}
      <p>{e.summary}</p>
      {e.guest && <p>嘉宾　{e.guest}</p>}
      {e.partner && <p>合作方　{e.partner}</p>}
      {e.registration === 'invite' && <p>仅限受邀</p>}
      <div className="ds-links">
        {target.url && (
          <a href={target.url} target="_blank" rel="noreferrer">
            {target.text} ↗
          </a>
        )}
        {(e.articles?.length?e.articles:e.recapUrl?[e.recapUrl]:[]).map((url,i)=><a key={url} href={url} target="_blank" rel="noreferrer">相关推文{(e.articles?.length??0)>1?' '+(i+1):''} ↗</a>)}
        {e.liveUrl && (
          <a href={e.liveUrl} target="_blank" rel="noreferrer">
            现场相册 ↗
          </a>
        )}
      </div>
      {photosFirst && ticket}
    </article>
  );
}
