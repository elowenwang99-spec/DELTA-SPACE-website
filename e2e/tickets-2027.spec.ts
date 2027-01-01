import { test, expect } from '@playwright/test';

const pageUrl = '/tickets-2027/index.html';
const ids = ['DS-08', 'DS-09', 'DS-13', 'DS-16', 'DS-18', 'DS-23', 'DS-32'];
const first = { to: '甲', salute: '给甲', ids: ['DS-09'], greeting: ['甲的来信', '新年好'] };
const second = {
  to: '乙',
  salute: '给乙',
  ids,
  greeting: ['乙的来信', '新年好'],
  mark: 'marks/DS-08.png',
};
const letters = { first, second, duplicate: { ...first, ids: ['DS-09', 'DS-09'] } };

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

test.beforeEach(async ({ page }) => {
  await page.route('**/letters.js*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: 'const partnerLetters=' + JSON.stringify(letters) + ';',
    }),
  );
});

test('阳澄湖创客大赛原二维码打开正式纪念票', async ({ page }) => {
  await page.goto(pageUrl + '?ticket=DS-33');
  await expect(page.locator('#draw')).toHaveText('拆开新年信');
  await page.locator('#draw').click();
  await expect(page.locator('#result')).toHaveClass(/revealed/);
  await expect(page.locator('#notice')).toBeHidden();
  await expect(page.locator('#ticket')).toHaveAttribute('src', /DS-33\.png/);
  await expect(page.locator('#memory')).toContainText('这场比赛');
  await expect(page.locator('#save')).toHaveText('保存新年贺卡');
});

test('通用信换掉旧版固定票，关闭重开后继续随机抽完整轮', async ({ page, context }) => {
  await page.goto(pageUrl);
  await page.evaluate(() => localStorage.setItem('ds:letter:2027', 'DS-01'));
  await page.reload();
  await page.locator('#draw').click();
  await expect(page.locator('#result')).toHaveClass(/revealed/);
  const initial = await page.locator('#ticket').getAttribute('src');
  expect(initial).not.toContain('DS-01.png');
  await page.close();

  const reopened = await context.newPage();
  await reopened.goto(pageUrl);
  await reopened.locator('#letter').click();
  await expect(reopened.locator('#result')).toHaveClass(/revealed/);
  const ticket = reopened.locator('#ticket');
  const again = reopened.getByRole('button', { name: '再拆一封' });
  const round = [initial, await ticket.getAttribute('src')];
  while (round.length < 32) {
    await again.click();
    await expect(again).toBeEnabled();
    round.push(await ticket.getAttribute('src'));
  }
  expect(new Set(round.slice(0, 31)).size).toBe(31);
  expect(round.slice(0, 31).join()).toContain('DS-33.png');
  expect(round[31]).not.toBe(round[30]);
});

test('通用信在浏览器禁用存储时仍能连续拆出不同的票', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('storage blocked');
      },
    });
  });
  await page.goto(pageUrl);
  await page.locator('#draw').click();
  await expect(page.locator('#result')).toHaveClass(/revealed/);
  const ticket = page.locator('#ticket');
  const previous = await ticket.getAttribute('src');
  await page.locator('#again').click();
  await expect(ticket).not.toHaveAttribute('src', previous!);
});

test('年度信封按时间收齐纪念票，翻票和票册不夹带预告、不影响通用抽票', async ({ page }) => {
  await page.goto(pageUrl + '?folder=all');
  await page.locator('#draw').click();
  await expect(page.locator('#folderIndex')).toHaveText('1 / 31');
  await expect(page.locator('#again')).toBeHidden();
  await expect(page.locator('#ticket')).toHaveAttribute('src', /DS-01\.png/);
  await page.locator('#forwardTicket').click();
  await expect(page.locator('#ticket')).toHaveAttribute('src', /DS-07\.png/);
  await page.locator('#backTicket').click();
  await expect(page.locator('#ticket')).toHaveAttribute('src', /DS-01\.png/);
  await page.locator('#collection').click();
  await expect(page.locator('#sheets button')).toHaveCount(31);
  await expect(page.locator('#sheets button').last()).toHaveAttribute('data-id', 'DS-33');
  await expect(page.locator('[data-id="DS-33"]')).toHaveCount(1);
  expect(await page.evaluate(() => localStorage.getItem('ds:draw:2027:round'))).toBeNull();
});

