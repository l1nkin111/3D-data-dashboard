import { expect, test } from '@playwright/test';

const baseUrl = 'http://127.0.0.1:4174';

function watchErrors(page: import('@playwright/test').Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  return errors;
}

test('industry route, refresh, eight shared links and browser history stay in sync', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/#/industry-operation`);
  await expect(page.getByRole('heading', { name: '产业经营' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('tab', { name: '碳汇测算' })).toHaveAttribute('aria-selected', 'true');
  const navigation = page.getByRole('navigation', { name: '主要页面' });
  await expect(navigation.getByRole('link')).toHaveCount(8);
  await expect(navigation.getByRole('link', { name: '产业经营' })).toHaveAttribute('aria-current', 'page');
  await navigation.getByRole('link', { name: '装备管控' }).click();
  await expect(page).toHaveURL(/#\/equipment-control$/);
  await navigation.getByRole('link', { name: '产业经营' }).click();
  await page.goBack();
  await expect(page.getByRole('heading', { name: '林机装备管控' })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { name: '产业经营' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('carbon filters, layers, selection and deterministic totals are linked', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/#/industry-operation`);
  await expect(page.getByTestId('carbon-total')).toHaveText('41,425.9 tC');
  await page.getByRole('button', { name: /选择 东河 B-02/ }).click();
  await expect(page.getByTestId('selected-carbon-storage')).toHaveText('11,703.4 tC');
  await expect(page.getByText('143.6 ha × 81.5 tC/ha')).toBeVisible();
  await page.getByRole('button', { name: '样地' }).click();
  await expect(page.locator('.carbon-plot')).toHaveCount(0);
  await page.getByLabel('碳汇区域筛选').selectOption('南坡片区');
  await expect(page.locator('.carbon-map > button')).toHaveCount(2);
  await expect(page.getByTestId('carbon-total')).toHaveText('5,552.2 tC');
  await page.getByLabel('碳密度等级筛选').selectOption('高');
  await expect(page.getByText('当前地图无匹配区域')).toBeVisible();
  await page.getByRole('button', { name: '重置筛选' }).first().click();
  await expect(page.locator('.carbon-map > button')).toHaveCount(6);
  expect(errors).toEqual([]);
});

test('planning filters, validation, create, edit and progress update mutate the workspace', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/#/industry-operation`);
  await page.getByRole('tab', { name: '产业规划' }).click();
  await page.getByRole('button', { name: '林下种植' }).click();
  await expect(page.locator('.planning-list .industry-scroll > button')).toHaveCount(2);
  await page.getByRole('button', { name: '新增规划' }).click();
  const dialog = page.getByRole('dialog', { name: '新增产业规划' });
  await dialog.getByRole('button', { name: '提交规划' }).click();
  await expect(dialog.getByRole('alert')).toContainText('请完整填写必填字段');
  await dialog.getByLabel('规划名称').fill('东河林下菌药复合试验');
  await dialog.getByLabel('产业类型').selectOption('林下种植');
  await dialog.getByLabel('规划作物').fill('羊肚菌');
  await dialog.getByLabel('规划区域').fill('东河基地');
  await dialog.getByLabel('规划面积').fill('18.5');
  await dialog.getByLabel('种植模式').fill('菌药轮作');
  await dialog.getByLabel('计划开始时间').fill('2026-08-01');
  await dialog.getByLabel('计划结束时间').fill('2027-05-20');
  await dialog.getByLabel('规划负责人').fill('陈琳');
  await dialog.getByLabel('规划预算').fill('68');
  await dialog.getByLabel('预计产量').fill('36');
  await dialog.getByLabel('规划备注').fill('演示新增规划');
  await dialog.getByRole('button', { name: '提交规划' }).click();
  await expect(page.locator('.planning-detail')).toContainText('东河林下菌药复合试验');
  await expect(page.getByRole('status')).toContainText('已新增规划');
  await page.getByRole('button', { name: '编辑' }).click();
  const edit = page.getByRole('dialog', { name: '编辑产业规划' });
  await edit.getByLabel('规划预算').fill('72');
  await edit.getByRole('button', { name: '提交规划' }).click();
  await expect(page.locator('.planning-detail')).toContainText('72 万元');
  await page.getByRole('button', { name: '更新进度' }).click();
  const progress = page.getByRole('dialog', { name: '更新执行进度' });
  await progress.getByLabel('更新当前阶段').selectOption('种植');
  await progress.getByLabel('更新完成进度').fill('45');
  await progress.getByRole('button', { name: '保存进度' }).click();
  await expect(page.locator('.planning-detail')).toContainText('45%');
  expect(errors).toEqual([]);
});

test('environment area, image, metric, event linkage and handling status work', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/#/industry-operation`);
  await page.getByRole('tab', { name: '环境监控' }).click();
  await page.getByRole('button', { name: /东河黄精基地/ }).click();
  await expect(page.locator('.environment-image img')).toHaveAttribute('alt', /东河黄精基地/);
  await expect(page.getByRole('button', { name: /^土壤墒情 正常/ })).toHaveClass(/is-alert/);
  await page.getByRole('button', { name: /土壤墒情低于下限/ }).click();
  await expect(page.locator('.environment-image footer')).toContainText('2026-07-13 13:55');
  await page.getByRole('button', { name: '确认异常' }).click();
  await expect(page.getByRole('status')).toContainText('处理中');
  await page.getByRole('button', { name: '记录处理' }).click();
  const handling = page.getByRole('dialog', { name: '记录异常处理情况' });
  await handling.getByRole('button', { name: '保存记录' }).click();
  await expect(handling.getByRole('alert')).toContainText('请填写处理情况');
  await handling.getByLabel('异常处理情况').fill('已开启滴灌 30 分钟，并安排 16:00 复测。');
  await handling.getByRole('button', { name: '保存记录' }).click();
  await expect(page.locator('.event-actions')).toContainText('已开启滴灌');
  await page.getByRole('button', { name: '标记已恢复' }).click();
  await expect(page.getByRole('status')).toContainText('已恢复');
  await page.getByRole('button', { name: /南坡山楂基地/ }).click();
  await expect(page.getByText('设备离线', { exact: true })).toBeVisible();
  await expect(page.getByText('设备离线，当前无趋势数据')).toBeVisible();
  expect(errors).toEqual([]);
});

test('analysis filters, derived metrics, chart linkage, zero boundaries and empty data work', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/#/industry-operation`);
  await page.getByRole('tab', { name: '经营分析' }).click();
  await expect(page.locator('.analysis-chart canvas')).toBeVisible();
  expect(await page.locator('.analysis-chart canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL().length)).toBeGreaterThan(500);
  await page.locator('.analysis-ranking button').filter({ hasText: '黄精' }).click();
  await expect(page.locator('.analysis-detail')).toContainText('0.80');
  const chart = page.locator('.analysis-chart canvas');
  const chartBox = await chart.boundingBox();
  expect(chartBox).not.toBeNull();
  await chart.click({ position: { x: chartBox!.width * 0.17, y: chartBox!.height * 0.64 } });
  await expect(page.locator('.analysis-detail')).toContainText('榛子');
  await page.getByRole('button', { name: '单位面积' }).click();
  await expect(page.locator('.analysis-chart-panel')).toContainText('单位面积成本与产值对比');
  await page.getByRole('button', { name: '趋势' }).click();
  await expect(page.locator('.analysis-chart-panel')).toContainText('榛子年度趋势');
  await page.getByLabel('经营作物筛选').selectOption('林下参');
  await expect(page.getByTestId('input-output-ratio')).toHaveText('--');
  await expect(page.locator('.analysis-detail')).toContainText('零成本演示样本');
  await page.getByLabel('经营作物筛选').selectOption('山楂');
  await expect(page.locator('.analysis-detail')).toContainText('零产值演示样本');
  await expect(page.locator('.analysis-detail')).not.toContainText(/Infinity|NaN/);
  await page.getByLabel('经营年度筛选').selectOption('2024');
  await expect(page.getByText('当前筛选无经营记录')).toBeVisible();
  await page.getByRole('button', { name: '重置筛选' }).first().click();
  await expect(page.locator('.analysis-ranking button')).not.toHaveCount(0);
  expect(errors).toEqual([]);
});

test('four modes stay inside 1440x900 and carbon also fits 1920x1080 and 1366x768', async ({ page }) => {
  const errors = watchErrors(page);
  const captures = [
    { width: 1440, height: 900, mode: '碳汇测算', path: 'test-results/industry-carbon-1440x900.png' },
    { width: 1440, height: 900, mode: '产业规划', path: 'test-results/industry-planning-1440x900.png' },
    { width: 1440, height: 900, mode: '环境监控', path: 'test-results/industry-environment-1440x900.png' },
    { width: 1440, height: 900, mode: '经营分析', path: 'test-results/industry-analysis-1440x900.png' },
    { width: 1920, height: 1080, mode: '碳汇测算', path: 'test-results/industry-carbon-1920x1080.png' },
    { width: 1366, height: 768, mode: '碳汇测算', path: 'test-results/industry-carbon-1366x768.png' }
  ];
  for (const capture of captures) {
    await page.setViewportSize({ width: capture.width, height: capture.height });
    await page.goto(`${baseUrl}/#/industry-operation`);
    await page.getByRole('tab', { name: capture.mode }).click();
    await page.waitForTimeout(120);
    const layout = await page.evaluate(() => {
      const workspace = document.querySelector('.industry-workspace')!.getBoundingClientRect();
      const navigation = document.querySelector('.bottom-navigation')!.getBoundingClientRect();
      const links = [...document.querySelectorAll('.bottom-navigation a')].map((item) => item.getBoundingClientRect());
      return { scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, scrollHeight: document.documentElement.scrollHeight, clientHeight: document.documentElement.clientHeight, workspaceBottom: workspace.bottom, navigationTop: navigation.top, navOverlap: links.some((item, index) => index > 0 && item.left < links[index - 1].right - 1) };
    });
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth + 1);
    expect(layout.scrollHeight).toBeLessThanOrEqual(layout.clientHeight + 1);
    expect(layout.workspaceBottom).toBeLessThanOrEqual(layout.navigationTop);
    expect(layout.navOverlap).toBeFalsy();
    await page.screenshot({ path: capture.path, fullPage: true });
  }
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(`${baseUrl}/#/industry-operation`);
  await page.getByRole('tab', { name: '产业规划' }).click();
  await page.getByRole('button', { name: '新增规划' }).click();
  const dialog = page.getByRole('dialog', { name: '新增产业规划' });
  const dialogBox = await dialog.boundingBox();
  expect(dialogBox).not.toBeNull();
  expect(dialogBox!.y).toBeGreaterThanOrEqual(0);
  expect(dialogBox!.y + dialogBox!.height).toBeLessThanOrEqual(768);
  await page.screenshot({ path: 'test-results/industry-planning-dialog-1366x768.png', fullPage: true });
  expect(errors).toEqual([]);
});
