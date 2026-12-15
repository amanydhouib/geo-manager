// `npm run dev` for the website also starts the office (the app, port 5173) and its API (4000),
// so "Try the office" always opens a working office. Anything already running is left alone.
import { spawn } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const children = [];

// true when something answers on this port (so we don't start a second copy of a running server).
function answers(port, host) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host });
    socket.setTimeout(800, () => { socket.destroy(); resolve(false); });
    socket.once('connect', () => { socket.end(); resolve(true); });
    socket.once('error', () => resolve(false));
  });
}

// Vite listens on "localhost", which is often only the IPv6 address (::1); check both.
async function isListening(port) {
  const [v4, v6] = await Promise.all([answers(port, '127.0.0.1'), answers(port, '::1')]);
  return v4 || v6;
}

// Starts one part (API, office or website) with npm and prefixes its log lines with its name.
function run(name, cwd, script, port) {
  // Each service gets its own PORT; a launcher's PORT must not leak into the API.
  const env = { ...process.env, PORT: String(port) };
  // One fixed command string (no user input), so the shell needs no argument array.
  const child = spawn(`npm ${script}`, { cwd: path.join(root, cwd), env, shell: true, stdio: ['ignore', 'pipe', 'pipe'] });
  const tag = `[${name}]`;
  child.stdout.on('data', (d) => process.stdout.write(`${tag} ${d}`));
  child.stderr.on('data', (d) => process.stderr.write(`${tag} ${d}`));
  child.on('exit', (code) => { if (code) console.log(`${tag} stopped (code ${code})`); });
  children.push(child);
}

const services = [
  { name: 'api', cwd: 'server', port: 4000, script: 'run start' },
  { name: 'office', cwd: 'client', port: 5173, script: 'run dev -- --port 5173 --strictPort' },
  { name: 'site', cwd: 'site', port: 5174, script: 'run dev:site' },
];

for (const s of services) {
  if (await isListening(s.port)) console.log(`[${s.name}] already running on http://localhost:${s.port}`);
  else run(s.name, s.cwd, s.script, s.port);
}
console.log('\nWebsite: http://localhost:5174   Office: http://localhost:5173   Stop: Ctrl+C\n');

// Ctrl+C: stops every part this script started (on Windows, the whole process tree).
function stop() {
  children.forEach((c) => {
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(c.pid), '/T', '/F'], { stdio: 'ignore' });
    else c.kill('SIGTERM');
  });
  setTimeout(() => process.exit(0), 300);
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
