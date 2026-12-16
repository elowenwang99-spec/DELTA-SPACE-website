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
test('已关联的空复选框仍公开，内部和无关联隐藏', () => {
  const row = { id: 'm1', calendarId: entry.id };
  assert.equal(mapEvents([entry], [row], true).length, 1);
  assert.equal(mapEvents([entry], [{ ...row, internal: true }], true).length, 0);
  assert.equal(mapEvents([entry], [], true).length, 0);
});
