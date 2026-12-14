import { createServer } from 'node:http';
import { join } from 'node:path';
import { config } from './config.js';
import { createStore, seedDemo } from './db.js';
import { createHandler } from './app.js';
import { currentWeek, nowISO } from './domain.js';
import { flushOutbox, queueEmail } from './providers.js';
if (config.production && config.demo) throw new Error('Demo mode must not run in production. Set DEMO_MODE=false.');
if (!config.demo && (!config.supabaseUrl || !config.supabaseKey || !config.adminEmail)) throw new Error('Live mode requires Supabase authentication and ADMIN_EMAIL.');
if (config.production && !config.url.startsWith('https://')) throw new Error('Production requires an HTTPS APP_URL.');
const store = createStore(join(config.dataDir, config.demo ? 'demo.sqlite' : 'platform.sqlite'));
if (config.demo) seedDemo(store);
const server = createServer(createHandler(store, config));
server.requestTimeout = 30000;
server.headersTimeout = 15000;
server.listen(config.port, config.demo ? '127.0.0.1' : process.env.HOST || '0.0.0.0', () => console.log(`CAPE ${config.demo ? 'LOCAL DEMO (no real payments or emails)' : 'live service'}: http://localhost:${config.port}`));
let processing = false;
const timer = setInterval(async () => {
  if (processing) return;
  processing = true;
  try {
    const s = store.settings(),
      local = new Date(Date.now() + 19800000);
    if (local.getUTCDay() === s.reminderDay && local.getUTCHours() >= s.reminderHour) {
      for (const e of store.list('enrollments').filter(x => x.status === 'active')) {
        const week = currentWeek(e),
          max = e.program === 'project' ? 12 : 4;
        if (week < 1 || week > max) continue;
        const checkin = store.get('checkins', `${e.userId}:${week}`);
        if (checkin && checkin.status !== 'draft') continue;
        const user = store.get('users', e.userId);
        queueEmail(store, config, 'reminder', user, {
          week
        }, `reminder:${e.userId}:${e.startDate}:${week}`);
      }
    }
    await flushOutbox(store, config);
    store.db.prepare('DELETE FROM sessions WHERE expires<?').run(Date.now());
    store.db.prepare('DELETE FROM oauth_states WHERE expires<?').run(Date.now());
  } catch (error) {
    console.error('Worker error:', error.message);
  } finally {
    processing = false;
  }
}, 60000);
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  clearInterval(timer);
  server.close(() => {
    store.close();
    process.exit(0);
  });
});
