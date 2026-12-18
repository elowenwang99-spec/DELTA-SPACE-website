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
    await expect(page.locator('#projects + #group')).toHaveCount(1);
    await page.getByRole('link', { name: 'Delta Group', exact: true }).click();
    await page.getByRole('button', { name: '认识成员 4', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.getByRole('link', { name: '合作伙伴' }).click();
    await expect(page.locator('.ds-wall img')).toHaveCount(24);
    await expect(page.locator('.ds-wall img').first()).toHaveCSS(
      'background-color',
      'rgb(245, 245, 247)',
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
