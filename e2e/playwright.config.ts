import { defineConfig, devices } from '@playwright/test';

/**
 * Uçtan uca testler.
 * - Yerel (varsayılan): dev sunucusu başlatılır (styleguide yalnızca dev build'de) — çalışıyorsa yeniden kullanılır.
 * - Uzak (spec §16 Faz 5): BASE_URL verilirse (Vercel preview/prod) sunucu başlatılmaz, testler o adrese koşar.
 *   Preview koruması varsa VERCEL_AUTOMATION_BYPASS_SECRET ile "Protection Bypass for Automation" başlığı eklenir.
 */
const remote = process.env['BASE_URL']?.replace(/\/+$/, '');
const bypass = process.env['VERCEL_AUTOMATION_BYPASS_SECRET'];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? 'github' : 'list',
  use: {
    baseURL: remote ?? 'http://localhost:4200',
    locale: 'tr-TR',
    trace: 'retain-on-failure',
    extraHTTPHeaders: bypass
      ? {
          'x-vercel-protection-bypass': bypass,
          'x-vercel-set-bypass-cookie': 'true',
        }
      : undefined,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: remote
    ? undefined
    : {
        command: 'npm --prefix ../apps/web run start',
        url: 'http://localhost:4200',
        reuseExistingServer: !process.env['CI'],
        timeout: 120_000,
      },
});
