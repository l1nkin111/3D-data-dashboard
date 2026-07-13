import { expect, test } from '@playwright/test';

const baseUrl = 'http://127.0.0.1:4174';

function watchErrors(page: import('@playwright/test').Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  return errors;
}

test('equipment route, refresh, shared navigation and browser history stay in sync', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`${baseUrl}/#/equipment-control`);
  await expect(page.getByRole('heading', { name: '林机装备管控' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: '林机装备管控' })).toBeVisible();
  const navigation = page.getByRole('navigation', { name: '主要页面' });
  await expect(navigation.getByRole('link')).toHaveCount(8);
  await expect(navigation.getByRole('link', { name: '装备管控' })).toHaveAttribute('aria-current', 'page');
  await navigation.getByRole('link', { name: '资源培育' }).click();
  await expect(page).toHaveURL(/#\/resource-cultivation$/);
  await navigation.getByRole('link', { name: '装备管控' }).click();
  await expect(page).toHaveURL(/#\/equipment-control$/);
  await page.goBack();
  await expect(page.getByRole('heading', { name: '资源培育 - 科学营林' })).toBeVisible();
  await page.goForward();
  await expect(page.locator('.bottom-navigation a[aria-current="page"]')).toContainText('装备管控');
  expect(errors).toEqual([]);
});

test('status filters and map-list selection stay linked', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/#/equipment-control`);
  await page.getByLabel('按装备状态筛选').selectOption('故障');
  await expect(page.locator('.equipment-list > button')).toHaveCount(1);
  await expect(page.locator('.equipment-list > button')).toContainText('LJ-WJ-006');
  await expect(page.locator('.equipment-map-marker.is-selected')).toHaveAttribute('aria-label', /LJ-WJ-006/);
  await page.getByLabel('按装备状态筛选').selectOption('全部状态');
  await page.getByRole('button', { name: /地图定位 LJ-CF-001/ }).click();
  await expect(page.locator('.equipment-detail-head')).toContainText('北岭履带采伐机');
  await expect(page.locator('.equipment-list > button.is-selected')).toContainText('LJ-CF-001');
  await page.getByLabel('按名称编号类型单位或状态搜索').fill('不存在设备');
  await expect(page.getByText('没有符合条件的装备')).toBeVisible();
  expect(errors).toEqual([]);
});

test('deterministic matching excludes unavailable equipment and dispatch creates a ledger', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/#/equipment-control`);
  await page.getByRole('button', { name: '创建任务并匹配' }).click();
  const dialog = page.getByRole('dialog', { name: '任务创建与设备智能匹配' });
  await dialog.getByLabel('任务名称').fill('北岭更新采伐调度');
  await dialog.getByLabel('作业类型').selectOption('更新采伐');
  await dialog.getByLabel('作业区域').selectOption('北岭 A-03 作业区');
  await dialog.getByLabel('所需装备类型').selectOption('采伐机');
  await dialog.getByRole('button', { name: '生成匹配结果' }).click();
  await expect(dialog.locator('.dispatch-candidate')).toHaveCount(2);
  await expect(dialog.locator('.dispatch-candidate').first()).toContainText('LJ-CF-001');
  await expect(dialog.locator('.dispatch-candidate-list')).not.toContainText('LJ-WJ-006');
  await expect(dialog.locator('.dispatch-excluded-list')).toContainText('当前作业');
  await expect(dialog.locator('.dispatch-excluded-list')).toContainText('设备离线');
  await dialog.getByRole('button', { name: '确认调度' }).click();
  await expect(page.locator('.equipment-detail-head')).toContainText('LJ-CF-001');
  await expect(page.locator('.equipment-detail-head')).toContainText('作业');
  await expect(page.getByRole('status')).toContainText('生成台账');
  await page.getByRole('button', { name: '作业台账' }).click();
  await expect(page.getByRole('dialog', { name: '装备作业台账' })).toContainText('北岭更新采伐调度');
  expect(errors).toEqual([]);
});

test('deviation handling and manual ledger registration update immediately', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/#/equipment-control`);
  await page.getByRole('button', { name: /位置偏离 680 米/ }).click();
  const alertDialog = page.getByRole('dialog', { name: '位置偏离告警处置' });
  await expect(alertDialog).toContainText('东河支线林道 K4+200');
  await alertDialog.getByRole('button', { name: '确认告警' }).click();
  await expect(alertDialog).toContainText('管理人员已确认告警');
  await alertDialog.getByRole('button', { name: '联系驾驶员' }).click();
  await expect(alertDialog).toContainText('已联系驾驶员 陈刚');
  await alertDialog.getByRole('button', { name: '标记已返回' }).click();
  await expect(alertDialog.locator('.alert-dialog-detail > header')).toContainText('已恢复');
  await alertDialog.getByRole('button', { name: '关闭位置偏离告警处置' }).click();
  await expect(page.locator('.equipment-deviation-callout')).toHaveCount(0);

  await page.getByRole('button', { name: '作业台账' }).click();
  await page.getByRole('button', { name: '人工登记' }).click();
  const form = page.getByRole('dialog', { name: '人工登记作业台账' });
  await form.getByRole('button', { name: '提交登记' }).click();
  await expect(form.getByRole('alert')).toContainText('必填字段');
  await form.getByLabel('台账装备').selectOption('EQ-06');
  await form.getByLabel('台账任务').fill('南坡样地清理');
  await form.getByLabel('台账驾驶员').fill('郑强');
  await form.getByLabel('台账开始时间').fill('2026-07-12T08:00');
  await form.getByLabel('台账结束时间').fill('2026-07-12T16:30');
  await form.getByLabel('台账作业区域').fill('南坡 C-06 作业区');
  await form.getByLabel('台账作业量').fill('清理 18.6 公顷');
  await form.getByLabel('台账油耗').fill('92');
  await form.getByRole('button', { name: '提交登记' }).click();
  await expect(page.getByRole('dialog', { name: '装备作业台账' })).toContainText('南坡样地清理');
  expect(errors).toEqual([]);
});

