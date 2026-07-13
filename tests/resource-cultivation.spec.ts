import { expect, test } from '@playwright/test';

const baseUrl = 'http://127.0.0.1:4174';

function watchErrors(page: import('@playwright/test').Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  return errors;
}

test('resource cultivation route, shared navigation and browser history stay in sync', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`${baseUrl}/#/resource-cultivation`);
  await expect(page.getByRole('heading', { name: '资源培育 - 科学营林' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: '资源培育 - 科学营林' })).toBeVisible();

  const navigation = page.getByRole('navigation', { name: '主要页面' });
  await expect(navigation.getByRole('link')).toHaveCount(8);
  await expect(navigation.getByRole('link', { name: '数据总览' })).toHaveAttribute('href', '#/');
  await expect(navigation.getByRole('link', { name: '智慧防火' })).toHaveAttribute('href', '#/resource-care/fire');
  await expect(navigation.getByRole('link', { name: '有害生物防控' })).toHaveAttribute('href', '#/resource-care/pest-control');
  await expect(navigation.getByRole('link', { name: '野生动物保护' })).toHaveAttribute('href', '#/resource-care/wildlife');
  await expect(navigation.getByRole('link', { name: '资源监测' })).toHaveAttribute('href', '#/resource-care/resource-monitoring');
  await expect(navigation.getByRole('link', { name: '资源培育' })).toHaveAttribute('href', '#/resource-cultivation');
  await expect(navigation.getByRole('link', { name: '装备管控' })).toHaveAttribute('href', '#/equipment-control');

  await navigation.getByRole('link', { name: '智慧防火' }).click();
  await expect(page).toHaveURL(/#\/resource-care\/fire$/);
  await navigation.getByRole('link', { name: '资源培育' }).click();
  await expect(page).toHaveURL(/#\/resource-cultivation$/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/resource-care\/fire$/);
  await expect(page.locator('.bottom-navigation a[aria-current="page"]')).toHaveText(/智慧防火/);
  await page.goForward();
  await expect(page.getByRole('heading', { name: '资源培育 - 科学营林' })).toBeVisible();
  await expect(page.locator('.bottom-navigation a[aria-current="page"]')).toHaveText(/资源培育/);
  expect(errors).toEqual([]);
});

test('decision selection, recommendation generation, comparison and adoption work together', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`${baseUrl}/#/resource-cultivation`);

  await page.getByRole('button', { name: '选择小班 B-02-16' }).click();
  await expect(page.getByLabel('B-02-16 小班属性')).toContainText('栎类');
  await expect(page.getByLabel('B-02-16 小班属性')).toContainText('需修复');
  await page.getByRole('button', { name: '生态修复' }).click();
  await page.getByRole('button', { name: '生成推荐方案' }).click();
  await expect(page.getByRole('status')).toContainText('B-02-16');
  await expect(page.locator('.cultivation-plan-list article')).toHaveCount(2);
  await expect(page.locator('.cultivation-plan-list article').first()).toContainText('近自然修复方案');
  await expect(page.locator('.cultivation-plan-list article').first()).toContainText('16.2 公顷');

  await page.getByRole('button', { name: /对比 2/ }).click();
  await expect(page.getByRole('dialog', { name: '方案对比' })).toContainText('近自然修复方案');
  await expect(page.getByRole('dialog', { name: '方案对比' })).toContainText('生境提升方案');
  await page.getByRole('button', { name: '关闭方案对比' }).click();
  await page.getByRole('button', { name: '采用方案 近自然修复方案' }).click();
  await expect(page.getByRole('status')).toContainText('已采用');
  await expect(page.locator('.cultivation-plan-list article').first()).toHaveClass(/is-adopted/);
  await page.getByRole('button', { name: '重新生成' }).click();
  await expect(page.locator('.cultivation-plan-list article')).toHaveCount(2);
  expect(errors).toEqual([]);
});

