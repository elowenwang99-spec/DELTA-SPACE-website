import { test, expect } from '@playwright/test';
test('同一张纪念票可以切换四种日期字样，刷新保留选择', async ({ page }) => {
  await page.goto('/ticket-type.html');
  const variants = page.getByRole('button', { name: /DIN Next|Impact|Georgia|Consolas/ });
  await expect(variants).toHaveCount(4);
  const ticket = page.locator('#proof');
  await expect(ticket).toHaveAttribute('src', /ds-20261218-1900.png$/);
  await variants.getByText('Georgia').click();
  await expect(ticket).toHaveAttribute('src', /georgia.png$/);
  await page.reload();
  await expect(ticket).toHaveAttribute('src', /georgia.png$/);
  await expect(page.locator('a[download]')).toHaveAttribute('href', /georgia.png$/);
  await page.getByRole('button', { name: '对比原票' }).click();
  await expect(ticket).toHaveAttribute('src', /before\.png$/);
  await page.getByRole('button', { name: '回到试样' }).click();
  await page.getByRole('link', { name: /收藏票册/ }).click();
  await expect(page.locator('#DS-25 img')).toHaveAttribute('src', /georgia\.png$/);
  await expect(page.locator('section img[src*="party-proof"]')).toHaveCount(1);
  await page.goto('/events/ds-20261218-1900');
  await expect(page.getByRole('link', { name: /保存纪念票/ })).toHaveAttribute(
    'href',
    /georgia\.png$/,
  );
  await page.goto('/#calendar');
  const cal = page.locator('#calendar');
  await cal.getByRole('button', { name: /收藏票册/ }).click();
  const book = page.getByRole('dialog');
  const sample = book.getByRole('button', { name: /I Talk Party/ });
  await expect(sample.locator('img')).toHaveAttribute('src', /georgia\.png/);
  await sample.click();
  await expect(book.locator('.ev-ticket img')).toHaveAttribute('src', /georgia\.png$/);
  await expect(book.getByRole('link', { name: /保存纪念票/ })).toHaveAttribute(
    'href',
    /georgia\.png$/,
  );
  await page.goto('/ticket-type.html');
  await page.getByRole('button', { name: /奶油单色/ }).click();
  await expect(page.locator('#proof')).toHaveAttribute('src', /cream-georgia\.png$/);
  await page.getByRole('button', { name: /双色套印/ }).click();
  await expect(page.locator('#proof')).toHaveAttribute('src', /duo-georgia\.png$/);
  await page.reload();
  await expect(page.locator('#save')).toHaveAttribute('href', /duo-georgia\.png$/);
  await page.goto('/ticket-gallery.html');
  await expect(page.locator('#DS-25 img')).toHaveAttribute('src', /duo-georgia\.png$/);
  await page.goto('/events/ds-20261218-1900');
  await expect(page.getByRole('link', { name: /保存纪念票/ })).toHaveAttribute(
    'href',
    /duo-georgia\.png$/,
  );
});

