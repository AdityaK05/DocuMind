'use strict';

const { spawnSync } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { startGroqStub } = require('./groq-stub');
const { start, stop, portInUse, waitFor } = require('./processes');
const { runSuite } = require('./suite');

const backendDir = path.resolve(__dirname, '../backend');
const frontendDir = path.resolve(__dirname, '../frontend');
const logs = path.join(__dirname, 'logs');
const screenshots = path.join(__dirname, 'screenshots');

function portFrom(name, fallback) {
  const port = Number(process.env[name] || fallback);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error(`${name} must be a port number.`);
  return port;
}

function runNpm(args, env) {
  if (!process.env.npm_execpath) throw new Error('Start the suite with `npm test`.');
  const result = spawnSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd: backendDir,
    env,
    encoding: 'utf8',
    timeout: 5 * 60_000,
  });
  fs.appendFileSync(path.join(logs, 'setup.log'), `$ npm ${args.join(' ')}\n${result.stdout}${result.stderr}\n`);
  if (result.status !== 0) throw new Error(`npm ${args.join(' ')} failed:\n${result.stdout}${result.stderr}`);
}

// Returns false when the model cannot be downloaded and a stand-in is acceptable.
function realModelLoads(env, required) {
  const probe = `require('./dist/services/huggingface').generateEmbeddings(['probe']).then(
    ([vector]) => { process.exitCode = vector.length === 384 ? 0 : 1; },
    (error) => { console.error(error); process.exitCode = error?.cause?.message === 'fetch failed' ? 2 : 1; });`;
  const result = spawnSync(process.execPath, ['-e', probe], { cwd: backendDir, env, encoding: 'utf8', timeout: 10 * 60_000 });
  fs.appendFileSync(path.join(logs, 'setup.log'), `$ embedding model probe\n${result.stdout}${result.stderr}\n`);
  if (result.status === 0) return true;
  if (result.status === 2 && !required) return false;
  throw new Error(`The embedding model could not be loaded. See e2e/logs/setup.log.\n${result.stderr.slice(0, 2000)}`);
}

async function main() {
  const apiPort = portFrom('E2E_API_PORT', 3001);
  const webPort = portFrom('E2E_WEB_PORT', 3000);
  const api = `http://localhost:${apiPort}`;
  const web = `http://localhost:${webPort}`;
  const requireRealModel = process.env.E2E_REQUIRE_REAL_MODEL === '1';

  for (const dir of [logs, screenshots]) {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir);
  }
  for (const file of [path.join(backendDir, 'dist/index.js'), path.join(frontendDir, '.next/BUILD_ID')]) {
    if (!fs.existsSync(file)) throw new Error(`Build the app first: ${file} is missing.`);
  }
  for (const [name, port] of [['E2E_API_PORT', apiPort], ['E2E_WEB_PORT', webPort]]) {
    if (await portInUse(port)) {
      throw new Error(`Port ${port} is already in use, and the suite never stops other processes. Set ${name} to a free port.`);
    }
  }

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'documind-e2e-'));
  const user = {
    email: `e2e-${randomBytes(6).toString('hex')}@example.test`,
    password: randomBytes(18).toString('base64url'),
    name: 'E2E Tester',
  };
  // Every setting is explicit so nothing comes from a developer's backend/.env.
  const backendEnv = {
    ...process.env,
    DOTENV_CONFIG_PATH: path.join(tmp, 'no.env'),
    NODE_ENV: 'development',
    PORT: String(apiPort),
    FRONTEND_URL: web,
    DATABASE_URL: `file:${path.join(tmp, 'e2e.db').replace(/\\/g, '/')}`,
    JWT_SECRET: randomBytes(48).toString('hex'),
    PINECONE_API_KEY: '',
    PINECONE_INDEX_NAME: '',
    GROQ_API_KEY: '',
    GROQ_BASE_URL: '',
    MODEL_CACHE_DIR: process.env.MODEL_CACHE_DIR ? path.resolve(process.env.MODEL_CACHE_DIR) : '',
  };
  const frontendEnv = { ...process.env, NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1' };
  delete frontendEnv.NEXT_PUBLIC_API_URL;

  let backend;
  let frontend;
  let stub;
  try {
    runNpm(['exec', '--no', '--', 'prisma', 'db', 'push', '--skip-generate'], backendEnv);
    runNpm(['run', 'user:create'], {
      ...backendEnv,
      DOCUMIND_USER_EMAIL: user.email,
      DOCUMIND_USER_PASSWORD: user.password,
      DOCUMIND_USER_NAME: user.name,
      DOCUMIND_USER_ROLE: 'user',
    });

    const realModel = realModelLoads(backendEnv, requireRealModel);
    if (!realModel) {
      console.warn(
        '\nWARNING: the embedding model could not be downloaded. Using a WORD-HASHING STAND-IN;\n' +
          'semantic search quality is NOT being tested. Set E2E_REQUIRE_REAL_MODEL=1 to require the model.\n',
      );
    }
    const preload = realModel ? [] : ['--require', path.join(__dirname, 'stand-in-embedder.cjs')];

    const startBackend = async (extraEnv, logName) => {
      backend = start([...preload, 'dist/index.js'], {
        cwd: backendDir,
        env: { ...backendEnv, ...extraEnv },
        logFile: path.join(logs, logName),
      });
      await waitFor(`${api}/api/health`, backend, 'backend');
    };

    await startBackend({}, 'backend.log');
    frontend = start([path.join(frontendDir, 'node_modules/next/dist/bin/next'), 'start', '-p', String(webPort)], {
      cwd: frontendDir,
      env: frontendEnv,
      logFile: path.join(logs, 'frontend.log'),
    });
    const loginPage = await waitFor(`${web}/login`, frontend, 'frontend');
    const csp = loginPage.headers.get('content-security-policy') ?? '';
    if (!csp.includes(`connect-src 'self' ${api};`)) {
      throw new Error(`The frontend was not built for this API. Rebuild it with NEXT_PUBLIC_API_URL=${api}. Its CSP is: ${csp || '(none)'}`);
    }

    const passed = await runSuite({
      web,
      api,
      user,
      realModel,
      screenshots,
      fixtures: path.join(__dirname, 'fixtures'),
      restartWithGroqStub: async () => {
        await stop(backend);
        stub = await startGroqStub();
        await startBackend({ GROQ_API_KEY: stub.apiKey, GROQ_BASE_URL: stub.url }, 'backend-with-groq-stub.log');
        return stub;
      },
    });
    if (!passed) process.exitCode = 1;
  } finally {
    await stop(frontend);
    await stop(backend);
    stub?.close();
    fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
