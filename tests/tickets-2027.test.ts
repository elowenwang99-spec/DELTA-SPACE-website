import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = 'public/tickets-2027';
const source = readFileSync(join(root, 'events.js'), 'utf8');
const tickets: { id: string; to?: string; brands?: string[]; scheduled?: boolean }[] =
  JSON.parse(source.replace(/^const events2026\s*=\s*/, '').replace(/;\s*$/, ''));

test('新年票夹只发布公开票和对应的动效预览', () => {
  const ids = tickets.map((e) => e.id).sort();
  assert.equal(new Set(ids).size, 31);
  assert.equal(ids.length, 31);
  assert.ok(!ids.includes('DS-19') && !ids.includes('DS-28'));
  assert.deepEqual(readdirSync(join(root, 'tickets')).sort(), ids.map((id) => id + '.png'));
  assert.deepEqual(readdirSync(join(root, 'previews')).sort(), ids.map((id) => id + '.webp'));
  assert.deepEqual(tickets.filter((e) => e.scheduled).map((e) => e.id), ['DS-33']);
  const club = ['DS-08', 'DS-09', 'DS-13', 'DS-16', 'DS-18', 'DS-23', 'DS-32'];
  for (const id of club) assert.ok(ids.includes(id));
  assert.doesNotMatch(source, /feishu\.cn|收件人|internalOwner|file_token/);
});

test('联名票保留指定署名，每场至多三枚标志', () => {
  assert.equal(tickets.filter((e) => e.to).length, 8);
  for (const e of tickets) {
    if (e.to) assert.ok(statSync(join(root, 'greetings', e.id + '.png')).size > 0);
    if (!e.brands) continue;
    assert.ok(e.brands.length <= 3);
    assert.ok(statSync(join(root, 'marks', e.id + '.png')).size > 0);
  }
  const brands = (id: string) => tickets.find((e) => e.id === id)?.brands;
  assert.deepEqual(brands('DS-09'), ['DELTA SPACE', '五源资本']);
  assert.deepEqual(brands('DS-18'), ['DELTA SPACE', '浙大未企']);
});