test('正常动效下年度信逐张出信，支持跳过、翻票、重播', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(pageUrl + '?folder=all');
  await page.locator('#letter').click();
  const papers = page.locator('.unsealing .insert img');
  await expect(papers).toHaveCount(31);
  const sources = await papers.evaluateAll((images) =>
    images.map((img) => (img as HTMLImageElement).src.match(/DS-\d+/)?.[0]),
  );
  expect(new Set(sources).size).toBe(31);
  expect(sources).toContain('DS-33');
  await page.locator('#skip').click();
  await expect(page.locator('#result')).toHaveClass(/revealed/);
  await page.locator('#forwardTicket').click();
  await expect(page.locator('#folderIndex')).toHaveText('2 / 31');
  await expect(page.locator('.turning-paper')).toHaveCount(0);
  await page.locator('#replay').click();
  await expect(papers).toHaveCount(31);
  // At full spread three runs show all 31 faces, stacked vertically.
  await expect.poll(() => papers.evaluateAll((images) => {
    const boxes = images.map((img) => img.getBoundingClientRect());
    return boxes.length === 31 && boxes[0].left < boxes[22].left &&
      boxes[22].left < boxes[11].left && boxes.every((b, i) =>
        b.width > innerWidth * 0.6 && (i % 11 === 0 || b.top > boxes[i - 1].top + 20));
  }), { timeout: 10000, intervals: [150, 200] }).toBeTruthy();
  await expect(page.locator('#result')).toHaveClass(/revealed/, { timeout: 15000 });
  await expect(page.locator('#folderIndex')).toHaveText('1 / 31');
  await expect(page.locator('#skip')).toBeHidden();
});

test('合作方的相邻票提前加载，滑动跟手，轻划收回，连续翻页不卡在上一张', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const nextFace = page.waitForResponse(/tickets\/DS-09\.png/);
  await page.goto(pageUrl + '?letter=second');
  await page.locator('#draw').click();
  await page.locator('#skip').click();
  await expect(page.locator('#result')).toHaveClass(/revealed/);
  expect((await nextFace).ok()).toBeTruthy();
  const drag = async (type: string, x: number) =>
    page.locator('#expand').evaluate((el, { type, x }) => {
      const t = new Touch({ identifier: 1, target: el, clientX: x, clientY: 200 });
      el.dispatchEvent(new TouchEvent(type, {
        bubbles: true, touches: type === 'touchend' ? [] : [t], changedTouches: [t],
      }));
    }, { type, x });
  await drag('touchstart', 220);
  await drag('touchmove', 190);
  await expect(page.locator('.turning-paper')).toBeVisible();
  await drag('touchend', 190);
  await expect(page.locator('.turning-paper')).toHaveCount(0);
  await expect(page.locator('#folderIndex')).toHaveText('1 / 7');
  await drag('touchstart', 220);
  await drag('touchmove', 110);
  const stack = page.locator('.turning-paper img');
  await expect(stack).toHaveCount(2);
  await expect(stack.first()).toHaveAttribute('src', /DS-08\./);
  await expect(stack.last()).toHaveAttribute('src', /DS-09\./);
  const front = () => stack.evaluateAll((cards) =>
    Number(getComputedStyle(cards[0]).zIndex) > Number(getComputedStyle(cards[1]).zIndex),
  );
  expect(await front()).toBeTruthy();
  await drag('touchmove', 10);
  expect(await front()).toBeFalsy();
  await drag('touchend', 10);
  await expect(page.locator('#folderIndex')).toHaveText('2 / 7');
  await expect(page.locator('.turning-paper')).toHaveCount(0);
  await page.locator('#forwardTicket').dblclick();
  await expect(page.locator('#folderIndex')).toHaveText('4 / 7');
  await expect(page.locator('#to')).toHaveText(second.salute);
  await expect(page.locator('.turning-paper')).toHaveCount(0);
});

