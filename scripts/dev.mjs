import {spawn} from 'node:child_process';

const processes = [
  spawn(process.execPath, ['scripts/local-server.mjs'], {stdio: 'inherit'}),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', ...process.argv.slice(2)], {stdio: 'inherit'})
];
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const process of processes) process.kill();
  globalThis.process.exit(code);
}
for (const process of processes) {
  process.on('error', error => {console.error(error.message); stop(1);});
  process.on('exit', code => stop(code || 0));
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop());
