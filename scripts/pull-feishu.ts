import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { bundleSchema } from '../src/lib/content/schema';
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
import { showcase } from '../src/lib/content/adapters/showcase';
import { mapEvents } from '../src/lib/content/adapters/events';
import { existsSync } from 'node:fs';
import site from '../content/site.json';
import explore from '../content/explore.json';
function rows(key: string, fields: string[]) {
  const token = process.env[key + '_BASE'],
    table = process.env[key + '_TABLE'];
  if (!token || !table) throw Error('缺少 ' + key + ' 配置');
  const all: Record<string, unknown>[] = [];
  for (;;) {
    const page = cli([
      'base',
      '+record-list',
      '--as',
      'user',
      '--base-token',
      token,
      '--table-id',
      table,
      '--offset',
      String(all.length),
      '--limit',
      '200',
      ...fields.flatMap((f) => ['--field-id', f]),
    ]);
    if (fields.some((f) => !page.fields.includes(f))) throw Error('缺少发布列');
    for (const row of page.data)
      all.push(
        Object.fromEntries(
          fields.map((f) => [f, row[page.fields.indexOf(f)]]).filter(([, v]) => v != null),
        ),
      );
    if (!page.has_more) return all;
    if (!page.data.length || all.length > 10000) throw Error('分页异常');
  }
}
const feed = process.argv[2]
  ? JSON.parse(readFileSync(process.argv[2], 'utf8'))
  : {
      calendar: rows('CALENDAR', [
        'id',
        'masterId',
        'title',
        'startAt',
        'endAt',
        'category',
        'location',
        'deltaRole',
        'summary',
        'cancelled',
      ]),
      master: rows('MASTER', [
        'id',
        'calendarId',
        'internal',
        'photos',
        'poster',
        'registration',
        'deadline',
        'recapUrl',
        'registerUrl',
        'liveUrl',
      ]),
      projects: rows('PROJECT', ['id', 'approved', 'relation', 'name', 'tagline', 'track', 'logo']),
    };
const bundle = bundleSchema.parse({
  site,
  explore: feed.explore ?? explore,
  events: mapEvents(feed.calendar, feed.master, process.env.HIDE_INTERNAL === '1'),
  projects: showcase(feed.projects),
});
const payload = JSON.stringify(bundle);
for (const path of payload.match(/\/(media|world)\/[\w./-]+/g) || [])
  if (!existsSync('public' + path)) throw Error('媒体缺失');
mkdirSync('.data', { recursive: true });
const version = join('.data', Date.now() + '.json');
writeFileSync(version, payload, { flag: 'wx' });
writeFileSync(version + '.tmp', payload);
renameSync(version + '.tmp', '.data/current.json');
console.log('发布快照', version);
