import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLocalContent } from '../src/lib/content/adapters/local';
import { createRepository } from '../src/lib/content/create-repository';
import { calendarPayload } from '../src/lib/content/calendar';
test('calendar uses published website records, local Shanghai time and safe script data', async () => {
  const repo = createRepository(loadLocalContent());
  const items = await repo.getEvents();
  const e = items.find((e) => e.id === 'ds-20261217-1830');
  assert.ok(e);
  assert.equal(Date.parse(e.startAt), Date.parse('2026-12-17T18:30:00+08:00'));
  assert.equal(
    items.some((x) => x.isDemo),
    false,
  );
  assert.equal((await repo.getEventById(e.id))?.title, e.title);
  const value = calendarPayload([
    { ...e, title: '</script>', startAt: '2026-12-17T10:30:00Z' },
    { ...e, publicationStatus: 'draft' },
  ]);
  assert.ok(!value.includes('<'));
  const { records } = JSON.parse(value);
  assert.equal(records.length, 1);
  assert.equal(records[0].start, '2026-12-17T18:30');
  assert.equal(records[0].name, '</script>');
  assert.equal(records[0].type, 'DELTA MARTINI');
  assert.equal(records[0].host, undefined);
  assert.equal(records[0].form, undefined);
});

import { publicEvents } from '../src/lib/content/public-events';
test('anonymous slots never expose descriptive fields or media', async () => {
  const [row] = await createRepository(loadLocalContent()).getEvents();
  const [slot] = publicEvents([
    {
      ...row,
      slotOnly: true,
      title: 'PRIVATE',
      category: 'PRIVATE',
      summary: 'PRIVATE',
      recapUrl: 'https://example.org/PRIVATE',
      photos: ['/PRIVATE'],
    },
  ]);
  assert.equal(slot.title, '场地已占用');
  assert.equal(slot.startAt, row.startAt);
  assert.ok(!JSON.stringify(slot).includes('PRIVATE'));
});

test('only venue availability can see anonymous times, even after a calendar refresh', async () => {
  const repo = createRepository(loadLocalContent());
  const slots = (await repo.getSchedule()).filter((e) => e.slotOnly);
  for (const slot of slots) {
    assert.equal(await repo.getEventById(slot.id), undefined);
    assert.equal(slot.title, '场地已占用');
    assert.ok(!slot.poster && !slot.photos.length && !slot.partner && !slot.displayTitle);
  }
  assert.equal(
    (await repo.getEvents()).some((e) => e.slotOnly),
    false,
  );
  const example = (await repo.getEvents())[0];
  const retracted = {
    ...example,
    slotOnly: true,
    displayTitle: 'hidden',
    partner: 'hidden',
    photos: ['/media/hidden.png'],
  };
  assert.doesNotMatch(JSON.stringify(publicEvents([retracted])), /hidden/);
});
