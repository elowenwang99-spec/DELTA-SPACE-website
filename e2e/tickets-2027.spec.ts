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
      await expect(page.locator('#ticket')).toHaveAttribute('src', /DS-09\.png/);
      await expect(page.locator('#to')).toHaveText(
        params.includes('event') ? '给五源资本的朋友' : '当一个年轻人 · 决定创业',
      );
    }
    if (params.includes('folder')) await expect(page.locator('#folderIndex')).toHaveText('1 / 2');
    else await expect(page.locator('#folder')).toBeHidden();
  }
});
