import { expect, test } from '@playwright/test';

const baseUrl = 'http://127.0.0.1:4174';

function watchRuntimeErrors(page: import('@playwright/test').Page) {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

test('wildlife route refreshes directly and switches between resource care modules', async ({ page }) => {
  const errors = watchRuntimeErrors(page);
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`${baseUrl}/#/resource-care/wildlife`);

  await expect(page.getByRole('heading', { name: '资源管护 - 野生动物保护' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: '资源管护 - 野生动物保护' })).toBeVisible();

  await page.getByRole('link', { name: '智慧防火' }).click();
  await expect(page.getByRole('heading', { name: '资源管护 - 智慧防火监管' })).toBeVisible();
  await expect(page).toHaveURL(/#\/resource-care\/fire$/);

  await page.getByRole('link', { name: '野生动物保护' }).click();
  await expect(page.getByRole('heading', { name: '资源管护 - 野生动物保护' })).toBeVisible();
  await expect(page).toHaveURL(/#\/resource-care\/wildlife$/);

  await page.getByRole('link', { name: '有害生物防控' }).click();
  await expect(page.getByRole('heading', { name: '资源管护 - 有害生物防控' })).toBeVisible();
  await page.getByRole('link', { name: '野生动物保护' }).click();
  await expect(page.getByRole('heading', { name: '资源管护 - 野生动物保护' })).toBeVisible();

  await page.getByRole('link', { name: '数据总览' }).click();
  await page.getByRole('link', { name: '野生动物保护' }).click();
  await expect(page).toHaveURL(/#\/resource-care\/wildlife$/);
  expect(errors).toEqual([]);
});

test('wildlife filters, detections, devices and review state update in place', async ({ page }) => {
  const errors = watchRuntimeErrors(page);
  const failedImages: string[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'image' && !response.ok()) {
      failedImages.push(`${response.status()} ${response.url()}`);
    }
  });

  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`${baseUrl}/#/resource-care/wildlife`);

  await expect(page.locator('.wildlife-record-card')).toHaveCount(8);
  await page.getByLabel('搜索物种名称').fill('豹猫');
  await expect(page.locator('.wildlife-record-card')).toHaveCount(1);
  await expect(page.locator('.wildlife-record-card')).toContainText('豹猫');

  await page.getByRole('button', { name: '重置筛选' }).click();
  await page.getByLabel('按日期筛选').fill('2026-07-08');
  await expect(page.locator('.wildlife-record-card')).toHaveCount(1);
  await expect(page.locator('.wildlife-record-card')).toContainText('梅花鹿');

  await page.getByRole('button', { name: '重置筛选' }).click();
  await page.getByLabel('按置信度筛选').selectOption({ label: '80%以下' });
  await expect(page.locator('.wildlife-record-card')).toHaveCount(1);
  await page.getByRole('button', { name: '重置筛选' }).click();

  await page.locator('.wildlife-record-card').filter({ hasText: '冷杉坪红外相机' }).first().click();
  await expect(page.locator('.wildlife-detection-box')).toHaveCount(3);
  await expect(page.locator('.wildlife-device-point.is-selected')).toHaveAttribute('title', /冷杉坪红外相机/);
  await page.getByRole('button', { name: '查看梅花鹿识别详情' }).first().click();
  await expect(page.locator('.wildlife-detail-panel')).toContainText('卧息');

  await page.getByRole('button', { name: '筛选云杉谷红外相机抓拍记录' }).click();
  await expect(page.getByLabel('按设备筛选')).toHaveValue('WLD-IR-02');
  await expect(page.locator('.wildlife-record-card')).toHaveCount(1);
  await expect(page.locator('.wildlife-detail-panel')).toContainText('豹猫');

  await expect(page.locator('.wildlife-topbar__metrics')).toContainText('4 条');
  await page.getByRole('button', { name: '确认识别' }).click();
  await expect(page.locator('.wildlife-detail-panel')).toContainText('已确认');
  await expect(page.locator('.wildlife-topbar__metrics')).toContainText('3 条');

  await page.getByRole('button', { name: '标记误识别' }).click();
  await expect(page.locator('.wildlife-detail-panel')).toContainText('误识别');
  await expect(page.locator('.wildlife-feedback')).toContainText('有效统计中排除');

  await expect(page.locator('.wildlife-visual-stage img')).toHaveAttribute('src', /resource-care\/wildlife\/leopard-cat\.jpg/);
  await page.screenshot({ path: 'test-results/wildlife-1920.png', fullPage: true });
  expect(failedImages).toEqual([]);
  expect(errors).toEqual([]);
});

test('wildlife protection remains readable at a narrower desktop viewport', async ({ page }) => {
  const errors = watchRuntimeErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/#/resource-care/wildlife`);

  await expect(page.locator('.wildlife-ai-panel')).toBeVisible();
  await expect(page.locator('.wildlife-map-panel')).toBeVisible();
  await expect(page.locator('.wildlife-review-actions')).toBeVisible();
  await expect(page.locator('.insight-tray summary')).toBeVisible();
  await page.locator('.insight-tray summary').click();
  await expect(page.locator('.wildlife-bottom')).toBeVisible();
  await page.screenshot({ path: 'test-results/wildlife-1440.png', fullPage: true });
  expect(errors).toEqual([]);
});
