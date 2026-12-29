'use strict';

const { spawn, spawnSync } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs');
const net = require('node:net');
const { setTimeout: sleep } = require('node:timers/promises');

const running = new Set();
const exited = (child) => child.exitCode !== null || child.signalCode !== null;

// Only ever signals the process trees started here.
function kill(child) {
  if (exited(child)) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
    return;
  }
  try {
    process.kill(-child.pid, 'SIGKILL');
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
}

process.on('exit', () => running.forEach(kill));
for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129], ['SIGBREAK', 149]]) {
  process.on(signal, () => process.exit(code));
}

function start(args, { cwd, env, logFile }) {
  const log = fs.openSync(logFile, 'a');
  const child = spawn(process.execPath, args, {
    cwd,
    env,
    stdio: ['ignore', log, log],
    detached: process.platform !== 'win32',
    windowsHide: true,
  });
  fs.closeSync(log);
  running.add(child);
  child.on('exit', () => running.delete(child));
  return child;
}

async function stop(child) {
  if (!child || exited(child)) return;
  const done = once(child, 'exit');
  kill(child);
  await done;
}

const isListening = (port, host) =>
  new Promise((resolve) => {
    const socket = net.connect({ port, host });
    const finish = (result) => {
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(2000, () => finish(false));
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
  });

const portInUse = async (port) => (await isListening(port, '127.0.0.1')) || (await isListening(port, '::1'));

async function waitFor(url, child, name) {
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (exited(child)) throw new Error(`The ${name} exited before it was ready. See e2e/logs/.`);
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (response.ok) return response;
    } catch {
      // Not listening yet.
    }
    await sleep(250);
  }
  throw new Error(`The ${name} did not answer ${url} within 90 seconds. See e2e/logs/.`);
}

module.exports = { start, stop, portInUse, waitFor };
