'use client';
import { useEffect, useState } from 'react';
import { collect, bag } from '@/lib/storage';
export function Stamp({ code }: { code: string }) {
  useEffect(() => collect(code), [code]);
  return <p>✦ {code.split(':')[0]}已放入背包</p>;
}
type Prize = { key: string; title: string; url: string; portrait?: string; body?: string };
export function Bag({ visit }: { visit: (i: number) => void }) {
  const [items, set] = useState<Prize[]>([]),
    [kind, filter] = useState('全部'),
    [status, msg] = useState('整理中…');
  useEffect(() => {
    fetch('/api/collection')
      .then((r) => r.json())
      .then((pool: Prize[]) => {
        set(pool.filter((p) => bag().includes(p.key)));
        msg('还没有这类收藏');
      })
      .catch(() => msg('读取失败，请重新打开背包'));
  }, []);
  const list = items.filter((p) => kind === '全部' || p.key.startsWith(kind + ':'));
  return (
    <>
      {['全部', '建筑', '名片', '票根', '拼图', '灯泡', '信封'].map((k) => (
        <button key={k} className={kind === k ? 'primary' : ''} onClick={() => filter(k)}>
          {k}
        </button>
      ))}
      <hr />
      {!list.length && status}
      {list.map((p) => (
        <PrizeCard key={p.key} p={p} visit={visit} />
      ))}
    </>
  );
}
function PrizeCard({ p, visit }: { p: Prize; visit: (i: number) => void }) {
  return p.body ? (
    <details>
      <summary>{p.title}</summary>
      {p.body}
    </details>
  ) : p.url.startsWith('#') ? (
    <button onClick={() => visit(+p.url.slice(1))}>{p.title}</button>
  ) : (
    <a href={p.url}>
      {p.portrait && (
        <span
          style={{
            width: 48,
            height: 48,
            background: 'url(' + p.portrait + ') center/contain no-repeat',
          }}
        />
      )}
      {p.title}
    </a>
  );
}
