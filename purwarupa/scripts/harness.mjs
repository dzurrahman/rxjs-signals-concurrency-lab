/**
 * Harness eksperimen.
 *
 * Matriks: 5 kondisi x 4 skenario x N ulangan, dengan 3 eksekusi pemanasan
 * per sel yang dibuang. Urutan kondisi diacak pada setiap blok ulangan.
 *
 * Pemakaian:
 *   node scripts/harness.mjs --reps=1  --warmup=1     (pilot)
 *   node scripts/harness.mjs --reps=30                (penuh)
 *   node scripts/harness.mjs --reps=10 --failure=20   (kondisi gagal)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const argv = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, value] = arg.split('=');
    return [key.replace(/^--/, ''), value ?? 'true'];
  }),
);

const REPS = Number(argv.reps ?? 1);
const WARMUP = Number(argv.warmup ?? 3);
const LATENCY = Number(argv.latency ?? 250);
const FAILURE = Number(argv.failure ?? 0);
const URL = argv.url ?? 'http://localhost:4200';
const REMOTE = (argv.remote ?? 'false') !== 'false';
const PAGE_URL = REMOTE ? URL + (URL.includes('?') ? '&' : '?') + 'remote=1' : URL;
const SHOULD_SERVE = (argv.serve ?? 'true') !== 'false';
const OUT = argv.out ?? path.resolve('..', 'eksperimen', 'hasil.csv');

const ALL_MODES = ['uncontrolled', 'exhaust', 'switch', 'concat', 'merge'];
const ALL_SCENARIOS = ['S1', 'S2', 'S3', 'S4'];
const MODES = (argv.modes ? argv.modes.split(',') : ALL_MODES)
  .filter((m) => ALL_MODES.includes(m));
const SCENARIOS = (argv.scenarios ? argv.scenarios.split(',') : ALL_SCENARIOS)
  .filter((s) => ALL_SCENARIOS.includes(s));
const OBSERVATION_MS = 3000;

function pkgVersion(name) {
  try {
    return JSON.parse(
      fs.readFileSync(path.join('node_modules', name, 'package.json'), 'utf8'),
    ).version;
  } catch {
    return 'tidak diketahui';
  }
}

function collectEnvironment(browserVersion) {
  const cpus = os.cpus();
  return {
    timestamp: new Date().toISOString(),
    cpu: cpus[0]?.model?.trim() ?? 'tidak diketahui',
    cpu_threads: cpus.length,
    ram_gb: +(os.totalmem() / 1e9).toFixed(1),
    os: `${os.type()} ${os.release()} (${os.arch()})`,
    node: process.version,
    angular: pkgVersion('@angular/core'),
    rxjs: pkgVersion('rxjs'),
    typescript: pkgVersion('typescript'),
    ngrx_signals: pkgVersion('@ngrx/signals'),
    playwright: pkgVersion('playwright'),
    browser: 'Chromium ' + browserVersion,
    headless: true,
    viewport: '1280x900',
    latency_ms: LATENCY,
    failure_rate: FAILURE,
    reps: REPS,
    warmup: WARMUP,
    observation_ms: OBSERVATION_MS,
  };
}

async function waitForServer(url, timeoutMs = 90_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
      if (res.ok) return true;
    } catch {
      /* belum siap */
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error('server tidak siap: ' + url);
}

async function runScenario(page, scenario) {
  if (scenario === 'S1') {
    await page.evaluate(() => window.__lab.burst('#submitBtn', 100, 20));
  } else if (scenario === 'S2') {
    await page.evaluate(async () => {
      const input = document.querySelector('#query');
      const button = document.querySelector('#searchBtn');
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype, 'value',
      ).set;
      for (let i = 0; i < 20; i++) {
        setter.call(input, 'kueri-' + i);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        button.click();
        await new Promise((r) => setTimeout(r, 60));
      }
    });
  } else if (scenario === 'S3') {
    await page.click('#syncBtn');
  } else {
    await page.click('#parallelBtn');
  }
}

function p95(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.ceil(sorted.length * 0.95) - 1;
  return sorted[Math.max(0, index)];
}

