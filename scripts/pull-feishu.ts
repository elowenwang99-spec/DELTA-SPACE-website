import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { bundleSchema } from '../src/lib/content/schema';
import config from '../content/tables.json';
import { decodeRow } from '../src/lib/content/adapters/feishu-row';
function cli(args: string[]) {
  const env = {
    ...process.env,
    LARKSUITE_CLI_NO_UPDATE_NOTIFIER: '1',
    LARKSUITE_CLI_NO_SKILLS_NOTIFIER: '1',
  };
  const quote = (s: string) => "'" + s.replaceAll("'", "''") + "'";
  const command =
    '[Console]::OutputEncoding=[System.Text.UTF8Encoding]::new(); & lark-cli ' +
    args.map(quote).join(' ');
  const r =
    process.platform === 'win32'
      ? spawnSync('powershell', ['-NoProfile', '-Command', command], {
          encoding: 'utf8',
          env,
          maxBuffer: 16 * 1024 * 1024,
        })
      : spawnSync('lark-cli', args, { encoding: 'utf8', env, maxBuffer: 16 * 1024 * 1024 });
  if (r.error || r.status !== 0)
    throw new Error('飞书读取失败。请检查lark-cli登录和目标表访问权限；本地内容未更新。');
  const result = JSON.parse(r.stdout);
  if (!result.ok) throw new Error('飞书返回失败；本地内容未更新。');
  return result.data as { fields: string[]; data: unknown[][]; has_more: boolean };
}
function pull() {
  const bundle: Record<string, unknown> = {};
  for (const key of ['site', 'events', 'projects'] as const) {
    const table = config.tables[key];
    const records: Record<string, unknown>[] = [];
    let offset = 0;
    while (true) {
      if (offset >= 10000) throw new Error('内容超过本轮同步上限，停止而不发布部分数据。');
      const page = cli([
        'base',
        '+record-list',
        '--base-token',
        config.baseToken,
        '--table-id',
        table.id,
        '--as',
        'user',
        '--format',
        'json',
        '--limit',
        '200',
        '--offset',
        String(offset),
      ]);
      for (const col of table.columns)
        if (!page.fields.includes(col.label))
          throw new Error(`缺少字段：${table.name}/${col.label}`);
      for (const row of page.data) {
        records.push(decodeRow(page.fields, row, table.columns));
      }
      if (!page.has_more) break;
      if (!page.data.length) throw new Error('分页未返回记录，停止同步。');
      offset += page.data.length;
    }
    if (key === 'site' && records.length !== 1)
      throw new Error('站点配置必须恰好1条；未更新本地内容。');
    bundle[key] = key === 'site' ? records[0] : records;
  }
  // Validate all tables and remove unknown fields BEFORE touching the local snapshot.
  const data = bundleSchema.parse(bundle);
  const keys = ['site', 'events', 'projects'] as const;
  const originals = new Map(keys.map((key) => [key, readFileSync(`content/${key}.json`, 'utf8')]));
  const backup = join('content', `backup-${new Date().toISOString().replaceAll(/[:.]/g, '-')}`);
  mkdirSync(backup, { recursive: true });
  for (const key of keys) writeFileSync(join(backup, `${key}.json`), originals.get(key)!);
  try {
    for (const key of keys) {
      const path = `content/${key}.json`;
      writeFileSync(path + '.tmp', JSON.stringify(data[key], null, 2) + '\n');
      renameSync(path + '.tmp', path);
    }
  } catch (error) {
    for (const key of keys) writeFileSync(`content/${key}.json`, originals.get(key)!);
    throw error;
  }
  console.log(
    `3张内容表已校验并同步；备份：${backup}。生产站点需重新构建发布，本命令不会自动部署。`,
  );
}
try {
  pull();
} catch (error) {
  console.error(error instanceof Error ? error.message : '同步失败');
  process.exitCode = 1;
}
