import { Encounter, conversations, objects } from './encounter';
import { collect } from '@/lib/storage';
import { Bag, Machine, Camera } from '@/components/collect';
import Link from 'next/link';
import { loop, playCue } from '@/lib/audio';
import { useState, useRef, useEffect } from 'react';
import { Lightbulb, DoorOpen, Map, Backpack, Settings, BookOpen } from 'lucide-react';
import { rooms, scene, sprite, type Spot } from '@/lib/rooms';
import { save, read } from '@/lib/storage';
function clamp(i: number, x: number) {
  return Math.min(rooms[i].max, Math.max(rooms[i].min, x));
}
function initial() {
  if (new URLSearchParams(location.search).get('focus') === 'gacha') return { i: 0, x: 81 };
  const [i, x] = (read('position') || '0,50').split(',').map(Number);
  return rooms[i] && Number.isFinite(x) ? { i, x: clamp(i, x) } : { i: 0, x: 50 };
}
export default function World({ avatar, change }: { avatar: number; change: () => void }) {
  const [{ i, x }, position] = useState(initial),
    [panel, open] = useState(() =>
      new URLSearchParams(location.search).get('focus') === 'gacha' ? '扭蛋' : '',
    ),
    [frame, step] = useState(0),
    [flip, turn] = useState(false);
  const [dim, dimLights] = useState(false);
  const [goal, aim] = useState<number | null>(null);
  const [prefs, setPrefs] = useState(() => ['音乐', '音效'].filter((k) => read(k) === '1'));
  useEffect(loop, []);
  useEffect(() => collect('建筑:' + rooms[i].key), [i]);
  const r = rooms[i],
    dialog = useRef<HTMLDialogElement>(null),
    timer = useRef(0),
    at = useRef(x);
  function lights() {
    playCue('tap');
    dimLights((v) => !v);
  }
  function stop() {
    window.clearInterval(timer.current);
    step(0);
    aim(null);
  }
  function place(room: number, p: number) {
    at.current = p;
    position({ i: room, x: p });
    save('position', room + ',' + p);
  }
  function visit(room: number) {
    stop();
    place(room, clamp(room, 50));
    open('');
  }
  function show(name: string) {
    stop();
    playCue('tap');
    open(name);
  }
  function walk(to: number, target = '') {
    stop();
    const end = clamp(i, to);
    aim(end);
    turn(end > at.current);
    let t = 0;
    timer.current = window.setInterval(() => {
      const d = end - at.current;
      if (Math.abs(d) < 1.5 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        stop();
        place(i, end);
        if (target.startsWith('/')) location.assign(target);
        else if (target) {
          if (/^\d$/.test(target)) visit(+target);
          else show(target);
        }
        return;
      }
      place(i, at.current + Math.sign(d) * 1.5);
      step(1 + (Math.floor(t++ / 4) % 2));
    }, 32);
  }
  function interact([a, , , target]: Spot) {
    walk(a, target);
  }
  useEffect(() => () => window.clearInterval(timer.current), []);
  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (panel || e.altKey || e.ctrlKey || e.metaKey) return;
      const key = e.key.toLowerCase();
      if (['a', 'arrowleft', 's', 'arrowdown', 'd', 'arrowright', 'w', 'arrowup'].includes(key)) {
        e.preventDefault();
        walk(at.current + (['a', 'arrowleft', 's', 'arrowdown'].includes(key) ? -6 : 6));
      }
      if (key === 'e')
        interact([...r.spots].sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x))[0]);
    }
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  });
  return (
    <div className="viewport">
      <div
        className="room"
        data-dim={dim}
        data-paused={!!panel}
        style={
          { backgroundImage: 'url(' + scene(i) + ')', '--focus': x + '%' } as React.CSSProperties
        }
        onClick={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          walk((100 * (e.clientX - b.left)) / b.width);
        }}
      >
        <div
          aria-hidden
          className="ceiling"
          onClick={(e) => {
            e.stopPropagation();
            lights();
          }}
        />
        <Encounter key={i} room={i} avatar={avatar} talk={() => show('偶遇')} />
        {objects[i].map(([l, t, w, h], j) => (
          <div
            key={j}
            aria-hidden
            className="object"
            style={{ left: l + '%', top: t + '%', width: w + '%', height: h + '%' }}
            onClick={(e) => {
              e.stopPropagation();
              interact(r.spots[j]);
            }}
          />
        ))}
        {goal !== null && <i className="waypoint" style={{ left: goal + '%' }} />}
        {r.spots.map((s) => (
          <div
            className="hot"
            data-active={goal === clamp(i, s[0]) && goal !== null}
            key={s[2]}
            style={{ left: s[0] + '%', top: s[1] + '%' }}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                interact(s);
              }}
            >
              {s[2]}
            </button>
          </div>
        ))}
        <div
          className="player"
          data-walking={frame !== 0}
          style={{
            left: x + '%',
            transform: 'translateX(-50%) scaleX(' + (flip && frame ? -1 : 1) + ')',
            backgroundImage: 'url(' + sprite(avatar, frame) + ')',
          }}
        />
      </div>
      <div className="hud">
        <button onClick={() => (i ? visit(0) : show('地图'))}>
          <DoorOpen size={19} />
          {r.name}
          {i ? ' ↩' : ''}
        </button>
        <b />
        <button
          aria-pressed={dim}
          aria-label="调暗灯光"
          title={dim ? '恢复灯光' : '调暗灯光'}
          onClick={lights}
        >
          <Lightbulb size={20} />
        </button>
        {(
          [
            ['地图', Map],
            ['背包', Backpack],
            ['设置', Settings],
            ['目录', BookOpen],
          ] as const
        ).map(([title, Icon]) => (
          <button key={title} aria-label={title} onClick={() => show(title)}>
            <Icon size={21} />
          </button>
        ))}
      </div>
      <div className="dock">
        <button onClick={() => show('偶遇')}>偶遇</button>
        {r.spots.map((s) => (
          <button key={s[2]} onClick={() => interact(s)}>
            {s[2]}
          </button>
        ))}
      </div>
      <div className="hint">点地面走动　·　点人物聊天　·　A / D 行走　E 互动</div>
      <dialog ref={dialog} onCancel={() => open('')}>
        <button className="close" aria-label="关闭" onClick={() => open('')}>
          ×
        </button>
        <h2>{panel}</h2>
        {panel === '偶遇' && (
          <div className="chat">
            <span style={{ backgroundImage: 'url(' + sprite((avatar + i + 1) % 6) + ')' }} />
            <p>{conversations[i][0]}</p>
            <button
              className="primary"
              onClick={() => {
                open('');
                interact(r.spots[i === 0 ? 3 : 0]);
              }}
            >
              {conversations[i][1]}
            </button>
            <button onClick={() => open('')}>再逛逛</button>
          </div>
        )}
        {panel === '相机' && <Camera />}
        {panel === '扭蛋' && <Machine visit={visit} />}
        {panel === '背包' && <Bag visit={visit} />}
        {panel === '设置' &&
          ['音乐', '音效'].map((k) => (
            <button
              key={k}
              aria-pressed={prefs.includes(k)}
              onClick={() => {
                save(k, prefs.includes(k) ? '0' : '1');
                setPrefs(prefs.includes(k) ? prefs.filter((t) => t !== k) : [...prefs, k]);
                playCue('tap');
              }}
            >
              {k} · {prefs.includes(k) ? '开' : '关'}
            </button>
          ))}
        {panel === '地图' &&
          rooms.map((room, j) => (
            <button className="destination" key={j} onClick={() => visit(j)}>
              <span style={{ backgroundImage: 'url(/world/photo' + j + '.webp)' }} />
              <div>
                {room.name}
                {j === i ? ' · 当前位置' : ''}
                <small>{room.use}</small>
              </div>
            </button>
          ))}
        {panel === '前台' && (
          <>
            <h3>今天想找到什么？</h3>
            <p>这里是 DELTA SPACE。随便逛逛，或者我带你去。</p>
            <Link href="/about">了解空间</Link>
            <button onClick={() => visit(1)}>参加活动</button>
            <button onClick={() => visit(2)}>寻找伙伴</button>
            <button onClick={() => visit(4)}>认识团队</button>
            <button onClick={() => open('')}>自己逛逛</button>
          </>
        )}
        {panel === '目录' && (
          <>
            {Object.entries({
              about: '关于空间',
              events: '活动日历',
              team: '运营团队',
              partners: '合作伙伴',
              projects: '创业项目',
              ideas: '新企划',
              albums: '空间胶卷',
              letters: '空间来信',
            }).map(([url, title]) => (
              <a href={'/' + url} key={url}>
                {title}
              </a>
            ))}
            <button onClick={() => show('扭蛋')}>扭蛋机</button>
          </>
        )}
        {panel === '设置' && <button onClick={change}>更换角色</button>}
      </dialog>
    </div>
  );
}
