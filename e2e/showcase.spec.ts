import { test, expect } from '@playwright/test';
for (const width of [1440, 390])
  test('官网浏览 ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto('/');
    await page.getByText('探索空间').click();
    await expect(page.getByRole('button',{name:/空间导览/})).toBeVisible();
    await page.getByRole('link', { name: '活动', exact: true }).click();
    await page.getByRole('button', { name: '下一品牌' }).click();
    await expect(page.getByText(/BITES ·/)).toBeVisible();
    await page.locator('#events').getByText('活动日历').click();
    await page.getByRole('button', { name: '空间使用' }).click();
    await expect(page.locator('#projects,#group')).toHaveCount(0);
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
test('品牌手册与空间使用',async({page})=>{
 await page.goto('/#series');
 await expect(page.getByText('Delta Group',{exact:false})).toHaveCount(0);
 await expect(page.locator('a[href*="projects"]')).toHaveCount(0);
 await page.getByRole('button',{name:'三大主题 IP'}).click();
 await expect(page.getByText('迭代研究所',{exact:true})).toBeVisible();
 await expect(page.locator(".ip-art img")).toHaveCount(3);
 await page.locator(".ip-art").first().click();
 await expect(page.locator("dialog .ip-full")).toBeVisible();
 await page.keyboard.press("Escape");
 await page.getByRole('button',{name:'常态化活动'}).click();
 await expect(page.getByText('爆米花客厅',{exact:true})).toBeVisible();
 await expect(page.locator(".regular .ip-art img")).toHaveCount(3);
 await page.locator(".regular .ip-art").last().click();
 await expect(page.locator("dialog img")).toHaveAttribute("src",/regular-bites.png/);
});
