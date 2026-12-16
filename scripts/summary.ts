import { store } from '../src/lib/db';
console.table(
  store()
    .prepare('SELECT idea,count(*) AS views,sum(interested) AS interested FROM votes GROUP BY idea')
    .all(),
);
