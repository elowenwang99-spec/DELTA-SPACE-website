import { test, expect } from '@playwright/test';
test('选择角色、前台、旋转、扭蛋、背包、跨房间', async ({ page }) => {
  await page.goto('/');
  await page.getByText('栗子').click();
  await page.getByText('进入空间').click();
  await page.getByText('打个招呼').first().click();
  await expect(page.getByText('今天想找到什么？')).toBeVisible();
  for (const [width, height] of [
    [390, 844],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.getByText('自己逛逛')).toBeVisible();
  }
  await page.getByText('自己逛逛').click();
  await page.getByText('扭蛋机').first().click();
  await page.getByText('转一下').click();
  await expect(page.getByText(/已收入背包/)).toBeVisible();
  await page.getByLabel('关闭').click();
  await page.getByLabel('背包').click();
  await expect(page.locator('dialog').getByText('主大厅')).toBeVisible();
  await page.getByLabel('关闭').click();
  await page.getByLabel('地图').click();
  await page.locator('dialog').getByText('路演区').click();
  await page.getByRole('button', { name: '活动日历', exact: true }).click();
  await expect(page).toHaveURL(/events/);
});
test('兴趣与取消、限定隔离、分享图', async ({ page }) => {
  await page.goto('/ideas/afternoon');
  await page.getByText('我感兴趣').click();
  await page.getByText(/已感兴趣/).click();
  await expect(page.getByText('我感兴趣')).toBeEnabled();
  expect((await page.request.get('/letters/room')).status()).toBe(404);
  const card = await page.request.get('/api/card?path=/letters/begin');
  expect(card.headers()['content-type']).toBe('image/png');
});
