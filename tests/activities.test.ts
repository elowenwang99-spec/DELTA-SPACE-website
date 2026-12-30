import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRepository } from '../src/lib/content/create-repository';
import { loadLocalContent } from '../src/lib/content/adapters/local';
import {
  eventDay,
  eventTimeline,
  photoEvents,
  eventsOnDay,
  venueLabel,
} from '../src/lib/content/event-view';

test('tickets belong to public events and stay separate from documentary photos', async () => {
  const records = await createRepository(loadLocalContent()).getEvents();
  const available = records.find((e) => e.id === 'ds-20261218-1900')!;
  assert.ok(available.photos.length && available.poster);
  for (const event of records) {
    if (!event.poster) continue;
    assert.equal(event.poster, '/media/events/v2/tickets/' + event.id + '.png');
    assert.ok(!event.photos.includes(event.poster!));
  }
  assert.equal(photoEvents(records).filter(e => e.photos[0].startsWith("/media/events/featured/")).length, 6);
  for (const e of records) {
    for (const path of [...e.photos, e.poster].filter(Boolean)) {
      assert.ok(existsSync('public' + path), String(path));
    }
  }
  assert.deepEqual(
    photoEvents([
      available,
      { ...available, status: 'upcoming' },
      { ...available, status: 'paused' },
      { ...available, photos: [] },
    ]),
    [available],
  );
});

test('timeline orders days newest first, sessions earliest first and matches the calendar', async () => {
  const repo = createRepository(loadLocalContent());
  const records = await repo.getEvents();
  const timeline = eventTimeline(records);
  assert.equal(timeline.length, records.filter((e) => !e.slotOnly).length);
  assert.ok(!timeline.some((row) => row.event.slotOnly));
  assert.equal(venueLabel(timeline[0].event), '杭州 · DELTA SPACE');
  assert.equal(
    venueLabel({ ...timeline[0].event, deltaRole: '参与角色待确认' }),
    '杭州 · DELTA SPACE',
  );
  assert.equal(venueLabel({ ...timeline[0].event, location: '异地会场' }), '异地会场');
  assert.deepEqual([...new Set(records.map((event) => event.location))], ['DELTA SPACE 迭代空间']);
  assert.equal(timeline[0].date, eventDay(records[0]));
  assert.deepEqual(
    eventTimeline(await repo.getSchedule()).map((r) => r.event.id),
    timeline.map((r) => r.event.id),
  );
  assert.equal(timeline.at(-1)?.date, '2026-09-16');
  assert.deepEqual(eventTimeline([]), []);
  const focus = records.find((e) => e.id === 'ds-20261218-1900')!;
  assert.deepEqual(
    eventTimeline([
      { ...focus, additionalDates: ['2026-12-19'] },
      { ...focus, status: 'paused' },
    ]).map((row) => row.date),
    ['2026-12-19', '2026-12-18'],
  );
  for (const date of new Set(timeline.map((row) => row.date))) {
    assert.deepEqual(
      timeline.filter((row) => row.date === date).map((row) => row.event),
      eventsOnDay(records, date),
    );
  }
  assert.equal(eventsOnDay(records, '2026-11-26').length, 2);
  assert.deepEqual(
    eventsOnDay(records, '2026-11-24').map((e) => e.id),
    ['ds-20261124-1830'],
  );
  assert.equal(eventsOnDay(records, '2026-11-25').length, 0);
  assert.deepEqual(
    eventsOnDay(records, '2026-12-22').map((e) => e.id),
    ['ds-20261222-1930'],
  );
  assert.equal(timeline.find((row) => row.date === '2026-11-26')?.event.id, 'ds-20261126-1400');
  assert.equal(eventDay({ ...focus, startAt: '2026-12-17T19:00:00Z' }), '2026-12-18');
});

test('withdrawn events cannot be reached from the list or their detail URLs', async () => {
  const repo = createRepository(loadLocalContent());
  const events = await repo.getEvents();
  for (const id of ['ds-20261124-0900', 'ds-20261222-1830']) {
    assert.ok(!events.some((e) => e.id === id));
    assert.equal(await repo.getEventById(id), undefined);
    assert.equal(existsSync('public/media/events/v2/tickets/' + id + '.png'), false);
  }
});
