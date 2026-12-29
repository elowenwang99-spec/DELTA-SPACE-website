'use client';

import Image from 'next/image';
import { useSyncExternalStore } from 'react';
import { eventDay, eventName } from '@/lib/content/event-view';
import type { EventItem } from '@/lib/content/schema';

type TicketProps = { event: EventItem; layout: 'shelf' | 'story' | 'detail' };

// Local design proof only. The published content model still has one URL per event.
const proofId = 'ds-20261218-1900';
function chosenVariant() {
  try {
    const font = localStorage.getItem('ds.party.date.v1') ?? '';
    const logo = localStorage.getItem('ds.party.logo.v2') ?? '';
    const face = ['georgia', 'impact', 'consolas'].includes(font) ? font : 'din';
    const mark = ['duo', 'label', 'cream'].includes(logo) ? logo : 'studio';
    if (face === 'din' && mark === 'studio') return null;
    return '/media/events/party-proof/' + (mark === 'studio' ? '' : mark + '-') + face + '.png';
  } catch {
    /* Use the default when browser storage is unavailable. */
  }
  return null;
}

function watchVariant(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener('pageshow', onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener('pageshow', onChange);
  };
}

function Proof(props: TicketProps) {
  const chosen = useSyncExternalStore(watchVariant, chosenVariant, () => null);
  return <Ticket {...props} variant={chosen} />;
}

export function EventTicket(props: TicketProps) {
  return props.event.id === proofId ? <Proof {...props} /> : <Ticket {...props} />;
}

function Ticket({ event: e, layout, variant }: TicketProps & { variant?: string | null }) {
  const shelf = layout === 'shelf';
  const src = variant ?? e.poster;
  if (!src) {
    return shelf ? (
      <span aria-hidden="true" className="ev-type-cover">
        <span>{e.category ?? 'DELTA SPACE'}</span>
        <strong>{eventDay(e).slice(5).replace('-', '.')}</strong>
      </span>
    ) : null;
  }
  const width = shelf ? 440 : 1200;
  const image = (
    <Image
      className="ev-illustration"
      unoptimized={!shelf}
      src={src}
      width={width}
      height={width * 0.4}
      alt={eventName(e) + (e.status === 'paused' ? ' · 暂停计划存档' : ' · 活动纪念票')}
      style={layout === 'detail' ? { width: 'min(100%, 788px)', height: 'auto' } : undefined}
    />
  );
  if (shelf) return image;
  const actions = e.status !== 'paused' && (
    <>
      <span>活动纪念票 · 仅供收藏</span>{' '}
      {e.id === proofId && (
        <a href="/ticket-type.html" target="_blank" rel="noreferrer">
          试选标识和字体 ↗
        </a>
      )}{' '}
      <a href={src} download={e.id + '.png'}>
        保存纪念票 ↓
      </a>
    </>
  );
  if (layout === 'detail')
    return (
      <>
        {image}
        {actions && <p>{actions}</p>}
      </>
    );
  return (
    <figure className="ev-ticket">
      {image}
      {actions && <figcaption>{actions}</figcaption>}
    </figure>
  );
}
