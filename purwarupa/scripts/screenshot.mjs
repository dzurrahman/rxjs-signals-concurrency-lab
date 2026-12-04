// Tangkap tangkapan layar antarmuka purwarupa untuk Gambar 4.
// Pakai: node scripts/screenshot.mjs
import { chromium } from 'playwright';

const url = process.env.APP_URL ?? 'http://127.0.0.1:4200/';
const out = process.env.OUT ?? '../naskah/gambar/dashboard.png';

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 2,
});

await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForSelector('#submitBtn');

// Kondisi yang ditampilkan: exhaustMap, latensi 250 ms, tanpa kegagalan.
await page.selectOption('#mode', 'merge');
await page.fill('#latency', '250');
await page.fill('#failure', '0');

// Beberapa pemicu agar kartu metrik dan tabel terisi.
for (let i = 0; i < 3; i++) await page.click('#submitBtn');
await page.fill('#query', 'batik');
for (let i = 0; i < 2; i++) await page.click('#searchBtn');
await page.click('#syncBtn');

// Beri waktu sebagian transaksi selesai agar status beragam.
await page.waitForTimeout(1100);

await page.screenshot({ path: out, fullPage: true });
console.log('tersimpan:', out);
await browser.close();
