import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createWorkshopServer } from '../api/server.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const mode = process.argv[2] || 'all';
const online = process.argv.includes('--online');
if (!['newman', 'karate', 'all'].includes(mode)) throw new Error('Use newman, karate or all.');
const server = createWorkshopServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const baseUrl = `http://127.0.0.1:${server.address().port}`;
console.log(`Temporary workshop API: ${baseUrl}`);
let child;
let interrupted = false;
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  interrupted = true;
  child?.kill(signal);
});

function run(command, args) {
  return new Promise((resolve, reject) => {
    child = spawn(command, args, {
      cwd: root, stdio: 'inherit',
      // Maven is a .cmd launcher on Windows. Its arguments below are fixed relative paths.
      shell: process.platform === 'win32' && command === 'mvn',
      env: { ...process.env, WORKSHOP_BASE_URL: baseUrl },
    });
    child.on('error', reject);
    child.on('exit', (code, signal) => signal ? reject(new Error(`Runner stopped: ${signal}`)) : resolve(code ?? 1));
  });
}
try {
  let result = 0;
  if (result === 0 && mode !== 'karate' && !interrupted) result = await run(process.execPath, ['postman/run-newman.cjs']);
  if (result === 0 && mode !== 'newman' && !interrupted) {
    result = await run('mvn', [
      ...(online ? [] : ['-o']), '-B', '-f', 'karate/pom.xml',
      '-Dmaven.repo.local=.maven-repository', 'test',
    ]);
  }
  process.exitCode = interrupted ? 130 : result;
} catch (error) {
  console.error(error.message);
  console.error('Karate needs Java 17+ and Maven on PATH. Source-only copies need npm run test:karate:online once before the offline session.');
  process.exitCode = 1;
} finally {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
