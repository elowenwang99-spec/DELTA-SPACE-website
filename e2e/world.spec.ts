import { test, expect } from '@playwright/test';
test('选择角色、前台、旋转、扭蛋、背包、跨房间', async ({ page }) => {
  await page.goto('/world');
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
test('同回合只抽一次，未领取的限定内容不下发', async ({ request, baseURL }) => {
  const headers = { origin: baseURL! };
  const post = async (data: object) =>
    (await request.post('/api/collection', { headers, data })).json();
  const list = await post({ owned: [], claims: { '信封:room': 'invalid' } });
  expect(list).toContainEqual(
    expect.objectContaining({
      key: '票根:ds-20261218-1900',
      ticket: '/media/events/v2/tickets/ds-20261218-1900.png',
    }),
  );
  expect(list).not.toContainEqual(expect.objectContaining({ key: '票根:ds-20261222-1830' }));
  expect(list.some((p: { body?: string }) => p.body)).toBe(false);
  const data = { owned: list.map((p: { key: string }) => p.key), round: crypto.randomUUID() };
  const first = await post(data);
  expect(first.proof).toBeTruthy();
  expect(await post({ ...data, owned: [] })).toEqual(first);
});
test('快速二次点击只发起一次抽取', async ({ page }) => {
  let calls = 0;
  await page.route('**/api/collection', (route) => {
    calls++;
    return route.fulfill({ json: { key: '建筑:lobby', title: '主大厅', url: '#0' } });
  });
  await page.goto('/?room=lobby&focus=gacha');
  await page.getByText('进入空间').click();
  const button = page.locator('.capsule');
  await button.click();
  await expect(page.getByText('再抽一次')).toBeVisible();
  await button.evaluate((el) => (el as HTMLButtonElement).click());
  await page.waitForTimeout(180);
  expect(calls).toBe(1);
});
test('偶遇、灯光、点击实物与减少动态效果', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/world');
  await page.getByText('进入空间').click();
  const guest = page.getByLabel('和路过的访客聊天');
  await expect(guest).toHaveCSS('animation-name', 'none');
  await guest.click();
  await page.getByText('去扭蛋机').click();
  await expect(page.getByText('转一下')).toBeVisible();
  await page.getByLabel('关闭').click();
  await page.getByLabel('调暗灯光').click();
  await expect(page.locator('.room')).toHaveAttribute('data-dim', 'true');
  await page.locator('.object').nth(1).click();
  await expect(page.getByText('今天想找到什么？')).toBeVisible();
  await page.getByText('参加活动').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.player')).toBeInViewport({ ratio: 0.95 });
});
