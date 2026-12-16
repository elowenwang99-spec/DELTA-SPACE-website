import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapEvents } from '../src/lib/content/adapters/events';
const entry = {
  id: 'invite',
  title: 'test',
  startAt: '2026-12-17T12:00:00Z',
  endAt: '2026-12-17T13:00:00Z',
  masterId: 'm1',
};
test('calendar is authoritative', () => {
  const a = mapEvents(
    [entry],
    [{ id: 'm1', calendarId: 'invite', registration: 'invite', notes: 'PRIVATE' }],
  );
  assert.equal(a[0].registration, 'invite');
  assert.deepEqual(mapEvents([], [entry]), []);
  assert.deepEqual(mapEvents([entry], [{ id: 'm1', internal: true }], true), []);
  assert.throws(() => mapEvents([{ ...entry, endAt: entry.startAt }], []));
});
