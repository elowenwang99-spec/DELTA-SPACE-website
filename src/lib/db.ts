import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { randomBytes, createHmac } from 'node:crypto';
let db: DatabaseSync | undefined;
export function store() {
  if (!db) {
    mkdirSync('.data', { recursive: true });
    const d = new DatabaseSync('.data/delta.sqlite');
    d.exec(
      'PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS rounds(id TEXT PRIMARY KEY, prize TEXT, created INTEGER);CREATE TABLE IF NOT EXISTS secret(id INTEGER PRIMARY KEY,k TEXT);CREATE TABLE IF NOT EXISTS votes(idea TEXT,visitor TEXT,interested INTEGER DEFAULT 0,PRIMARY KEY(idea,visitor))',
    );
    d.prepare('INSERT OR IGNORE INTO secret VALUES (1,?)').run(randomBytes(32).toString('hex'));
    db = d;
  }
  return db;
}
export function sign(s: string) {
  const { k } = store().prepare('SELECT k FROM secret WHERE id=1').get() as { k: string };
  return createHmac('sha256', k).update(s).digest('hex');
}
export function valid(req: Request) {
  const origin = req.headers.get('origin');
  return (
    origin &&
    URL.canParse(origin) &&
    new URL(origin).host === req.headers.get('host') &&
    req.headers.get('content-type') === 'application/json' &&
    Number(req.headers.get('content-length') || 0) < 64000
  );
}
