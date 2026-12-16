import test from 'node:test';
import assert from 'node:assert/strict';
import { showcase } from '../src/lib/content/adapters/showcase';
import projects from '../content/projects.json';
test('授权、关系和完整资料同时满足才发布', () => {
  const p = { ...projects[0], approved: true, relation: '入驻', team: 'private' };
  const result = showcase([
    p,
    { ...p, approved: false },
    { ...p, relation: '其他' },
    { ...p, track: '' },
  ]);
  assert.equal(result.length, 1);
  assert.ok(!('team' in result[0]));
});