for (const width of [1440, 390])
  test('官网浏览 ' + width, async ({ page }) => {
    // CI runs the 3D tour and every subsequent section in one browser journey.
    if (process.env.CI) test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 840 });
    await page.goto('/');
    await page.getByText('探索空间').click();
    const simulator = page.getByRole('link', { name: /DS 模拟器/ });
    await expect(simulator).toHaveAttribute('href', '/simulator/index.html');
    await expect(simulator).toHaveAttribute('target', '_blank');
    await page.getByRole('link', { name: /空间导览/ }).click();
    await expect(page).toHaveURL(/\/tour\/index\.html/);
    await expect(page.locator('#view')).toBeVisible();
    await expect(page.locator('#loading')).toBeHidden({ timeout: 30000 });
    await expect(page.locator('body')).not.toHaveClass(/arriving/);
    await expect(page.locator('#room')).toHaveText('前台');
    await expect(page.locator('#action')).toBeHidden();
    const mark = page.locator('#place img[alt="DELTA SPACE"]');
    await expect(mark).toBeVisible();
    await expect(mark).toHaveAttribute('src', '../studio/logo.svg');
    await expect(mark).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(mark).toHaveJSProperty('naturalWidth', 811);
    await expect(page.locator('#place svg')).toHaveCount(0);
    await expect(page.locator('#construction')).toHaveJSProperty('tagName', 'CANVAS');
    await expect(page.locator('#loading img, #loading .caption')).toHaveCount(0);
    await expect(page.locator('#loading [role="progressbar"], #builder')).toHaveCount(0);
    await page.getByRole('link', { name: /返回关于空间/ }).click();
    await expect(page.locator('#space')).toBeInViewport({ ratio: 0.95 });
    await page.getByRole('link', { name: '活动', exact: true }).click();
    await expect(page.locator('#series')).toBeInViewport({ratio:0.5});
    await page.mouse.move(12,405);
    await page.mouse.wheel(0,await page.locator('#events').evaluate(el=>Math.round(el.getBoundingClientRect().top)));
    await expect(page.locator('#events')).toBeInViewport({ratio:0.5});
    const reelCovers = page.locator('#events .ds-reel button[data-pos] img');
    await expect(reelCovers).toHaveCount(6);
    expect(await reelCovers.evaluateAll(imgs => imgs.map(img => img.getAttribute('src')?.split('/').pop()))).toEqual(["ds-20261227-1300.webp","ds-20261126-1400.webp","ds-20261101-1600.webp","ds-20261021-1900.webp","ds-20260921-1830.webp","ds-20260916-1830.webp"]);
    await expect(page.locator('#events .ev-name')).toContainText(/AI.*科举/);
    await page.getByRole('button', { name: '上一场现场回顾' }).click();
    await expect(page.locator('#events .ev-name')).toContainText('小酒馆');
    await page.locator('#events .ds-reel [data-pos="0"]').click();
    await expect(page.getByRole('dialog').locator('.ev-album img')).toBeVisible();
    await page.getByRole('button', { name: '下一张照片' }).click();
    await expect(page.locator('.ev-album small')).toContainText('02 / 02');
    await page.keyboard.press('Escape');
    await expect(
      page.locator(
        '#events a[href="#series"], #events a[href="#calendar"], #series a[href="#calendar"]',
      ),
    ).toHaveCount(0);
    await page.mouse.move(12, 405);
    for (const section of ['calendar']) {
      const target = page.locator('#' + section);
      const delta = await target.evaluate((el) => el.getBoundingClientRect().top);
      await page.mouse.wheel(0, Math.round(delta));
      await expect(target).toBeInViewport({ ratio: 0.5 });
      await expect(target).toHaveClass(/in-view/);
      await expect(page).toHaveURL(/#series$/);
    }
    const calendar = page.locator('#calendar');
    await expect(calendar.locator('.ev-common-venue')).toHaveText(/DELTA SPACE/);
    await expect(calendar).not.toContainText('地点待确认');
    await expect(calendar.locator('.ev-entry .ev-venue')).toHaveCount(0);
    await expect(calendar.locator('.ev-timeline img,.ev-timeline [data-credit]')).toHaveCount(0);
    await expect(calendar.locator('.ev-entry[data-date="2026-12-29"]')).toHaveCount(0);
    await expect(calendar.locator('.ev-timeline')).not.toContainText(/主办|协办|合办|承办/);
    await expect(calendar.locator('.ev-entry[data-date="2026-12-11"] strong')).toHaveText(
      '真格 × DELTA SPACE AI Meetup',
    );
    await calendar.getByRole('button', { name: /^2026-12-18/ }).click();
    const chosen = calendar.locator('.ev-entry[aria-pressed="true"]');
    await expect(chosen).toContainText('I Talk Party');
    await expect(chosen).toBeInViewport();
    await calendar.locator('.ev-stop[data-selected="true"] .ev-details').click();
    await expect(page.locator('.ev-story')).not.toContainText(/主办|协办|合办|承办/);
    await expect(page.getByRole('dialog').locator('.ev-ticket img')).toHaveAttribute(
      'src',
      /tickets\/ds-20261218-1900\.png$/,
    );
    const saved = page.waitForEvent('download');
    await page.getByRole('link', { name: /保存纪念票/ }).click();
    expect((await saved).suggestedFilename()).toBe('ds-20261218-1900.png');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await page
      .locator('#calendar')
      .getByText(/收藏票册/)
      .click();
    const book = page.getByRole('dialog');
    await book.getByRole('button', { name: '11 月' }).click();
    const covers = book.locator('.ev-shelf .ev-row');
    await expect(covers.first()).toBeVisible();
    await covers.first().click();
    await expect(book.locator('a[download]')).toHaveAttribute('href', /v2\/tickets\/ds-202611/);
    await book.getByRole('button', { name: /返回收藏票册/ }).click();
    await expect(book.getByRole('button', { name: '11 月' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await book.getByRole('button', { name: '看列表' }).click();
    await expect(book.locator('.ev-shelf')).toHaveCount(0);
    await expect(book.locator('.ev-row img:not([data-cohost])')).toHaveCount(0);
    await expect(book.locator('.ev-row [data-credit]')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: '上月', exact: true }).click();
    await page.getByRole('button', { name: '2026-11-26 · 2 场' }).click();
    await expect(chosen).toHaveAttribute('data-date', '2026-11-26');
    await calendar
      .locator('.ev-entry[data-date="2026-11-26"]')
      .filter({ hasText: '19:00' })
      .click();
    await expect(chosen).toContainText('BITES');
    await calendar.locator('.ev-entry[data-date="2026-12-18"]').click();
    await expect(calendar.getByRole('button', { name: /^2026-12-18/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await calendar.getByRole('button', { name: '2026-12-31' }).click();
    await expect(calendar.getByText('当日暂无活动')).toBeVisible();
    await expect(chosen).toHaveCount(0);
    await page.getByRole('button', { name: '空间使用' }).click();
    await calendar.getByRole('button', { name: /^2026-12-29/ }).click();
    await expect(calendar.locator('.ev-rooms')).toContainText('场地已占用');
    await expect(calendar.locator('.ev-rooms a')).toHaveCount(0);
    await page.locator('.ds-top a[href="#projects"]').click();
    const projects = page.locator('#projects');
    await expect(projects).toBeInViewport();
    await expect(projects).toContainText('Poco-AI');
    await expect(projects).not.toContainText(/回声笔记|展示示例/);
    await projects.getByRole('button', { name: /看项目故事/ }).click();
    await expect(projects.getByRole('heading', { name: 'Agentero' })).toBeVisible();
    await expect(projects.getByRole('link', { name: /开源项目/ })).toHaveAttribute(
      'href',
      /github.com\/poco-ai\/Agentero/i,
    );
    await projects.getByRole('button', { name: /我也想入驻/ }).click();
    await expect(projects).toContainText('入驻咨询');
    await projects.getByRole('button', { name: /再看看 Poco-AI/ }).click();
    await expect(page.locator('#partners')).toBeHidden();
    await expect(page.locator('.ds-top a[href="#projects"]')).toHaveText('项目');
    await page.locator('.ds-top a[href="#partners"]').click();
    const partners = page.locator('#partners');
    await expect(partners).toBeInViewport();
    await expect(partners.locator('.partner-filter,.ds-wall button > span')).toHaveCount(0);
    await expect(partners.locator('.ds-wall img')).toHaveCount(24);
    await partners.getByRole('button', { name: '天册律师事务所' }).click();
    await expect(page.locator('dialog .tian-mark')).toHaveCSS('overflow', 'hidden');
    await page.keyboard.press('Escape');
    await partners.getByRole('button', { name: '华为', exact: true }).click();
    await expect(page.getByRole('dialog').getByRole('heading')).toHaveText('华为');
    await expect(page.locator('.partner-activities')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(partners.locator('.ds-stage')).toHaveCSS('isolation', 'auto');
    await partners.getByRole('button', { name: 'ITP', exact: true }).click();
    await page
      .locator('.partner-activities')
      .getByRole('button', { name: /AI 奇妙夜/ })
      .click();
    await expect(page.locator('.ev-story h2')).toContainText('奇妙夜');
    await page.keyboard.press('Escape');
    await expect(page.locator('#group,.ds-people,a[href="#group"]')).toHaveCount(0);
    await partners.getByRole('link', { name: /联系合作/ }).click();
    await expect(page.locator('#contact')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });

test('现场照片只在可见时轮播，支持暂停和手动切换', async ({ page }) => {
  await page.goto('/#events');
  const events = page.locator('#events');
  const active = events.locator('.ev-name');
  const first = await active.textContent();
  await expect(active).not.toHaveText(first!, { timeout: 10000 });
  await events.getByRole('button', { name: '暂停轮播' }).click();
  await expect(events.locator('.ev-clock')).toHaveCSS('animation-play-state', 'paused');
  await events.getByRole('button', { name: '上一场现场回顾' }).click();
  await expect(active).toHaveText(first!);
  await events.getByRole('button', { name: '播放轮播' }).click();
  await expect(events.locator('.ev-clock')).toHaveCSS('animation-play-state', 'running');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(events.locator('.ev-clock')).toHaveCSS('animation-name', 'none');
});

test('空间内连续滚动，活动、项目与伙伴只按点击切换', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 692 });
  await page.goto('/');
  await expect(page.locator('#home')).toHaveClass(/in-view/);
  await expect(page.locator('html')).toHaveCSS('scroll-snap-type', 'none');
  const light = page.locator('.ds-backdrop');
  await expect(light).toHaveCSS('position', 'fixed');
  const bounds = await light.boundingBox();
  await page.mouse.move(700, 400);
  await page.mouse.wheel(0, 96);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(96);
  await page.waitForTimeout(450);
  expect(await page.evaluate(() => scrollY)).toBe(96);
  const endOfStory = await page
    .locator('#unfinished')
    .evaluate((el) => (el as HTMLElement).offsetTop);
  await page.evaluate(() => { (window as Window & {scrollSettled?:Promise<void>}).scrollSettled = new Promise<void>(resolve => window.addEventListener("scrollend",()=>resolve(), {once:true})); });
  await page.mouse.wheel(0, 4300);
  await page.evaluate(() => (window as Window & {scrollSettled?:Promise<void>}).scrollSettled);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(endOfStory);
  await expect(page.locator('#unfinished')).toBeInViewport({ ratio: 0.99 });
  await expect(page.locator('#events')).toBeHidden();
  await page.mouse.wheel(0, -120);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(endOfStory - 120);
  expect(await light.boundingBox()).toEqual(bounds);
  await page.locator('.ds-top a[href="#projects"]').click();
  await expect(page.locator('#projects')).toBeInViewport({ ratio: 0.99 });
  await page.mouse.wheel(0, 175);
  await expect(page.locator('.ds-screen:visible')).toHaveCount(1);
  await expect(page.locator('#partners')).toBeHidden();
  await page.locator('.ds-top a[href="#partners"]').click();
  await expect(page.locator('#partners')).toBeInViewport();
  await page.goBack();
  await expect(page.locator('#projects')).toBeInViewport();
  await page.locator('.ds-top a[href="#space"]').click();
  await expect(page.locator('#space')).toBeInViewport();
  expect(await light.boundingBox()).toEqual(bounds);
});

test('手机上的光带只做局部变化，减少动态效果时保持静止', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#unfinished');
  const sky = page.locator('.ds-backdrop');
  const sunset = sky.locator('[data-sky="unfinished"]');
  await expect(sunset).toHaveCSS('opacity', '1');
  await expect(sunset.locator('.sky-glow').first()).not.toHaveCSS('animation-name', 'none');
  const box = await sky.boundingBox();
  await page.mouse.wheel(0, 360);
  await expect(page.locator('#events')).toBeHidden();
  await expect(page.locator('#unfinished')).toBeInViewport();
  await expect(sky.locator('.liquid-intro')).toBeHidden();
  await page.locator('.ds-top a[href="#home"]').last().click();
  await expect(page.locator('#home')).toBeInViewport({ ratio: 0.95 });
  await page.mouse.wheel(0, 360);
  await expect(sky.locator('.liquid-intro')).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(sky.locator('.liquid-intro')).toBeHidden();
  await expect(sunset.locator('.sky-glow').first()).toHaveCSS('animation-name', 'none');
  expect(await sky.boundingBox()).toEqual(box);
});

test('下载导览时只显示蓝图和背景，完成后自动进入', async ({ page }) => {
  let resume!: () => void;
  const download = new Promise<void>((resolve) => { resume = resolve; });
  await page.route('**/tour/assets/three.min.js', async (route) => {
    await download;
    await route.continue();
  });
  await page.goto('/tour/index.html', { waitUntil: 'commit' });
  const strip = page.locator('#construction');
  try {
    await expect(strip).toBeVisible();
    await expect(page.locator('#loading .arrival-cool')).toHaveCSS('animation-name', 'arrival-drift');
    await expect(page.locator('#loading img, #loading .caption')).toHaveCount(0);
    await expect(strip).toHaveAccessibleName(/路演厅/);
    // A rendered canvas must contain both the blueprint and a coloured section.
    await expect.poll(() => strip.evaluate((el: HTMLCanvasElement) => {
      const copy = document.createElement('canvas');
      copy.width = 120;
      copy.height = 30;
      const ctx = copy.getContext('2d')!;
      ctx.drawImage(el, 0, 0, 120, 30);
      const data = ctx.getImageData(0, 15, 120, 6).data;
      let warm = false;
      let blue = false;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] > data[i + 2] + 45) warm = true;
        if (data[i + 2] > data[i] + 30) blue = true;
      }
      return warm && blue;
    })).toBe(true);
    await expect(page.locator('#loading button')).toHaveCount(0);
  } finally {
    resume();
  }
  await expect(page.locator('#loading')).toBeHidden({ timeout: 30000 });
  await expect(page.locator('#room')).toHaveText('前台');
});

