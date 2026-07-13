import { expect, test } from '@playwright/test';

const baseUrl = 'http://127.0.0.1:4174';
const views = [
  ['dashboard', '#/'],
  ['fire-care', '#/resource-care/fire'],
  ['pest-control', '#/resource-care/pest-control'],
  ['wildlife', '#/resource-care/wildlife'],
  ['resource-monitoring', '#/resource-care/resource-monitoring'],
  ['resource-cultivation', '#/resource-cultivation'],
  ['equipment-control', '#/equipment-control'],
  ['industry-operation', '#/industry-operation']
] as const;
const viewports = [
  [1920, 1080],
  [1440, 900],
  [1366, 768]
] as const;

test.describe('dashboard density and navigation shell', () => {
  for (const [name, hash] of views) {
    for (const [width, height] of viewports) {
      test(`${name} ${width}x${height} keeps the task surface inside the viewport`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => {
          if (message.type() === 'error') errors.push(message.text());
        });
        await page.setViewportSize({ width, height });
        await page.goto(`${baseUrl}/${hash}`);
        await expect(page.getByRole('navigation', { name: '主要页面' })).toBeVisible();
        await expect(page.locator('.bottom-navigation a[aria-current="page"]')).toHaveAttribute('href', hash);

        const layout = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          scrollHeight: document.documentElement.scrollHeight,
          clientHeight: document.documentElement.clientHeight,
          canvases: [...document.querySelectorAll('canvas')].filter((canvas) => {
            const rect = canvas.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
          }).map((canvas) => ({ width: canvas.width, height: canvas.height }))
        }));
        expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth + 1);
        expect(layout.scrollHeight).toBeLessThanOrEqual(layout.clientHeight + 1);
        expect(layout.canvases.every((canvas) => canvas.width > 0 && canvas.height > 0)).toBeTruthy();
        if (name === 'dashboard') {
          const sceneDataLength = await page.locator('.forest-scene canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL().length);
          expect(sceneDataLength).toBeGreaterThan(5_000);
        } else if (name === 'resource-cultivation') {
          const navBox = await page.locator('.bottom-navigation').boundingBox();
          const workspaceBox = await page.locator('.cultivation-workspace').boundingBox();
          expect(navBox).not.toBeNull();
          expect(workspaceBox).not.toBeNull();
          expect(workspaceBox!.y + workspaceBox!.height).toBeLessThanOrEqual(navBox!.y);
          await expect(page.locator('.bottom-navigation a')).toHaveCount(8);
          await expect(page.locator('.cultivation-map')).toBeVisible();
          const imageStatus = await page.locator('.cultivation-map__terrain').evaluate((element) => {
            const background = getComputedStyle(element).backgroundImage;
            return background.includes('forest-current.jpg');
          });
          expect(imageStatus).toBeTruthy();
        } else if (name === 'equipment-control') {
          const navBox = await page.locator('.bottom-navigation').boundingBox();
          const workspaceBox = await page.locator('.equipment-workspace').boundingBox();
          expect(navBox).not.toBeNull();
          expect(workspaceBox).not.toBeNull();
          expect(workspaceBox!.y + workspaceBox!.height).toBeLessThanOrEqual(navBox!.y);
          await expect(page.locator('.bottom-navigation a')).toHaveCount(8);
          await expect(page.locator('.equipment-map > svg')).toBeVisible();
          await expect(page.locator('.equipment-map-marker')).not.toHaveCount(0);
        } else if (name === 'industry-operation') {
          await expect(page.locator('.carbon-map > button')).not.toHaveCount(0);
          await expect(page.locator('.industry-disclaimer')).toContainText('不代表真实模型输出、核证结果或生产结论');
        } else {
          await page.locator('.insight-tray summary').click();
          await expect(page.locator('.insight-tray__content')).toBeVisible();
          await page.waitForTimeout(100);
          const chartCanvases = await page.locator('.insight-tray canvas').evaluateAll((canvases: HTMLCanvasElement[]) =>
            canvases.map((canvas) => ({
              width: canvas.getBoundingClientRect().width,
              height: canvas.getBoundingClientRect().height,
              dataLength: canvas.toDataURL().length
            }))
          );
          expect(chartCanvases.length).toBeGreaterThan(0);
          expect(chartCanvases.every((canvas) => canvas.width > 0 && canvas.height > 0 && canvas.dataLength > 500)).toBeTruthy();
          await page.locator('.insight-tray summary').click();
        }
        expect(errors).toEqual([]);
        await page.screenshot({ path: `test-results/visual-${name}-${width}x${height}.png`, fullPage: true });
      });
    }
  }
});
