import { test, expect } from '@playwright/test';
test('活动直达', async ({ page }) => {
  await page.goto('/events');
  await expect(page.getByRole('heading', { name: '活动列表' })).toBeVisible();
});
