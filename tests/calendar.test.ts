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
  assert.equal(e.startAt, '2026-12-17T18:30:00+08:00');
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
