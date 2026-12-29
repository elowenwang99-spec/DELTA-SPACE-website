import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const call = (tool, args, input) =>
  JSON.parse(execFileSync(tool, args, { input, encoding: 'utf8', maxBuffer: 8e6 }));
const api = 'repos/elowenwang99-spec/DELTA-SPACE-website/contents/content/calendar.json';
const publish = process.argv.includes('--publish');
const remote = publish && call('gh', ['api', api]);
const old = publish
  ? JSON.parse(Buffer.from(remote.content, 'base64').toString())
  : JSON.parse(readFileSync('content/calendar.json'));
const token = call('lark-cli', [
  'wiki',
  'spaces',
  'get_node',
  '--params',
  JSON.stringify({ token: process.env.CALENDAR_NODE }),
  '--as',
  'user',
]).data.node.obj_token;
function rows(table, fields, offset=0) {
  const a = call('lark-cli', [
    'base',
    '+record-list',
    '--json',
    '--as',
    'user',
    '--limit',
    '100', '--offset',String(offset),
    '--base-token',
    token,
    '--table-id',
    table,
    ...fields.flatMap((f) => ['--field-id', f]),
  ]).data;
  if (fields.some((f) => !a.fields.includes(f))) throw Error('Incomplete feed');
  const batch = a.data.map((row, i) => ({
    id: a.record_id_list[i],
    ...Object.fromEntries(a.fields.map((k, j) => [k, row[j]])),
  }));
  if(a.has_more && !batch.length) throw Error('Empty page');
  return a.has_more ? batch.concat(rows(table,fields,offset+batch.length)) : batch;
}
const events = [];
const calendar = rows(process.env.CALENDAR_TABLE, [
  '活动总表关联',
  '正式开始时间',
  '正式结束时间',
  '活动状态',
]);
for (const c of calendar) {
  if (
    !c.活动总表关联?.length &&
    c.正式开始时间 &&
    !['已取消', '暂不推进'].includes(c.活动状态?.[0])
  ) {
    events.push({
      id: 'slot-' + c.正式开始时间.slice(0, 16).replace(/[^0-9]/g, ''),
      publicationStatus: 'published',
      isDemo: false,
      slotOnly: true,
      title: '空间使用',
      summary: '空间使用',
      location: 'DELTA SPACE 迭代空间',
      deltaRole: '场地',
      status: 'upcoming',
      startAt: c.正式开始时间,
      endAt: c.正式结束时间 || undefined,
    });
  }
}

for (const row of rows(process.env.MASTER_TABLE, [
  '内容是否对外展示',
  '活动名称',
  '活动简介',
  '活动类型',
  '正式开始时间',
  '正式结束时间',
  '活动状态',
  '宣发记录',
  '官网是否首页推荐',
])) {
  const startAt = row.正式开始时间,
    endAt = row.正式结束时间;
  if (!startAt || ['已取消', '暂不推进'].includes(row.活动状态?.[0])) continue;
  const id =
    'ds-' + startAt.slice(0, 10).replaceAll('-', '') + '-' + startAt.slice(11, 16).replace(':', '');
  const slot = {
    id,
    publicationStatus: 'published',
    isDemo: false,
    startAt,
    endAt: endAt || undefined,
    location: 'DELTA SPACE 迭代空间',
    deltaRole: '场地',
    status: 'upcoming',
  };
  const title = row.活动名称;
  if (String(row.内容是否对外展示) !== '是' || !title || /待确认|待补充|待定/.test(title)) {
    events.push({ ...slot, title: '空间使用', summary: '空间使用', slotOnly: true });
    continue;
  }
  const articles = String(row.宣发记录)
    .match(/https:\/\/mp\.weixin\.qq\.com\/s\/[\w-]+/g)
     || [];
  const desc = String(row.活动简介 || '');
  const summary =
    /待确认|待补充|待定|暂无|1[3-9]\d{9}|微信号|报名密码|https?:/.test(desc) || !desc
      ? title
      : desc;
  const prev = old.find((e) => e.id === id && e.title === title);
  events.push({
    ...slot,
    title,
    category: Array.isArray(row.活动类型) ? row.活动类型[0] : row.活动类型 || undefined,
    summary,
    featured: row.官网是否首页推荐 === true,
    articles: [...new Set(articles)],
    recapUrl: articles.at(-1) || null,
    photos: prev?.photos || [],
    poster: prev?.poster,
    registerUrl: prev?.registerUrl,
  });
}
events.sort((a, b) => a.startAt.localeCompare(b.startAt));
if (!events.length || new Set(events.map((e) => e.id)).size !== events.length)
  throw Error('Check mapping');
const text = JSON.stringify(events, null, 2) + '\n';
console.log(
  events.length,
  events.filter((e) => e.slotOnly).length,
  events.filter((e) => e.recapUrl).length,
);
if (!publish) writeFileSync('content/calendar.json', text);
else if (text !== Buffer.from(remote.content, 'base64').toString())
  call(
    'gh',
    ['api', '-X', 'PUT', api, '--input', '-'],
    JSON.stringify({
      sha: remote.sha,
      message: 'Refresh public DELTA SPACE calendar',
      content: Buffer.from(text).toString('base64'),
    }),
  );
