import { test, expect } from '@playwright/test';
test('活动直达', async ({ page }) => {
  await page.goto('/events');
  await expect(page.getByRole('heading', { name: '活动列表' })).toBeVisible();
});
test('手机选择日期', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/events?month=2026-12');
  await page.getByLabel('2026-12-17', { exact: true }).click({ timeout: 3000 });
  await expect(page).toHaveURL(/day=17/);
});

test('仅空间使用标记非公开排期', async ({page}) => {
  await page.goto('/events');
  const date = page.getByLabel('2026-12-29',{exact:true});
  await expect(date).toHaveAttribute('data-dot','false');
  await page.getByRole('button',{name:'空间使用'}).click();
  await expect(date).toHaveAttribute('data-dot','true');
  await date.click();
  await expect(page.locator('.event-row')).toContainText('场地已占用');
  await expect(page.locator('a.event-row')).toHaveCount(0);
  await page.getByRole('button',{name:'活动日历'}).click();
  await expect(page.locator('.event-row')).toHaveCount(0);
});