function orderViolations(log) {
  const syncs = log.filter((l) => l.kind === 'sync' && l.status === 'ok');
  let violations = 0;
  for (let i = 0; i < syncs.length; i++) {
    for (let j = i + 1; j < syncs.length; j++) {
      const a = syncs[i];
      const b = syncs[j];
      const inverted =
        (a.start < b.start && a.end > b.end) ||
        (a.start > b.start && a.end < b.end);
      if (inverted) violations++;
    }
  }
  return violations;
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function csvEscape(value) {
  const s = String(value ?? '');
  return /[",\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
}

async function main() {
  const server = SHOULD_SERVE
    ? spawn('npx', ['ng', 'serve', '--port', '4200', '--host', '127.0.0.1', ...(REMOTE ? ['--configuration', 'local'] : [])], {
        cwd: process.cwd(),
        stdio: 'ignore',
      })
    : null;

  const stop = () => server?.kill('SIGTERM');
  process.on('exit', stop);

  await waitForServer(URL);

  const browser = await chromium.launch();
  const env = collectEnvironment(browser.version());
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(
    path.join(path.dirname(OUT), 'lingkungan.json'),
    JSON.stringify(env, null, 2) + '\n',
  );

  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(PAGE_URL);
  await page.waitForFunction(() => Boolean(window.__lab));

  const rows = [];
  let run = 0;
  const measured = MODES.length * SCENARIOS.length * REPS;

  async function execute(mode, scenario, rep, order) {
    run++;
    await page.evaluate(
      ({ mode, latency, failure }) => {
        window.__lab.setMode(mode);
        window.__lab.setLatency(latency);
        window.__lab.setFailure(failure);
        window.__lab.reset();
      },
      { mode, latency: LATENCY, failure: FAILURE },
    );
    await page.waitForTimeout(80);
    const before = await page.evaluate(() => window.__lab.metrics());

    const started = Date.now();
    await runScenario(page, scenario);
    await page.waitForTimeout(OBSERVATION_MS);

    const m = await page.evaluate(() => window.__lab.metrics());
    const durations = m.log
      .filter((l) => l.status === 'ok' && l.end > 0)
      .map((l) => l.end - l.start);

    const clicks = m.clicks || 0;
    const requests = m.requests || 0;
    const expected = scenario === 'S3' ? 5 : scenario === 'S4' ? 10 : clicks;

    rows.push({
      run,
      rep,
      order,
      mode,
      scenario,
      latency_ms: LATENCY,
      failure_rate: FAILURE,
      clicks,
      requests,
      completed: m.completed,
      failed: m.failed,
      cancelled: m.cancelled,
      active_before: before.active,
      active_after: m.active,
      duplicates:
        scenario === 'S1' || scenario === 'S2'
          ? Math.max(0, requests - clicks)
          : '',
      not_started: Math.max(0, expected - requests),
      freshness: scenario === 'S2' ? String(m.lastQuery === m.lastResult) : '',
      order_violations: scenario === 'S3' ? orderViolations(m.log) : '',
      p95_ms: p95(durations).toFixed(1),
      wall_ms: Date.now() - started,
    });

    process.stdout.write(
      `\r${rep === 0 ? 'warmup' : run + '/' + measured}  ${mode}/${scenario}` +
      `  req=${requests} ok=${m.completed} cancel=${m.cancelled}   `,
    );
  }

  // pemanasan, dibuang
  for (const scenario of SCENARIOS) {
    for (const mode of shuffle(MODES)) {
      for (let w = 0; w < WARMUP; w++) {
        await execute(mode, scenario, 0, 0);
      }
    }
  }
  rows.length = 0;
  run = 0;

  for (let rep = 1; rep <= REPS; rep++) {
    for (const scenario of SCENARIOS) {
      const modes = shuffle(MODES);
      for (let order = 1; order <= modes.length; order++) {
        await execute(modes[order - 1], scenario, rep, order);
      }
    }
  }
  process.stdout.write('\n');

  await browser.close();
  stop();

  const header = Object.keys(rows[0]);
  const body = rows.map((row) => header.map((h) => csvEscape(row[h])).join(','));
  fs.writeFileSync(OUT, [header.join(','), ...body].join('\n') + '\n');
  console.log('tersimpan:', OUT, `(${rows.length} baris)`);

  const byCell = new Map();
  for (const row of rows) {
    const key = row.mode + '|' + row.scenario;
    const entry = byCell.get(key) ?? { n: 0, req: 0, dup: 0, pending: 0, ok: 0, cancel: 0 };
    entry.n++;
    entry.req += row.requests;
    entry.dup += Number(row.duplicates || 0);
    entry.pending += Number(row.not_started);
    entry.ok += row.completed;
    entry.cancel += row.cancelled;
    byCell.set(key, entry);
  }

  console.log('\nmode/skenario       n  req  dup  belum_mulai  ok  cancel');
  for (const [key, v] of [...byCell].sort()) {
    const [mode, scenario] = key.split('|');
    console.log(
      `${mode.padEnd(10)} ${scenario}  ${String(v.n).padStart(3)}` +
      `  ${(v.req / v.n).toFixed(1).padStart(5)}` +
      `  ${String(v.dup).padStart(3)}` +
      `  ${String(v.pending).padStart(11)}` +
      `  ${String(v.ok).padStart(4)}  ${String(v.cancel).padStart(6)}`,
    );
  }
}

main().catch((err) => {
  console.error('\nGAGAL:', err);
  process.exit(1);
});
