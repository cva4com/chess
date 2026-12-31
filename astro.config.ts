import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { LOCALES } from './src/i18n/locales';

/**
 * Trang thật: https://cva4.com/chess/ (GitHub Pages phân biệt hoa thường, base phải đúng `/chess`).
 * Đổi tên miền: đặt SITE_URL=https://ten-mien và BASE_PATH=/.
 */
const site = process.env.SITE_URL ?? 'https://cva4.com';
const base = process.env.BASE_PATH ?? '/chess';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // Trang gốc chỉ để chuyển hướng ngôn ngữ, không đưa vào sitemap.
      filter: (page) => new URL(page).pathname !== `${base.replace(/\/$/, '')}/`,
      i18n: {
        defaultLocale: 'en',
        locales: Object.fromEntries(LOCALES.map((l) => [l.code, l.htmlLang])),
      },
    }),
  ],
});
