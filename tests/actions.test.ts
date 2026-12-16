import { test } from 'node:test';
import assert from 'node:assert/strict';
import { action } from '../src/lib/content/action';
import { eventSchema } from '../src/lib/content/schema';
import events from '../content/events.json';
test('受邀与截止', () => {
  const e = eventSchema.parse({ ...events[0], registerUrl: 'https://example.org' });
  assert(!action({ ...e, registration: 'invite' }).url);
  assert(!action({ ...e, status: 'cancelled' }).url);
  assert(!action({ ...e, deadline: e.startAt }, Date.parse(e.startAt)).url);
  assert.equal(action({ ...e, registration: 'article' }, 0).url, e.registerUrl);
});
