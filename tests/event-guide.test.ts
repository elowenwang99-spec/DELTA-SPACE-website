import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { loadLocalContent } from '../src/lib/content/adapters/local';
import { createRepository } from '../src/lib/content/create-repository';
import { action } from '../src/lib/content/action';
import { guideConnections, guideEvents } from '../src/lib/content/event-view';

test('visitor guide has three views, with one shared, invitation-only BITES entry', async () => {
  const repo = createRepository(loadLocalContent());
  const guide = await repo.getEventGuide();
  const events = await repo.getEvents();
  const ids = (view: 'series' | 'themes' | 'regular') =>
    guide.filter((item) => item.views.includes(view)).map((item) => item.id);
  assert.deepEqual(ids('series'), ['martini', 'build', 'drive', 'bites']);
  assert.deepEqual(ids('themes'), ['research', 'play', 'founders']);
  assert.deepEqual(ids('regular'), ['salon', 'popcorn', 'bites', 'roadshow']);
  assert.equal(guide.length, 10);
  for (const entry of guide) {
    assert.ok(existsSync('public' + entry.cover), entry.cover);
    assert.doesNotMatch(
      JSON.stringify(entry),
      /feishu\.cn|活动登记|合作共创|如何举办|活动执行|排期与费用/,
    );
    if (entry.reading) {
      const article = events.find((event) => event.id === entry.reading?.eventId);
      assert.match(article?.recapUrl ?? '', /^https:\/\/mp\.weixin\.qq\.com\/s\//);
    }
  }
  const bites = guide.find((g) => g.id === 'bites')!;
  const [event] = guideEvents(bites, events);
  assert.equal(bites.reading, undefined);
  assert.equal(
    action({ ...event, status: 'upcoming', registerUrl: 'https://example.org' }, 0).url,
    undefined,
  );
});

test('only confirmed public events belong to collections, related reading is independent', async () => {
  const repo = createRepository(loadLocalContent());
  const guide = await repo.getEventGuide();
  const events = await repo.getEvents();
  const entry = (id: string) => guide.find((item) => item.id === id)!;
  const forId = (id: string) => guideEvents(entry(id), events);
  assert.deepEqual(
    forId('play').map((e) => e.id),
    ['ds-20261224-1900'],
  );
  assert.deepEqual(
    forId('popcorn').map((e) => e.id),
    ['ds-20261222-1930'],
  );
  assert.equal(forId('salon').length, 3);
  assert.ok(forId('martini').includes(forId('play')[0]));
  assert.deepEqual(forId('research'), []);
  assert.deepEqual(forId('founders'), []);
  const example = forId('play')[0];
  for (const id of ['play', 'martini']) {
    assert.deepEqual(
      guideEvents(entry(id), [
        { ...example, status: 'cancelled' },
        { ...example, status: 'paused' },
        { ...example, isDemo: true },
        { ...example, publicationStatus: 'draft' },
      ]),
      [],
    );
  }
});

test('private source material and unpublished entries never reach the visitor guide', async () => {
  const data = structuredClone(loadLocalContent());
  data.eventGuide[0].publicationStatus = 'draft';
  Object.assign(data.eventGuide[1], { internalNotes: 'not for publication' });
  const guide = await createRepository(data).getEventGuide();
  assert.ok(!guide.some((g) => g.id === 'martini' || 'internalNotes' in g));
});

test('one public event can connect a topic or recurring column to its format', async () => {
  const repo = createRepository(loadLocalContent());
  const entries = await repo.getEventGuide();
  const events = await repo.getEvents();
  const paths = (id: string) =>
    guideConnections(
      entries,
      events.find((event) => event.id === id)!,
    ).map(({ view, entry }) => [view, entry.name]);
  assert.deepEqual(paths('ds-20261224-1900'), [
    ['themes', '迭代游乐园'],
    ['series', '三角（Δ）特调'],
  ]);
  assert.deepEqual(paths('ds-20261021-1900'), [
    ['regular', '小酒馆'],
    ['series', '三角（Δ）特调'],
  ]);
  assert.deepEqual(paths('ds-20261222-1930'), [
    ['regular', '爆米花客厅'],
    ['series', '三角（Δ）特调'],
  ]);
  assert.deepEqual(paths('ds-20261126-1400'), [['series', '三角（Δ）引擎']]);
  assert.deepEqual(guideConnections(entries, { ...events[0], publicationStatus: 'draft' }), []);
  assert.deepEqual(guideConnections(entries, { ...events[0], status: 'paused' }), []);
});

test('both ways to browse the invitation-only programme point to a single record', async () => {
  const repo = createRepository(loadLocalContent());
  const entries = await repo.getEventGuide();
  const event = await repo.getEventById('ds-20261126-1900');
  assert.ok(event);
  const links = guideConnections(entries, event);
  assert.deepEqual(
    links.map((link) => link.view),
    ['regular', 'series'],
  );
  assert.equal(links[0].entry, links[1].entry);
});
