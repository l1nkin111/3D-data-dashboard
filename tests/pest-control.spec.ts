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

test('dashboard, fire care and pest control routes switch without refresh', async ({ page }) => {
  const errors = watchRuntimeErrors(page);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`${baseUrl}/#/resource-care/pest-control`);

  await expect(page.getByRole('heading', { name: '资源管护 - 有害生物防控' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: '资源管护 - 有害生物防控' })).toBeVisible();

  await page.getByRole('link', { name: '智慧防火' }).click();
  await expect(page.getByRole('heading', { name: '资源管护 - 智慧防火监管' })).toBeVisible();
  await expect(page).toHaveURL(/#\/resource-care\/fire$/);

  await page.getByRole('link', { name: '有害生物防控' }).click();
  await expect(page.getByRole('heading', { name: '资源管护 - 有害生物防控' })).toBeVisible();
  await expect(page).toHaveURL(/#\/resource-care\/pest-control$/);

  await page.getByRole('link', { name: '数据总览' }).click();
  await expect(page.getByRole('heading', { name: '数智国有林场生态监测平台' })).toBeVisible();
  await page.getByRole('link', { name: '有害生物防控' }).click();
  await expect(page.getByRole('heading', { name: '资源管护 - 有害生物防控' })).toBeVisible();
  await expect(page).toHaveURL(/#\/resource-care\/pest-control$/);
  expect(errors).toEqual([]);
});

test('pest filters, linked selection and disposal workflow update in place', async ({ page }) => {
  const errors = watchRuntimeErrors(page);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`${baseUrl}/#/resource-care/pest-control`);

  const alertFilters = page.locator('.pest-alert-filters select');
  await alertFilters.nth(0).selectOption({ label: '松材线虫病' });
  await alertFilters.nth(1).selectOption({ label: '高风险' });
  await expect(page.locator('.pest-alert-card')).toHaveCount(2);
  await expect(page.locator('.pest-map-panel .panel-badge')).toContainText('2 / 6');

  await alertFilters.nth(0).selectOption({ label: '全部' });
  await alertFilters.nth(1).selectOption({ label: '全部' });
  await page.locator('.pest-alert-card').filter({ hasText: '白鹭溪桉树林区' }).click();
  await expect(page.locator('.pest-detail-panel')).toContainText('白鹭溪桉树林区');
  await expect(page.locator('.pest-ai-visual__top')).toContainText('白鹭溪 AI 摄像机');
  await expect(page.locator('.pest-map-point.is-selected')).toHaveCount(1);

  await page.locator('.pest-map-point[title*="南岭桉树试验林"]').click();
  await expect(page.locator('.pest-detail-panel')).toContainText('南岭桉树试验林');
  await expect(page.locator('.pest-ai-visual__top')).toContainText('南岭多光谱无人机');

  const resultFilters = page.locator('.pest-result-filters select');
  await resultFilters.nth(1).selectOption({ label: '松材线虫病' });
  await resultFilters.nth(2).selectOption({ label: '高风险' });
  await expect(page.locator('.pest-result-list button')).toHaveCount(2);
  await page.locator('.pest-detection-box').last().click();
  await page.locator('.pest-detail-tabs').getByRole('button', { name: '识别' }).click();
  await expect(page.locator('.pest-detail-panel')).toContainText('AI-260710-103');

  await page.locator('.pest-alert-card').filter({ hasText: '云杉谷北坡松林' }).click();
  await page.locator('.pest-disposal-actions').getByRole('button', { name: '确认预警' }).click();
  await expect(page.locator('.pest-disposal-panel')).toContainText('已确认');

  await page.locator('.pest-plan-button').click();
  await expect(page.locator('.pest-plan-view')).toContainText('疫木定位与分区清理');
  await page.locator('.pest-adopt-button').click();
  await expect(page.locator('.pest-disposal-panel')).toContainText('处置中');
  await expect(page.locator('.pest-record-list')).toContainText('采用方案');

  await page.locator('.pest-alert-card').filter({ hasText: '南岭桉树试验林' }).click();
  await page.locator('.pest-disposal-actions').getByRole('button', { name: '标记误报' }).click();
  await expect(page.locator('.pest-disposal-panel')).toContainText('已完成');
  await expect(page.locator('.pest-feedback')).toContainText('已标记误报并关闭');
  await expect(page.locator('.pest-status-grid').getByText('2', { exact: true })).toHaveCount(3);
  await expect(page.locator('.pest-topbar__metrics')).toContainText('33%');

  await page.screenshot({ path: 'test-results/pest-control-1920.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('pest control remains usable at a narrower desktop viewport', async ({ page }) => {
  const errors = watchRuntimeErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/#/resource-care/pest-control`);

  await expect(page.locator('.pest-map-panel')).toBeVisible();
  await expect(page.locator('.pest-ai-panel')).toBeVisible();
  await expect(page.locator('.pest-plan-button')).toBeVisible();
  await page.screenshot({ path: 'test-results/pest-control-1440.png', fullPage: true });
  expect(errors).toEqual([]);
});
