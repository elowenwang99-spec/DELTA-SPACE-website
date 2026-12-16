import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { bundleSchema } from '../src/lib/content/schema';
const version = process.argv[2];
if (!/^\d+\.json$/.test(version)) throw Error('请输入快照文件名');
const read = (file: string) =>
  bundleSchema.parse(JSON.parse(readFileSync('.data/' + file, 'utf8')));
const previous = read(version),
  current = read('current.json');
// Only restore the previous selection/order. Always take currently authorized fields.
function retained<T extends { id: string; publicationStatus: string }>(before: T[], now: T[]) {
  const allowed = new Map(
    now.filter((x) => x.publicationStatus === 'published').map((x) => [x.id, x]),
  );
  return before.flatMap((x) =>
    x.publicationStatus === 'published' && allowed.has(x.id) ? [allowed.get(x.id)!] : [],
  );
}
const explore = current.explore;
const result = bundleSchema.parse({
  ...current,
  events: retained(previous.events, current.events),
  projects: retained(previous.projects, current.projects),
  explore: {
    ideas: retained(previous.explore.ideas, explore.ideas),
    members: retained(previous.explore.members, explore.members),
    letters: retained(previous.explore.letters, explore.letters),
    partners: retained(previous.explore.partners, explore.partners),
  },
});
const path = '.data/' + Date.now() + '.json';
writeFileSync(path, JSON.stringify(result), { flag: 'wx' });
writeFileSync(path + '.tmp', JSON.stringify(result));
renameSync(path + '.tmp', '.data/current.json');