test('DS 模拟器使用共享蓝图，自动进入换装页，保留访客外观', async ({ page }) => {
  const worker = page.waitForEvent('worker', {
    predicate: (w) => w.url().endsWith('/tour/blueprint.js'),
  });
  await page.goto('/simulator/index.html', { waitUntil: 'commit' });
  await expect(page.locator('#ds-construction')).toBeVisible();
  await expect(page.locator('#ds-arrival button')).toHaveCount(0);
  await worker;
  await expect(page.locator('#dresser[open]')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('#ds-arrival')).toHaveCount(0);
  await page.locator('#wearFit').click();
  await expect(page.locator('#dresser')).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('#ds-arrival')).toHaveCount(0);
  await expect(page.locator('#dresser')).toBeHidden();
  await expect(page.locator('#tag')).toBeVisible();
});

test('3D 导览在减少动态效果模式下直接进入', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/tour/index.html');
  await expect(page.locator('#loading')).toBeHidden({ timeout: 30000 });
  await expect(page.locator('body')).not.toHaveClass(/arriving/);
  await expect(page.locator('#place')).toBeVisible();
  await expect(page.locator('#room')).toHaveText('前台');
});

test('导览保留手册原图与三角（Δ）饭团完整海报', async ({ page }) => {
  await page.goto('/#series');
  const guide = page.locator('#series');
  await guide.getByRole("button",{name:"主题 IP"}).click();
  await guide.getByRole('button',{name:'放大查看迭代研究所'}).click();
  await expect(page.locator('dialog')).not.toContainText('生产知识');
  await page.keyboard.press('Escape');
  await guide.getByRole('button', { name: '放大查看迭代游乐园' }).click();
  await expect(page.locator('dialog').getByText(/7:55.*见面会/)).toHaveCount(1);
  await expect(page.locator('dialog img')).toHaveAttribute('src', /ip-play.png/);
  await page.keyboard.press('Escape');
  await guide.getByRole('button',{name:'常态化活动'}).click();
  await guide.getByRole('button', { name: '放大查看三角（Δ）饭团' }).click();
  await expect(page.locator('dialog img')).toHaveAttribute('src', /regular-bites.png/);
});
test('活动导览切换到路演日并打开原图',async({page})=>{
 await page.goto('/#series');
 await page.getByRole('button',{name:'常态化活动',exact:true}).click();
 await expect(page.locator("#series button img")).toHaveCount(4);
 const tops=await page.locator("#series button img").evaluateAll(imgs=>imgs.map(img=>img.getBoundingClientRect().top));
 expect(Math.max(...tops)-Math.min(...tops)).toBeLessThan(2);
 await page.getByRole('button',{name:'放大查看迭代路演日'}).click();
 await expect(page.locator('dialog img')).toHaveAttribute('src',/regular-roadshow.png/);
});