test('project filters, add, edit and progress update mutate the page immediately', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`${baseUrl}/#/resource-cultivation`);
  await page.getByRole('tab', { name: '项目管理' }).click();

  await page.getByLabel('按项目类型筛选').selectOption('人工造林');
  await expect(page.locator('.cultivation-project-list .cultivation-scroll-list > button')).toHaveCount(1);
  await page.getByLabel('按项目类型筛选').selectOption('全部类型');

  await page.getByRole('button', { name: '新增项目' }).click();
  const addDialog = page.getByRole('dialog', { name: '新增营林项目' });
  await addDialog.getByRole('button', { name: '提交' }).click();
  await expect(addDialog.getByRole('alert')).toContainText('请完整填写');
  await addDialog.getByLabel('项目名称 *').fill('北岭混交林修复试点');
  await addDialog.getByLabel('项目类型 *').selectOption('修复');
  await addDialog.getByLabel('实施区域 *').fill('北岭片区');
  await addDialog.getByLabel('负责人 *').fill('林青');
  await addDialog.getByLabel('开始日期 *').fill('2026-08-01');
  await addDialog.getByLabel('结束日期 *').fill('2026-11-20');
  await addDialog.getByLabel('计划面积（公顷） *').fill('16.8');
  await addDialog.getByLabel('预算（万元） *').fill('88');
  await addDialog.getByRole('button', { name: '提交' }).click();
  await expect(page.getByRole('status')).toContainText('已新增');
  await expect(page.locator('.cultivation-project-detail')).toContainText('北岭混交林修复试点');

  await page.getByRole('button', { name: '编辑' }).click();
  const editDialog = page.getByRole('dialog', { name: '编辑营林项目' });
  await editDialog.getByLabel('负责人 *').fill('林青禾');
  await editDialog.getByRole('button', { name: '提交' }).click();
  await expect(page.locator('.project-kpis')).toContainText('林青禾');

  await page.getByRole('button', { name: '更新进度' }).click();
  const progressDialog = page.getByRole('dialog', { name: '更新项目进度' });
  await progressDialog.getByLabel('项目进度').fill('42');
  await progressDialog.getByLabel('完成面积（公顷）').fill('7.1');
  await progressDialog.getByLabel('当前节点').fill('样地整地实施');
  await progressDialog.getByRole('button', { name: '保存进度' }).click();
  await expect(page.locator('.project-kpis')).toContainText('42%');
  await expect(page.locator('.project-kpis')).toContainText('样地整地实施');
  await page.screenshot({ path: 'test-results/resource-cultivation-projects-1920x1080.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('nursery zones, metrics, preview and alerts link to the same context', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/#/resource-cultivation`);
  await page.getByRole('tab', { name: '育苗监测' }).click();

  await expect(page.locator('.nursery-preview img')).toHaveAttribute('src', '/resource-cultivation/nursery-demo.jpg');
  await expect(page.locator('.nursery-preview')).toContainText('本地演示画面');
  await page.locator('.nursery-zone-list > button').filter({ hasText: '2 号育苗温室' }).click();
  await expect(page.locator('.nursery-metrics')).toContainText('30.8');
  await expect(page.locator('.nursery-metrics button.is-alert')).toHaveCount(5);
  await page.locator('.nursery-alerts button').filter({ hasText: '土壤湿度持续偏低' }).click();
  await expect(page.locator('.nursery-trend .cultivation-section-title')).toContainText('土壤湿度最近趋势');
  await expect(page.locator('.nursery-trend__focus')).toContainText('定位异常');

  await page.locator('.nursery-alerts button').filter({ hasText: '采集设备离线' }).click();
  await expect(page.locator('.nursery-zone-list button.is-selected')).toContainText('露地炼苗区');
  await expect(page.locator('.nursery-preview__offline')).toContainText('设备离线');
  const canvasData = await page.locator('.nursery-trend canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL().length);
  expect(canvasData).toBeGreaterThan(500);
  await page.screenshot({ path: 'test-results/resource-cultivation-nursery-1440x900.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('all three cultivation modes stay inside the 1366x768 task surface', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(`${baseUrl}/#/resource-cultivation`);

  for (const mode of ['经营决策', '项目管理', '育苗监测']) {
    await page.getByRole('tab', { name: mode }).click();
    const geometry = await page.evaluate(() => {
      const workspace = document.querySelector('.cultivation-workspace')!.getBoundingClientRect();
      const navigation = document.querySelector('.bottom-navigation')!.getBoundingClientRect();
      return {
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: document.documentElement.clientWidth,
        documentHeight: document.documentElement.scrollHeight,
        viewportHeight: document.documentElement.clientHeight,
        workspaceBottom: workspace.bottom,
        navigationTop: navigation.top
      };
    });
    expect(geometry.documentWidth).toBeLessThanOrEqual(geometry.viewportWidth + 1);
    expect(geometry.documentHeight).toBeLessThanOrEqual(geometry.viewportHeight + 1);
    expect(geometry.workspaceBottom).toBeLessThanOrEqual(geometry.navigationTop);
    await page.screenshot({ path: `test-results/resource-cultivation-${mode}-1366x768.png`, fullPage: true });
  }

  const chartData = await page.locator('.nursery-trend canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL().length);
  expect(chartData).toBeGreaterThan(500);
  expect(errors).toEqual([]);
});
