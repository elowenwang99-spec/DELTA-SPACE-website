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

test('新寄送地址仅含公开信件字段，票序有效、信头可读且收件人互不重复', () => {
  const raw = readFileSync(join(root, 'letters.js'), 'utf8');
  const letters: Record<string, {
    to: string;
    salute: string;
    greeting: string[];
    ids: string[];
    mark?: string;
  }> = JSON.parse(raw.replace(/^const partnerLetters\s*=\s*/, '').replace(/;\s*$/, ''));
  const recipients = new Set(tickets.flatMap((e) => e.to ? [e.to] : []));
  const published = new Set(tickets.filter((e) => !e.scheduled).map((e) => e.id));
  assert.equal(Object.keys(letters).length, 16);
  for (const [slug, letter] of Object.entries(letters)) {
    assert.match(slug, /^[a-z0-9-]+$/);
    assert.ok(Object.keys(letter).every((key) => ['to', 'salute', 'greeting', 'ids', 'mark'].includes(key)));
    assert.ok(letter.to.trim() && letter.salute.trim() && !recipients.has(letter.to), slug);
    recipients.add(letter.to);
    assert.equal(letter.greeting.length, 2, slug);
    assert.ok(letter.greeting.every((line) => line.trim()), slug);
    assert.ok(letter.ids.length && letter.ids.every((id) => published.has(id)), slug);
    assert.equal(new Set(letter.ids).size, letter.ids.length, slug);
    if (letter.mark) {
      assert.match(letter.mark, /^titles\/[a-z0-9-]+\.png$/);
      assert.ok(statSync(join(root, letter.mark)).size > 0, slug);
    }
  }
  assert.deepEqual(letters.weiqi.ids, ['DS-08', 'DS-09', 'DS-13', 'DS-16', 'DS-18', 'DS-23', 'DS-32']);
});
