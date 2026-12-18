// Build in a disposable copy so server routes and private .data never enter Pages.
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
  mkdirSync,
  readdirSync,
} from 'node:fs';
import { execFileSync } from 'node:child_process';
const base = '/DELTA-SPACE-website';
const dir = mkdtempSync('.pages-');
const edit = (file, fn) =>
  writeFileSync(dir + '/' + file, fn(readFileSync(dir + '/' + file, 'utf8')));
try {
  for (const name of ['src', 'public', 'content', 'package.json', 'tsconfig.json'])
    cpSync(name, dir + '/' + name, { recursive: true });
  writeFileSync(
    dir + '/next.config.mjs',
    `export default {output:'export',basePath:'${base}',trailingSlash:true,images:{unoptimized:true}}`,
  );
  rmSync(dir + '/src/app/api', { recursive: true });
  const page = (route, fn) =>
    edit('src/app/' + route + 'page.tsx', (s) =>
      fn(s.replace("export const dynamic = 'force-dynamic';", '')),
    );
  page('', (s) =>
    s.replace('const params = await searchParams;', 'const params = {room:false,focus:false};'),
  );
  for (const route of ['projects/', 'about/']) page(route, (s) => s);
  page('events/', (s) => s.replace('await searchParams', '{}'));
  edit(
    'src/components/events/EventCalendar.tsx',
    (s) =>
      "'use client';\nimport {useSearchParams} from 'next/navigation';\n" +
      s.replace('const month =', 'q=Object.fromEntries(useSearchParams()); const month ='),
  );
  page(
    'events/',
    (s) =>
      "import {Suspense} from 'react';\n" +
      s
        .replace('return <EventCalendar', 'return <Suspense><EventCalendar')
        .replace('/>;', '/></Suspense>;'),
  );
  for (const list of ['events', 'projects'])
    page(
      list + '/[id]/',
      (s) =>
        s.replace('const { back } = await searchParams;', "const back = '';") +
        `
export async function generateStaticParams(){return (await contentRepository.${list === 'events' ? 'getEvents' : 'getProjects'}()).map(({id})=>({id}))}`,
    );
  page(
    '[section]/',
    (s) =>
      s +
      "\nexport function generateStaticParams(){return ['team','partners','ideas','letters','albums'].map(section=>({section}))}",
  );
  page(
    '[section]/[id]/',
    (s) =>
      s +
      `
export async function generateStaticParams(){
const {members,ideas,letters}=await repo.getExplore();
return [...members.filter(m=>m.nickname).map(({id})=>({section:'team',id})),...ideas.map(({id})=>({section:'ideas',id})),...letters.map(({id})=>({section:'letters',id}))]}`,
  );
  mkdirSync(dir + '/src/app/catalog.json');
  writeFileSync(
    dir + '/src/app/catalog.json/route.ts',
    `import {catalog} from '@/lib/catalog';
import {contentRepository as repo} from '@/lib/content/repository';
export const dynamic='force-static';
export async function GET(){return Response.json({items:await catalog(),photos:(await repo.getEvents()).flatMap(e=>e.photos.map(src=>({src,title:e.title,id:e.id})))})}`,
  );
  edit('src/components/collect.tsx', (s) =>
    s
      .replace(
        /function request[^]*?export function Machine/,
        `
async function request(round?:string){
const {items}=await (await fetch('${base}/catalog.json')).json();
const fresh=items.filter((p:Prize)=>!bag().includes(p.key));
const pool=fresh.length?fresh:items;
return Response.json(round ? pool[Math.floor(Math.random()*pool.length)]??null : items);
}
export function Machine`,
      )
      .replace(
        "fetch('/api/photos')).json()",
        "fetch('${base}/catalog.json')).json().then(data=>data.photos)",
      )
      .replace(
        /  const res = await fetch\('\/api\/interest'[^]*?\n}/,
        `
if(interested!==undefined)save('interest:'+id,String(interested));
return read('interest:'+id)==='true';
}`,
      )
      .replace('{card && (', '{false && (')
      .replace('new URL(path,', 'new URL("' + base + '" + path,')
      .replace('href={p.url}', "href={p.url.startsWith('/')?'" + base + "'+p.url:p.url}")
      .replace("href={'/events/", "href={'" + base + '/events/'),
  );
  edit('src/app/world.tsx', (s) =>
    s
      .replace('location.assign(target)', "location.assign('" + base + "'+target)")
      .replace("href={'/' + url}", "href={'" + base + "/' + url}"),
  );
  execFileSync(process.execPath, ['../node_modules/next/dist/bin/next', 'build', '--webpack'], {
    cwd: dir,
    stdio: 'inherit',
  });
  // Prefix public assets (Next already prefixes Link and framework URLs).
  for (const file of readdirSync(dir + '/out', { recursive: true })) {
    if (statSync(dir + '/out/' + file).isDirectory()) continue;
    if (/\.(html|css|js|txt|json)$/.test(file))
      edit('out/' + file, (s) =>
        s
          .replace(/(["'(\x60])\/(studio|media|calendar|world)\//g, '$1' + base + '/$2/')
          .replaceAll('^\\/media\\/team', '\\/media\\/team')
          .replaceAll('/?room=lobby', '/world/?room=lobby'),
      );
  }
  writeFileSync(dir + '/out/.nojekyll', '');
  cpSync(dir + '/out', 'out', { recursive: true });
} finally {
  rmSync(dir, { recursive: true, force: true });
}
import { statSync } from 'node:fs';
