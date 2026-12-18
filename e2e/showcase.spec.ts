import { test, expect } from '@playwright/test';
for (const width of [1440, 390])
  test('官网浏览 ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto('/');
    await page.getByText('探索空间').click();
    await page.getByRole('button', { name: /空间导览/ }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.getByRole('link', { name: '活动', exact: true }).click();
    await page.getByRole('button', { name: '下一品牌' }).click();
    await expect(page.getByText(/BITES ·/)).toBeVisible();
    await page.locator('#events').getByText('活动日历').click();
    await page.getByRole('button', { name: '空间使用' }).click();
    await page.locator('.ds-top a[href="#projects"]').click();
    await expect(page.locator('#projects h3')).toBeInViewport();
    await expect(page.locator('#projects + #partners')).toHaveCount(1);
    await expect(page.locator('.ds-top a[href="#projects"]')).toHaveText('项目');
    await page.locator('#projects .ds-next').click();
    await expect(page.locator('#partners + #group + #contact')).toHaveCount(1);
    await page.locator('#partners .ds-next').click();
    await page.getByRole('button', { name: '认识成员 4', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#group .ds-people')).toHaveCount(1);
    await expect(page.locator('.ds-wall img')).toHaveCount(24);
    await expect(page.locator('.ds-wall img').first()).toHaveCSS(
      'background-color',
      'rgb(245, 245, 247)',
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });

test('关于空间一次大幅滚动只前进一屏', async ({page}) => {
  await page.setViewportSize({width:1440,height:692});
  await page.goto('/');
  await page.locator('.ds-top a[href="#space"]').click();
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(692);
  await page.mouse.move(700,400);
  await page.mouse.wheel(0,4300);
  await page.waitForTimeout(1100);
  await expect(page.locator('#gate')).toBeInViewport({ratio:0.95});
});
