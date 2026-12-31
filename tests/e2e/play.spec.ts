import { expect, test, type Page } from '@playwright/test';

const sq = (page: Page, name: string) => page.locator(`[data-square="${name}"]`);
const has = (page: Page, name: string, code: string) =>
  expect(sq(page, name).locator(`.piece.${code}`)).toHaveCount(1, { timeout: 15_000 });
const ready = (page: Page) => expect(page.locator('html[data-ready]')).toBeAttached();

/** Hai người chơi trên cùng máy: không cần engine nên nước đi đoán trước được. */
async function friendGame(page: Page, prefs: object = {}) {
  await page.addInitScript((p) => {
    if (localStorage.getItem('chess-a4:prefs')) return;
    localStorage.setItem('chess-a4:prefs', JSON.stringify(p));
  }, prefs);
  await page.goto('vi/play/');
  await ready(page);
  await page.click('#new');
  await page.getByText('Bạn bè trên cùng máy này').click();
  await page.click('#newForm [type=submit]');
}
const say = async (page: Page, text: string) => {
  await page.fill('#command', text);
  await page.press('#command', 'Enter');
};

test('chơi với máy: máy đi lại một nước và nhân vật nói (AC-19, AC-30)', async ({ page }) => {
  await page.goto('vi/play/');
  await ready(page);
  await sq(page, 'e2').click();
  await expect(sq(page, 'e4')).toHaveClass(/target/);
  await sq(page, 'e4').click();
  await has(page, 'e4', 'w');
  await expect(page.locator('#moveList li')).toHaveCount(2, { timeout: 20_000 });
  await expect(page.locator('#speaker')).toHaveText('Mèo Blitz');
  await expect(page.locator('#line')).not.toBeEmpty();
  await page.click('#hint');
  await expect(page.locator('.sq.hint')).toHaveCount(2, { timeout: 15_000 });
  // Đi lại lùi cả nước của máy.
  await page.click('#undo');
  await has(page, 'e2', 'w');
  await expect(page.locator('#moveList li')).toHaveCount(0);
});

test('máy cầm Trắng thì đi trước', async ({ page }) => {
  await page.goto('en/play/');
  await ready(page);
  await page.click('#new');
  await page.locator('#engineOptions').getByText('Black', { exact: true }).click();
  await page.click('#newForm [type=submit]');
  await expect(page.locator('#moveList li')).toHaveCount(1, { timeout: 20_000 });
  const [a8, a1] = [await sq(page, 'a8').boundingBox(), await sq(page, 'a1').boundingBox()];
  expect(a8!.y).toBeGreaterThan(a1!.y);
});

test('kéo thả, bàn phím và gõ lệnh đều đi được quân (AC-3, AC-21)', async ({ page }) => {
  await friendGame(page, { view: '25d' });
  const from = (await sq(page, 'e2').boundingBox())!;
  const to = (await sq(page, 'e4').boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 });
  await page.mouse.up();
  await has(page, 'e4', 'w');
  await expect(page.locator('.drag-ghost')).toHaveCount(0);

  await say(page, 'mã c6');
  await has(page, 'c6', 'b');

  await sq(page, 'e2').focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await has(page, 'd4', 'w');

  await say(page, 'xin chào');
  await expect(page.locator('#moveList li')).toHaveCount(3);
});

test('chiếu hết, phong cấp, lưu ván khi tải lại (AC-6, AC-29)', async ({ page }) => {
  await friendGame(page);
  for (const m of ['f3', 'e5', 'g4', 'Qh4']) await say(page, m);
  await expect(page.locator('#line')).toContainText('Chiếu hết. Đen thắng.');
  await page.reload();
  await ready(page);
  await has(page, 'h4', 'b');

  await friendGame(page);
  for (const m of ['a4', 'b5', 'axb5', 'a6', 'bxa6', 'Bb7', 'axb7', 'Nc6']) await say(page, m);
  await sq(page, 'b7').click();
  await sq(page, 'a8').click();
  await page.locator('#promoteDialog [value=n]').click();
  await expect(page.locator('#moveList li').last()).toHaveText('bxa8=N');
});

test('đổi góc nhìn 2D, 2.5D, 3D giữa ván không mất thế cờ (AC-13)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const three: string[] = [];
  page.on('request', (r) => r.url().includes('board3d') && three.push(r.url()));
  await friendGame(page, { view: '2d' });
  await say(page, 'e4');
  expect(three).toHaveLength(0); // Three.js chỉ tải khi chọn 3D (AC-8)
  await page.click('#openTheme');
  await page.locator('#themeForm .card', { hasText: 'Hình khối' }).click();
  await expect(page.locator('#stage')).toHaveAttribute('data-view', '3d');
  await expect(page.locator('#board3d canvas')).toBeVisible();
  await page.locator('#themeForm .card', { hasText: 'Vườn kẹo' }).click();
  await page.locator('#themeDialog [data-close]').click();
  await say(page, 'e5');
  await has(page, 'e5', 'b');
  // Bấm thẳng lên bàn 3D: quét một lưới điểm tới khi chọn được quân Trắng.
  const box = (await page.locator('#board3d canvas').boundingBox())!;
  let selected = 0;
  for (let y = 0.6; y < 0.95 && !selected; y += 0.06) {
    await page.mouse.click(box.x + box.width / 2 + 25, box.y + box.height * y);
    selected = await page.locator('.sq.sel').count();
  }
  expect(selected).toBe(1);
  await page.click('#openTheme');
  await page.locator('#themeForm').getByText('2D', { exact: true }).click();
  await expect(page.locator('#board3d canvas')).toHaveCount(0);
  await has(page, 'e4', 'w');
  expect(errors).toEqual([]);
});

test('hết giờ thì thua, không cần ai bấm gì (AC-30)', async ({ page }) => {
  await page.clock.install();
  await friendGame(page);
  await page.click('#new');
  await page.getByText('5 phút + 0 giây').click();
  await page.click('#newForm [type=submit]');
  await say(page, 'e4');
  await expect(page.locator('#infoRight')).toContainText('5:00');
  await page.clock.fastForward('05:01');
  await expect(page.locator('#line')).toContainText('Hết giờ. Trắng thắng.');
});

test('không tải được engine thì báo và cho thử lại', async ({ page }) => {
  await page.route('**/engine/**', (r) => r.abort());
  await page.goto('vi/play/');
  await expect(page.locator('#line')).toContainText('Không tải được engine');
  await expect(page.locator('#retry')).toBeVisible();
});

for (const width of [360, 768, 1280])
  test(`không tràn ngang ở ${width}px, nút đủ lớn (AC-3)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ['vi/', 'vi/play/', 'en/play/']) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
    for (const b of await page.locator('.actions .btn').all())
      expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });
