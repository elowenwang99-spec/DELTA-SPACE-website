import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
test('无效批次保持上次版本，回退不会恢复已撤回内容', () => {
  const cwd = mkdtempSync(tmpdir() + '/dspublish-');
  try {
    const run = (name: string, arg: string) =>
      spawnSync(
        process.execPath,
        [require.resolve('tsx/cli'), resolve('scripts/' + name + '.ts'), arg],
        {
          cwd,
          encoding: 'utf8',
        },
      );
    const pull = (ids: string[]) => {
      writeFileSync(
        cwd + '/feed.json',
        JSON.stringify({
          calendar: ids.map((id) => ({
            id,
            title: id,
            startAt: '2026-12-01T00:00:00Z',
            endAt: '2026-12-01T01:00:00Z',
          })),
          master: [],
          projects: [],
          explore: {},
        }),
      );
      return run('pull-feishu', 'feed.json').status;
    };
    const current = () =>
      JSON.parse(readFileSync(cwd + '/.data/current.json', 'utf8')).events.map(
        (x: { id: string }) => x.id,
      );
    assert.equal(pull(['a', 'b']), 0);
    const first = readdirSync(cwd + '/.data').find((f) => f !== 'current.json')!;
    assert.notEqual(pull(['a', 'a']), 0);
    assert.deepEqual(current(), ['a', 'b']);
    assert.equal(pull(['b', 'c']), 0);
    assert.equal(run('rollback', first).status, 0);
    assert.deepEqual(current(), ['b']);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
