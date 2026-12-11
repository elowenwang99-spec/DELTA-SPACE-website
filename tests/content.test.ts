import test from 'node:test';
import assert from 'node:assert/strict';
import { createRepository } from '../src/lib/content/create-repository';
import { decodeRow } from '../src/lib/content/adapters/feishu-row';
import site from '../content/site.json';
import events from '../content/events.json';
import projects from '../content/projects.json';
const bundle = () => structuredClone({ site, events, projects });
test('draft events and projects cannot leak through list or direct ID lookup', async () => {
  const data = bundle();
  data.events[0].publicationStatus = 'draft';
  data.projects[0].publicationStatus = 'draft';
  const repo = createRepository(data);
  assert.equal((await repo.getEvents()).length, 1);
  assert.equal(await repo.getEventById(data.events[0].id), undefined);
  assert.equal((await repo.getProjects()).length, 0);
  assert.equal(await repo.getProjectById(data.projects[0].id), undefined);
});
test('unknown/private fields are dropped rather than forwarded to pages', async () => {
  const data = bundle();
  Object.assign(data.events[0], { phone: 'private', internalNotes: 'secret' });
  const event = await createRepository(data).getEventById(data.events[0].id);
  assert.ok(event);
  assert.equal('phone' in event, false);
  assert.equal('internalNotes' in event, false);
});
test('invalid dates, unsafe links and duplicate IDs fail before publishing', () => {
  const a = bundle();
  a.events[0].startAt = '下周';
  assert.throws(() => createRepository(a));
  const b = bundle();
  Object.assign(b.events[0], { registerUrl: 'javascript:alert(1)' });
  assert.throws(() => createRepository(b));
  const c = bundle();
  c.events[1].id = c.events[0].id;
  assert.throws(() => createRepository(c), /duplicate/);
});
test('Feishu select arrays normalize; missing mapped columns and multiple selections fail', () => {
  const cols = [{ key: 'publicationStatus', label: '发布状态', type: 'select' }];
  assert.deepEqual(decodeRow(['发布状态'], [['published']], cols), {
    publicationStatus: 'published',
  });
  assert.throws(() => decodeRow([], [], cols), /Missing/);
  assert.throws(() => decodeRow(['发布状态'], [['published', 'draft']], cols), /single/);
});
test('unknown IDs do not fall back to a different event; data changes reach the same source', async () => {
  const data = bundle();
  data.events[0].location = '更新后的示例地点';
  const repo = createRepository(data);
  assert.equal(await repo.getEventById('missing'), undefined);
  const list = await repo.getEvents();
  const detail = await repo.getEventById(data.events[0].id);
  assert.equal(list.find((e) => e.id === detail?.id)?.location, '更新后的示例地点');
  list[0].title = 'mutated';
  assert.notEqual((await repo.getEvents())[0].title, 'mutated');
});
