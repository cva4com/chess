import { expect, test } from '@playwright/test';

test('logo tách hai link (AC-2)', async ({ page }) => {
  await page.goto('vi/play/');
  await expect(page.locator('.logo a', { hasText: 'Chess' })).toHaveAttribute('href', '/chess/');
  await expect(page.locator('.logo .a4')).toHaveAttribute('href', 'https://cva4.com/');
});

test('đổi ngôn ngữ ở lại đúng trang và được nhớ (AC-9)', async ({ page }) => {
  await page.goto('en/play/');
  await page.selectOption('#lang', 'vi');
  await expect(page).toHaveURL(/\/chess\/vi\/play\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await page.goto('play/');
  await expect(page).toHaveURL(/\/chess\/vi\/play\/$/);
});

test.describe('trình duyệt tiếng Việt', () => {
  test.use({ locale: 'vi-VN' });
  test('trang gốc chuyển sang tiếng Việt', async ({ page }) => {
    await page.goto('./');
    await expect(page).toHaveURL(/\/chess\/vi\/$/);
  });
});

test('sáng và tối đổi được, được nhớ (AC-4)', async ({ page }) => {
  await page.goto('vi/');
  await page.click('#theme');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('404 đúng ngôn ngữ', async ({ page }) => {
  const res = await page.goto('vi/khong-co/');
  expect(res!.status()).toBe(404);
  await expect(page.locator('.nf:visible h1')).toHaveText('Ô này trống');
});
