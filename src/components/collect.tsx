'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState, useRef } from 'react';
import { collect, bag, claims, read, save } from '@/lib/storage';
export function Stamp({ code }: { code: string }) {
  useEffect(() => collect(code), [code]);
  return <p>✦ {code.split(':')[0]}已放入背包</p>;
}
type Prize = {
  key: string;
  title: string;
  url: string;
  portrait?: string;
  ticket?: string;
  body?: string;
};
export function Bag({ visit }: { visit: (i: number) => void }) {
  const [items, set] = useState<Prize[]>([]),
    [kind, filter] = useState('全部'),
    [status, msg] = useState('整理中…');
  useEffect(() => {
    request()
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
      <Share path="/?room=lobby&amp;focus=gacha" card />
    </details>
  ) : p.url.startsWith('#') ? (
    <button onClick={() => visit(+p.url.slice(1))}>{p.title}</button>
  ) : (
    <a href={p.url}>
      {p.ticket && (
        <Image
          src={p.ticket}
          width={400}
          height={160}
          alt=""
          style={{
            width: 'min(100%, 400px)',
            height: 'auto',
            display: 'block',
            marginBlock: '0.6em',
          }}
        />
      )}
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
import { playCue } from '@/lib/audio';
function request(round?: string) {
  return fetch('/api/collection', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ round, owned: bag(), claims: claims() }),
  }).then((r) => {
    if (!r.ok) throw Error();
    return r;
  });
}
export function Machine({ visit }: { visit: (n: number) => void }) {
  const [prize, reveal] = useState<Prize>(),
    [state, status] = useState('转一下'),
    lock = useRef(false);
  async function spin() {
    if (lock.current) return;
    lock.current = true;
    status('正在掉落…');
    reveal(undefined);
    try {
      const round = read('pending') || crypto.randomUUID();
      save('pending', round);
      const p = await (await request(round)).json();
      if (p) {
        if (p.proof) save('claims', JSON.stringify({ ...claims(), [p.key]: p.proof }));
        collect(p.key);
      }
      save('pending', '');
      playCue('drop');
      reveal(p);
      status(p ? '再抽一次' : '暂无藏品');
    } catch {
      status('重试');
    } finally {
      setTimeout(() => {
        lock.current = false;
      }, 500);
    }
  }
  return (
    <div className="machine">
      <p>优先掉落未收藏的物件，还有机会遇到限定来信。</p>
      <button className="capsule" disabled={state === '正在掉落…'} onClick={spin}>
        {state}
      </button>
      {prize && (
        <div className="drop" key={prize.key}>
          <p>✦ {prize.key.split(':')[0]}已收入背包</p>
          <PrizeCard p={prize} visit={visit} />
        </div>
      )}
    </div>
  );
}
export function Take({ code }: { code: string }) {
  const [taken, set] = useState(false);
  return (
    <button
      className="pixel"
      onClick={() => {
        collect(code);
        set(true);
      }}
    >
      {taken ? '已收藏' : '收藏形象'}
    </button>
  );
}
export function Camera() {
  const [pic, set] = useState<{ src: string; title: string; id: string }>(),
    [text, msg] = useState('拍一张');
  async function shoot() {
    playCue('camera');
    set(undefined);
    try {
      const photos = await (await fetch('/api/photos')).json();
      if (!photos.length) return msg('精选照片整理中');
      set(photos[Math.floor(Math.random() * photos.length)]);
      msg('再拍一张');
    } catch {
      msg('重新拍摄');
    }
  }
  return (
    <>
      <button onClick={shoot}>{text}</button>
      <Link href="/albums">浏览胶卷</Link>
      {pic && (
        <a className="print" href={'/events/' + pic.id}>
          <span
            style={{
              display: 'block',
              width: '100%',
              aspectRatio: '4/3',
              background: 'url(' + pic.src + ') center/cover',
            }}
          />
          {pic.title}
        </a>
      )}
    </>
  );
}
async function vote(id: string, interested?: boolean) {
  const visitor = read('anonymous') || crypto.randomUUID();
  save('anonymous', visitor);
  const res = await fetch('/api/interest', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, visitor, interested }),
  });
  if (!res.ok) throw Error();
  return Boolean((await res.json()).interested);
}
export function Interest({ id }: { id: string }) {
  const [value, set] = useState<boolean>(),
    [error, fail] = useState(false);
  useEffect(() => {
    let active = true;
    vote(id)
      .then((v) => {
        if (active) set(v);
      })
      .catch(() => fail(true));
    return () => {
      active = false;
    };
  }, [id]);
  return (
    <p>
      <button
        className="pixel"
        disabled={value === undefined && !error}
        onClick={() => {
          fail(false);
          set(undefined);
          vote(id, error ? undefined : !value)
            .then(set)
            .catch(() => fail(true));
        }}
      >
        {error ? '连接失败，重试' : value ? '已感兴趣 · 取消' : '我感兴趣'}
      </button>
    </p>
  );
}
export function Share({ path, card = false }: { path: string; card?: boolean }) {
  const [text, msg] = useState('复制链接');
  return (
    <div className="actions">
      <button
        className="pixel"
        onClick={async () => {
          const link = new URL(path, process.env.NEXT_PUBLIC_SITE_URL || location.origin).href;
          try {
            await navigator.clipboard.writeText(link);
            msg('已复制');
          } catch {
            prompt('复制链接', link);
          }
        }}
      >
        {text}
      </button>
      {card && (
        <a
          className="pixel"
          href={'/api/card?path=' + encodeURIComponent(path.split('?')[0])}
          download="delta-space.png"
        >
          保存分享图
        </a>
      )}
    </div>
  );
}
