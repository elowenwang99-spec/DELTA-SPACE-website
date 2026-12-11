import { mkdirSync, writeFileSync } from 'node:fs';
import { bundleSchema } from '../src/lib/content/schema';
import { loadLocalContent } from '../src/lib/content/adapters/local';
import tables from '../content/tables.json';
const data = bundleSchema.parse(loadLocalContent());
const cell = (v: unknown) => '"' + String(v ?? '').replaceAll('"', '""') + '"';
mkdirSync('content/exports', { recursive: true });
for (const key of ['site', 'events', 'projects'] as const) {
  const columns = tables.tables[key].columns;
  const rows: Record<string, unknown>[] = key === 'site' ? [data.site] : data[key];
  const csv = [
    columns.map((c) => cell(c.label)).join(','),
    ...rows.map((r) => columns.map((c) => cell(r[c.key])).join(',')),
  ].join('\r\n');
  writeFileSync(`content/exports/${key}.csv`, '\uFEFF' + csv);
}
console.log('已导出3张CSV到content/exports/；不包含任何私有业务记录。');