test('同一张票按来信区分称呼和贺卡，翻票保留收件人', async ({ page }) => {
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      if (this.canvas.width === 1200 && this.canvas.height === 1600)
        this.canvas.dataset.printed = (this.canvas.dataset.printed ?? '') + args[0];
      return original.apply(this, args);
    };
    const encode = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function (...args) {
      if (this.dataset.printed) document.body.dataset.printed = this.dataset.printed;
      return encode.apply(this, args);
    };
  });
  for (const [name, recipient] of Object.entries({ first, second })) {
    await page.goto(pageUrl + '?letter=' + name);
    await expect(page.locator('#salute')).toHaveText(recipient.to);
    const mark = name === 'first' ? 'ds.svg' : second.mark;
    await expect(page.locator('#logo')).toHaveAttribute('src', mark);
    await page.locator('#draw').click();
    await expect(page.locator('#result')).toHaveClass(/revealed/);
    await expect(page.locator('#again')).toBeHidden();
    if (name === 'second') {
      await expect(page.locator('#folderIndex')).toHaveText('1 / 7');
      await page.locator('#forwardTicket').click();
      await expect(page.locator('#folderIndex')).toHaveText('2 / 7');
    }
    await expect(page.locator('#ticket')).toHaveAttribute('src', /DS-09\.png/);
    await expect(page.locator('#logo')).toHaveAttribute('src', mark);
    await expect(page.locator('#to')).toHaveText(recipient.salute);
    await expect(page.locator('#memory')).toHaveText(recipient.greeting.join('\n'));
    await page.locator('#save').click();
    await expect(page.locator('#viewer')).toBeVisible();
    await expect(page.locator('#download')).toHaveAttribute('href', /^data:image\/png/);
    expect(await page.locator('body').getAttribute('data-printed')).toContain(
      recipient.salute + recipient.greeting.join(''),
    );
    expect(await page.evaluate(() => localStorage.getItem('ds:letter:2027'))).toBeNull();
  }
});

test('混用、重复、空值和未知收件地址均不随机抽票', async ({ page }) => {
  for (const params of [
    'letter=',
    'letter=unknown',
    'letter=constructor',
    'letter=duplicate',
    'letter=first&letter=second',
    'letter=first&event=DS-09',
    'letter=first&ticket=DS-09',
    'letter=first&folder=DS-08,DS-09',
  ]) {
    await page.goto(pageUrl + '?' + params + '#album');
    await expect(page.locator('#unknown')).toBeVisible();
    await expect(page.locator('#intro')).toBeHidden();
    await expect(page.locator('#album')).toBeHidden();
  }
});

test('既有公众、专属、单场和多场地址保留各自的拆信方式', async ({ page }) => {
  for (const params of ['', '?event=DS-09', '?ticket=DS-09', '?folder=DS-09,DS-08']) {
    await page.goto(pageUrl + params);
    await page.locator('#draw').click();
    await expect(page.locator('#result')).toHaveClass(/revealed/);
    if (params) {
      await expect(page.locator('#again')).toBeHidden();
      await expect(page.locator('#ticket')).toHaveAttribute('src', /DS-09\.png/);
      await expect(page.locator('#to')).toHaveText(
        params.includes('event') ? '给五源资本的朋友' : '当一个年轻人 · 决定创业',
      );
    }
    if (params.includes('folder')) await expect(page.locator('#folderIndex')).toHaveText('1 / 2');
    else await expect(page.locator('#folder')).toBeHidden();
  }
});
