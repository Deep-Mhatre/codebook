#!/usr/bin/env node

const baseUrl = (
  process.env.KEEP_ALIVE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  'http://localhost:3000'
).replace(/\/+$/, '');

const healthUrl = `${baseUrl}/api/health`;
const intervalMs = Number(process.env.KEEP_ALIVE_INTERVAL_MS) || 4 * 60 * 1000; // 4 minutes
const runOnce = process.argv.includes('--once');

async function ping() {
  const startedAt = Date.now();
  const timestamp = new Date().toISOString();

  try {
    const res = await fetch(healthUrl, {
      method: 'GET',
      headers: { 'User-Agent': 'codebook-keep-alive/1.0' },
      signal: AbortSignal.timeout(15000),
    });

    const elapsed = Date.now() - startedAt;
    const body = await res.json().catch(() => ({}));

    if (res.ok && body.ok) {
      console.log(`[${timestamp}] OK ${res.status} (${elapsed}ms) db=${body.db}`);
      return true;
    }

    console.warn(`[${timestamp}] WARN ${res.status} (${elapsed}ms)`, body);
    return false;
  } catch (err) {
    const elapsed = Date.now() - startedAt;
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[${timestamp}] ERR (${elapsed}ms): ${message}`);
    return false;
  }
}

async function main() {
  console.log(`Keep-alive pinger started -> ${healthUrl}`);

  if (runOnce) {
    const ok = await ping();
    process.exit(ok ? 0 : 1);
  }

  console.log(`Interval: ${Math.round(intervalMs / 1000)}s (Ctrl+C to stop)`);
  await ping();

  const timer = setInterval(ping, intervalMs);

  const shutdown = () => {
    clearInterval(timer);
    console.log('Keep-alive pinger stopped.');
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main();
