import { loadEnvFile } from 'node:process';
try {
  loadEnvFile('.env');
} catch (e) {
  if (e.code !== 'ENOENT') throw e;
}
process.env.APP_URL ||= 'http://localhost:5173';
import { spawn } from 'node:child_process';
const children = [spawn(process.execPath, ['--watch', 'server/index.js'], {
  stdio: 'inherit'
}), spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1'], {
  stdio: 'inherit'
})];
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  children.forEach(p => p.kill());
  process.exit();
});
children.forEach(p => p.on('exit', code => {
  children.forEach(other => other.kill());
  process.exit(code || 0);
}));
