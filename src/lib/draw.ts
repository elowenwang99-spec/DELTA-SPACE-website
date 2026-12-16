import { store } from './db';
import { randomInt } from 'node:crypto';
export function draw(round: string, keys: string[], owned: string[]) {
  if (!keys.length) return;
  const fresh = keys.filter((k) => !owned.includes(k)),
    pool = fresh.length ? fresh : keys;
  const db = store();
  db.prepare('DELETE FROM rounds WHERE created<?').run(Date.now() - 86400000);
  db.prepare('INSERT OR IGNORE INTO rounds VALUES(?,?,?)').run(
    round,
    pool[randomInt(pool.length)],
    Date.now(),
  );
  const result = db.prepare('SELECT prize FROM rounds WHERE id=?').get(round)?.prize;
  return typeof result === 'string' && keys.includes(result) ? result : undefined;
}