test('archive switching, service creation and efficiency chart linkage work', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}/#/equipment-control`);
  await page.getByRole('tab', { name: '一机一档' }).click();
  await page.locator('.archive-selector .equipment-scroll > button').filter({ hasText: 'LJ-CF-005' }).click();
  await expect(page.locator('.archive-hero')).toContainText('南坡轮式采伐机');
  await page.getByRole('button', { name: '新增维修 / 保养' }).click();
  const service = page.getByRole('dialog', { name: '新增维修或保养记录' });
  await service.getByLabel('维修保养类型').selectOption('保养');
  await service.getByLabel('实施单位').fill('南坡机修班');
  await service.getByLabel('维修保养内容').fill('液压管路复检并更换磨损接头');
  await service.getByLabel('处理结果').fill('复检合格');
  await service.getByLabel('下次保养计划').fill('2026-09-13');
  await service.getByRole('button', { name: '保存记录' }).click();
  await expect(page.locator('.archive-records')).toContainText('液压管路复检');
  await expect(page.locator('.archive-profile')).toContainText('2026-09-13');

  await page.getByRole('tab', { name: '效能分析' }).click();
  await expect(page.locator('.efficiency-chart canvas')).toBeVisible();
  const chartData = await page.locator('.efficiency-chart canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL().length);
  expect(chartData).toBeGreaterThan(500);
  await page.locator('.efficiency-ranking button').filter({ hasText: '白桦沟履带挖掘机' }).click();
  await expect(page.locator('.efficiency-detail')).toContainText('LJ-WJ-006');
  await page.getByLabel('效能装备类型').selectOption('无人机');
  await page.getByLabel('效能具体装备').selectOption('EQ-05');
  await expect(page.getByText('当前筛选无效能数据')).toBeVisible();
  expect(errors).toEqual([]);
});

test('all equipment modes stay inside target viewports and produce nonblank visuals', async ({ page }) => {
  const errors = watchErrors(page);
  const captures = [
    { width: 1920, height: 1080, mode: '装备调度', path: 'test-results/equipment-dispatch-1920x1080.png' },
    { width: 1440, height: 900, mode: '装备调度', path: 'test-results/equipment-dispatch-1440x900.png' },
    { width: 1440, height: 900, mode: '一机一档', path: 'test-results/equipment-archive-1440x900.png' },
    { width: 1440, height: 900, mode: '效能分析', path: 'test-results/equipment-efficiency-1440x900.png' },
    { width: 1366, height: 768, mode: '装备调度', path: 'test-results/equipment-dispatch-1366x768.png' }
  ];
  for (const capture of captures) {
    await page.setViewportSize({ width: capture.width, height: capture.height });
    await page.goto(`${baseUrl}/#/equipment-control`);
    await page.getByRole('tab', { name: capture.mode }).click();
    await page.waitForTimeout(120);
    const layout = await page.evaluate(() => {
      const workspace = document.querySelector('.equipment-workspace')!.getBoundingClientRect();
      const navigation = document.querySelector('.bottom-navigation')!.getBoundingClientRect();
      return { scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, scrollHeight: document.documentElement.scrollHeight, clientHeight: document.documentElement.clientHeight, workspaceBottom: workspace.bottom, navigationTop: navigation.top };
    });
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth + 1);
    expect(layout.scrollHeight).toBeLessThanOrEqual(layout.clientHeight + 1);
    expect(layout.workspaceBottom).toBeLessThanOrEqual(layout.navigationTop);
    if (capture.mode === '装备调度') {
      await expect(page.locator('.equipment-map-marker')).not.toHaveCount(0);
      await expect(page.locator('.equipment-map > svg')).toBeVisible();
    }
    if (capture.mode === '效能分析') {
      const canvasData = await page.locator('.efficiency-chart canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL().length);
      expect(canvasData).toBeGreaterThan(500);
    }
    await page.screenshot({ path: capture.path, fullPage: true });
  }
  await page.getByRole('button', { name: '创建任务并匹配' }).click();
  const dispatchDialog = page.getByRole('dialog', { name: '任务创建与设备智能匹配' });
  const dispatchBox = await dispatchDialog.boundingBox();
  expect(dispatchBox).not.toBeNull();
  expect(dispatchBox!.y).toBeGreaterThanOrEqual(0);
  expect(dispatchBox!.y + dispatchBox!.height).toBeLessThanOrEqual(768);
  await page.screenshot({ path: 'test-results/equipment-dispatch-dialog-1366x768.png', fullPage: true });
  await dispatchDialog.getByRole('button', { name: '关闭任务创建与设备智能匹配' }).click();
  await page.getByRole('button', { name: '作业台账' }).click();
  await page.getByRole('button', { name: '人工登记' }).click();
  const ledgerForm = page.getByRole('dialog', { name: '人工登记作业台账' });
  const formBox = await ledgerForm.boundingBox();
  expect(formBox).not.toBeNull();
  expect(formBox!.y).toBeGreaterThanOrEqual(0);
  expect(formBox!.y + formBox!.height).toBeLessThanOrEqual(768);
  await page.screenshot({ path: 'test-results/equipment-ledger-form-1366x768.png', fullPage: true });
  expect(errors).toEqual([]);
});
