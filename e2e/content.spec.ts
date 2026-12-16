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
