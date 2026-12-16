'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { sprite, scene } from '@/lib/rooms';
import { read, save } from '@/lib/storage';
import World from './world';
import { Dice5, ArrowRight, MapPin } from 'lucide-react';
import './world.css';
const names = ['阿澈', '橙子', '小禾', '七七', '栗子', '星野'];
export default function Home() {
  const [v, pick] = useState(0),
    [progress, set] = useState(0),
    [error, fail] = useState(false),
    [inside, enter] = useState(false);
  useEffect(() => {
    let live = true,
      n = 0;
    const files = [scene(0), ...names.map((_, i) => sprite(i))];
    for (const src of files) {
      const im = new Image();
      im.onload = () => {
        if (!live) return;
        set(++n);
        if (n === files.length) {
          const last = read('visitor');
          if (last && /^[0-5]$/.test(last)) {
            pick(+last);
            enter(true);
          }
        }
      };
      im.onerror = () => live && fail(true);
      im.src = src;
    }
    return () => {
      live = false;
    };
  }, []);
  return (
    <div className="game">
      {inside ? (
        <World avatar={v} change={() => enter(false)} />
      ) : (
        <div className="entry">
          <div className="poster">
            <strong>Δ &nbsp; DELTA SPACE</strong>
            <div>
              <small>
                <MapPin size={15} /> 杭州 · 迭代空间
              </small>
              <h1>
                带着好奇，
                <br />
                进来坐坐<span>。</span>
              </h1>
              <p>让每个年轻人找到自己的增量 △</p>
            </div>
          </div>
          <div className="picker">
            <small>{String(v + 1).padStart(2, '0')} / 06 &nbsp; ✦ &nbsp; VISITOR PASS</small>
            {error ? (
              <button onClick={() => location.reload()}>重新加载</button>
            ) : progress < 7 ? (
              <>
                <h2>正在打开空间…</h2>
                <progress value={progress} max={7} />
              </>
            ) : (
              <>
                <h2>选择你的角色</h2>
                <div className="choices">
                  {names.map((name, i) => (
                    <button key={i} aria-pressed={i === v} onClick={() => pick(i)}>
                      <i style={{ backgroundImage: 'url(' + sprite(i) + ')' }} />
                      {name}
                    </button>
                  ))}
                </div>
                <div className="row">
                  <button
                    aria-label="随机选择"
                    onClick={() => pick((v + 1 + Math.floor(Math.random() * 5)) % 6)}
                  >
                    <Dice5 />
                  </button>
                  <button
                    className="primary"
                    onClick={() => {
                      save('visitor', String(v));
                      enter(true);
                    }}
                  >
                    进入空间 <ArrowRight />
                  </button>
                </div>
              </>
            )}
            <Link href="/about">直接浏览官网 ↗</Link>
          </div>
        </div>
      )}
    </div>
  );
}
