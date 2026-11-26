// `npm run dev` for the website also starts the office (the app, port 5173) and its API (4000),
// so "Try the office" always opens a working office. Anything already running is left alone.
import { spawn } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const children = [];

function isListening(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host: '127.0.0.1' });
    socket.once('connect', () => { socket.end(); resolve(true); });
    socket.once('error', () => resolve(false));
  });
}

function run(name, cwd, args, port) {
  // Each service gets its own PORT; a launcher's PORT must not leak into the API.
  const env = { ...process.env, PORT: String(port) };
  const child = spawn('npm', args, { cwd: path.join(root, cwd), env, shell: true, stdio: ['ignore', 'pipe', 'pipe'] });
  const tag = `[${name}]`;
  child.stdout.on('data', (d) => process.stdout.write(`${tag} ${d}`));
  child.stderr.on('data', (d) => process.stderr.write(`${tag} ${d}`));
  child.on('exit', (code) => { if (code) console.log(`${tag} stopped (code ${code})`); });
  children.push(child);
}

const services = [
  { name: 'api', cwd: 'server', port: 4000, args: ['run', 'start'] },
  { name: 'office', cwd: 'client', port: 5173, args: ['run', 'dev', '--', '--port', '5173', '--strictPort'] },
];

for (const s of services) {
  if (await isListening(s.port)) console.log(`[${s.name}] already running on ${s.port}`);
  else run(s.name, s.cwd, s.args, s.port);
}
run('site', 'site', ['run', 'dev:site'], 5174);

function stop() {
  children.forEach((c) => {
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(c.pid), '/T', '/F'], { stdio: 'ignore' });
    else c.kill('SIGTERM');
  });
  setTimeout(() => process.exit(0), 300);
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
