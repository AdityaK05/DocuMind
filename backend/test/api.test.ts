import assert from 'node:assert/strict';
import { execSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, before, test } from 'node:test';

const root = resolve(__dirname, '..');
const dir = mkdtempSync(join(tmpdir(), 'documind-test-'));
const ORIGIN = 'http://localhost:3000';
const PASSWORD = 'correct-horse-battery';

// Set before anything loads dotenv or Prisma; neither overrides existing variables.
Object.assign(process.env, {
  DATABASE_URL: `file:${join(dir, 'test.db').replace(/\\/g, '/')}`,
  JWT_SECRET: randomBytes(32).toString('hex'),
  NODE_ENV: 'test',
  FRONTEND_URL: ORIGIN,
  PINECONE_API_KEY: '',
  GROQ_API_KEY: '',
});

let server: Server;
let base: string;
let prisma: typeof import('../src/db').prisma;
let alice: string;
let bob: string;
let aliceWorkspace: string;
let bobWorkspace: string;
let documentId: string;
let realModel = true;

// Word-hashing stand-in, used only when the real model cannot be downloaded and REQUIRE_REAL_MODEL is not 1.
const fakeEmbeddings = async (texts: string[]) =>
  texts.map((text) => {
    const vector: number[] = new Array(384).fill(0);
    for (const word of text.toLowerCase().match(/\p{L}+/gu) ?? []) {
      vector[[...word].reduce((hash, c) => (hash * 31 + c.charCodeAt(0)) % 384, 0)] += 1;
    }
    const length = Math.hypot(...vector) || 1;
    return vector.map((value) => value / length);
  });

async function loadEmbedder() {
  const path = require.resolve('../src/services/huggingface');
  try {
    await (require(path) as typeof import('../src/services/huggingface')).generateEmbeddings(['probe']);
  } catch (error) {
    if (process.env.REQUIRE_REAL_MODEL === '1') throw error;
    if ((error as { cause?: Error }).cause?.message !== 'fetch failed') throw error;
    realModel = false;
    require.cache[path]!.exports = { generateEmbeddings: fakeEmbeddings };
    console.warn('WARNING: the embedding model could not be downloaded; using a word-hashing stand-in.');
  }
}

type Options = { method?: string; cookie?: string; json?: unknown; body?: RequestInit['body']; headers?: Record<string, string> };

async function api(path: string, { method, cookie, json, body, headers = {} }: Options = {}) {
  const response = await fetch(`${base}/api${path}`, {
    method: method ?? (json !== undefined || body ? 'POST' : 'GET'),
    headers: {
      ...(cookie && { cookie }),
      ...(json !== undefined && { 'content-type': 'application/json' }),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : body,
  });
  const text = await response.text();
  return { status: response.status, headers: response.headers, body: text ? JSON.parse(text) : undefined };
}

function upload(cookie: string, workspaceId: string, name: string, content: string | Buffer, extra: Record<string, string> = {}) {
  const form = new FormData();
  form.append('workspaceId', workspaceId);
  for (const [key, value] of Object.entries(extra)) form.append(key, value);
  form.append('file', new Blob([new Uint8Array(Buffer.from(content))]), name);
  return api('/documents/upload', { cookie, body: form });
}

function makePdf(text?: string): Promise<Buffer> {
  const PDFDocument = require('pdfkit');
  const pdf = new PDFDocument();
  const parts: Buffer[] = [];
  pdf.on('data', (part: Buffer) => parts.push(part));
  const done = new Promise<Buffer>((ok) => pdf.on('end', () => ok(Buffer.concat(parts))));
  if (text) pdf.text(text);
  pdf.end();
  return done;
}

function createUser(email: string, name: string) {
  return execSync('npm run user:create --silent', {
    cwd: root,
    env: { ...process.env, DOCUMIND_USER_EMAIL: email, DOCUMIND_USER_PASSWORD: PASSWORD, DOCUMIND_USER_NAME: name },
  }).toString();
}

async function signIn(email: string) {
  const response = await api('/auth/login', { json: { email, password: PASSWORD } });
  assert.equal(response.status, 200);
  return response.headers.get('set-cookie')!.split(';')[0];
}

before(async () => {
  execSync('npx prisma db push --skip-generate', { cwd: root, env: process.env, stdio: 'pipe' });
  assert.ok(!createUser('alice@example.com', 'Alice').includes(PASSWORD));
  createUser('bob@example.com', 'Bob');
  await loadEmbedder();

  const { app } = require('../src/index') as typeof import('../src/index');
  prisma = (require('../src/db') as typeof import('../src/db')).prisma;
  server = app.listen(0);
  await new Promise((ok) => server.once('listening', ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  server?.closeAllConnections();
  server?.close();
  await prisma?.$disconnect();
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
});

test('refuses to start without JWT_SECRET', () => {
  for (const JWT_SECRET of ['', 'your_jwt_secret_here']) {
    const run = spawnSync(process.execPath, ['--import', 'tsx', 'src/index.ts'], {
      cwd: root,
      env: { ...process.env, JWT_SECRET, PORT: '0' },
      timeout: 60_000,
    });
    assert.equal(run.status, 1);
    assert.match(run.stderr.toString(), /JWT_SECRET is not set/);
  }
});

test('protected endpoints need a valid session', async () => {
  for (const path of ['/auth/me', '/dashboard', '/documents', '/documents/x', '/workspaces', '/workspaces/x', '/search?q=a', '/qa/history']) {
    assert.equal((await api(path)).status, 401, path);
  }
  assert.equal((await api('/qa', { json: { question: 'hi' } })).status, 401);
  assert.equal((await api('/documents/x', { method: 'DELETE' })).status, 401);
  assert.equal((await api('/documents/upload', { method: 'POST' })).status, 401);
  const unsigned = `${Buffer.from('{"alg":"none"}').toString('base64url')}.${Buffer.from('{"id":"x"}').toString('base64url')}.`;
  assert.equal((await api('/documents', { cookie: `dm_session=${unsigned}` })).status, 401);
  assert.equal((await api('/health')).status, 200);
});

test('login succeeds, fails generically and logout clears the cookie', async () => {
  const ok = await api('/auth/login', { json: { email: 'ALICE@example.com', password: PASSWORD } });
  assert.equal(ok.status, 200);
  assert.deepEqual(Object.keys(ok.body.user).sort(), ['createdAt', 'email', 'id', 'name', 'role']);
  const cookie = ok.headers.get('set-cookie')!;
  assert.match(cookie, /^dm_session=.+; Max-Age=86400;.*HttpOnly.*SameSite=Lax/);
  assert.doesNotMatch(cookie, /Secure/);

  const wrong = await api('/auth/login', { json: { email: 'alice@example.com', password: 'nope' } });
  const unknown = await api('/auth/login', { json: { email: 'nobody@example.com', password: 'nope' } });
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.deepEqual(wrong.body, unknown.body);

  alice = await signIn('alice@example.com');
  bob = await signIn('bob@example.com');
  assert.equal((await api('/auth/me', { cookie: alice })).body.user.name, 'Alice');

  const out = await api('/auth/logout', { method: 'POST' });
  assert.equal(out.status, 204);
  assert.match(out.headers.get('set-cookie')!, /^dm_session=;.*Expires=Thu, 01 Jan 1970/);

  aliceWorkspace = (await api('/workspaces', { cookie: alice })).body[0].id;
  bobWorkspace = (await api('/workspaces', { cookie: bob })).body[0].id;
});

test('rejects untrusted origins on state-changing requests', async () => {
  const evil = { origin: 'http://evil.example' };
  assert.equal((await api('/workspaces', { cookie: alice, json: { name: 'x' }, headers: evil })).status, 403);
  assert.equal((await api('/auth/logout', { method: 'POST', headers: { origin: 'null' } })).status, 403);
  const allowed = await api('/auth/logout', { method: 'POST', headers: { origin: ORIGIN } });
  assert.equal(allowed.status, 204);
  assert.equal(allowed.headers.get('access-control-allow-origin'), ORIGIN);
  assert.equal(allowed.headers.get('access-control-allow-credentials'), 'true');
  assert.equal((await api('/documents', { cookie: alice, headers: evil })).status, 200);
});

test('validates input', async () => {
  const unknownField = await api('/workspaces', { cookie: alice, json: { name: 'x', ownerId: 'someone' } });
  assert.equal(unknownField.status, 400);
  assert.match(unknownField.body.error, /ownerId/);
  assert.equal((await api('/workspaces', { cookie: alice, json: { name: 'x'.repeat(101) } })).status, 400);
  assert.equal((await api('/search?q=a&limit=9', { cookie: alice })).status, 400);
  assert.equal((await api('/qa', { cookie: alice, json: { question: '' } })).status, 400);
  const badJson = await api('/workspaces', { cookie: alice, body: '{', headers: { 'content-type': 'application/json' } });
  assert.equal(badJson.status, 400);
  assert.equal((await api('/workspaces', { cookie: alice, json: { name: 'x'.repeat(200_000) } })).status, 413);
  assert.equal((await api('/nope', { cookie: alice })).status, 404);

  for (const [name, content] of [['a.exe', 'MZ'], ['fake.pdf', 'not a pdf'], ['nul.txt', 'a\0b'], ['latin.md', Buffer.from([0xe9])]] as const) {
    assert.equal((await upload(alice, aliceWorkspace, name, content)).status, 400, name);
  }
  assert.equal((await upload(alice, aliceWorkspace, 'a.txt', 'hello', { extra: '1' })).status, 400);
  assert.equal((await upload(alice, aliceWorkspace, 'big.txt', Buffer.alloc(20 * 1024 * 1024 + 1, 'a'))).status, 413);
  const broken = await api('/documents/upload', { cookie: alice, body: 'x', headers: { 'content-type': 'multipart/form-data' } });
  assert.equal(broken.status, 400);
  assert.equal((await api('/documents', { cookie: alice })).body.length, 0);
});

test('answers honestly when nothing is indexed', async () => {
  const response = await api('/qa', { cookie: alice, json: { question: 'What is in my documents?' } });
  assert.equal(response.status, 200);
  assert.deepEqual(response.body.result.citations, []);
  assert.equal(response.body.result.confidence, undefined);
});

test('uploaded text is listed, detailed and searchable', async () => {
  const created = await upload(alice, aliceWorkspace, 'café notes.txt', 'The aurora borealis is caused by solar wind particles.');
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const { document } = created.body;
  documentId = document.id;
  assert.equal(document.status, 'indexed');
  assert.equal(document.name, 'café notes.txt');
  assert.equal(document.uploadedBy, 'Alice');
  assert.deepEqual(document.tags, []);

  assert.deepEqual((await api('/documents', { cookie: alice })).body.map((d: { id: string }) => d.id), [documentId]);

  const detail = (await api(`/documents/${documentId}`, { cookie: alice })).body;
  assert.equal(detail.workspace.documentCount, 1);
  assert.deepEqual(
    detail.pipeline.map((s: { stage: string; status: string }) => `${s.stage}:${s.status}`),
    ['file_validation', 'text_extraction', 'chunk_generation', 'embedding_creation', 'vector_storage'].map((s) => `${s}:completed`),
  );

  const search = (await api('/search?q=solar%20wind', { cookie: alice })).body;
  assert.equal(search.results[0].documentId, documentId);
  assert.equal(search.results[0].documentName, 'café notes.txt');
});

test('search matches by meaning with the real model', async (t) => {
  if (!realModel) return t.skip('embedding model unavailable');
  const search = (await api('/search?q=northern%20lights', { cookie: alice })).body;
  assert.equal(search.results[0].documentId, documentId);
  assert.ok(search.results[0].relevanceScore > 0.3);
});

test('indexes PDFs and marks textless ones as failed', async () => {
  const good = await upload(alice, aliceWorkspace, 'paper.pdf', await makePdf('Photosynthesis converts light into chemical energy.'));
  assert.equal(good.status, 201, JSON.stringify(good.body));
  assert.equal(good.body.document.pages, 1);
  const hits = (await api('/search?q=photosynthesis', { cookie: alice })).body.results;
  assert.equal(hits[0].documentId, good.body.document.id);

  const scanned = await upload(alice, aliceWorkspace, 'scan.pdf', await makePdf());
  assert.equal(scanned.status, 422);
  assert.match(scanned.body.error, /OCR/);
  const failed = (await api('/documents', { cookie: alice })).body.find((d: { name: string }) => d.name === 'scan.pdf');
  assert.equal(failed.status, 'failed');
  const { pipeline } = (await api(`/documents/${failed.id}`, { cookie: alice })).body;
  assert.equal(pipeline[1].status, 'failed');
});

test('returns 503 from /qa without a Groq key', async () => {
  const response = await api('/qa', { cookie: alice, json: { question: 'What causes the aurora?' } });
  assert.equal(response.status, 503);
  assert.match(response.body.error, /GROQ_API_KEY/);
  assert.deepEqual((await api('/qa/history', { cookie: alice })).body, []);
});

test('other users cannot see or change a workspace', async () => {
  assert.equal((await api(`/documents/${documentId}`, { cookie: bob })).status, 404);
  assert.equal((await api(`/documents/${documentId}`, { cookie: bob, method: 'DELETE' })).status, 404);
  assert.equal((await api(`/workspaces/${aliceWorkspace}`, { cookie: bob })).status, 404);
  assert.equal((await upload(bob, aliceWorkspace, 'b.txt', 'intrusion')).status, 404);
  assert.deepEqual((await api('/documents', { cookie: bob })).body, []);
  assert.deepEqual((await api('/search?q=aurora', { cookie: bob })).body.results, []);
  assert.equal((await api('/dashboard', { cookie: bob })).body.metrics.vectorChunks, 0);
  assert.equal((await api('/workspaces', { cookie: bob })).body.length, 1);
  assert.equal((await api(`/documents/${documentId}`, { cookie: alice })).status, 200);
});

test('viewers can read but not upload or delete', async () => {
  const userId = (await api('/auth/me', { cookie: bob })).body.user.id;
  const membership = await prisma.workspaceMember.create({ data: { userId, workspaceId: aliceWorkspace, role: 'viewer' } });
  const detail = await api(`/workspaces/${aliceWorkspace}`, { cookie: bob });
  assert.equal(detail.status, 200);
  assert.equal(detail.body.workspace.memberCount, 2);
  assert.deepEqual(detail.body.members.map((m: { role: string }) => m.role), ['owner', 'viewer']);
  assert.equal((await upload(bob, aliceWorkspace, 'b.txt', 'nope')).status, 403);
  assert.equal((await api(`/documents/${documentId}`, { cookie: bob, method: 'DELETE' })).status, 403);
  await prisma.workspaceMember.delete({ where: { id: membership.id } });
  assert.equal((await upload(bob, bobWorkspace, 'own.md', '# Bob')).status, 201);
});

test('creates workspaces, reports real dashboard data and deletes documents', async () => {
  const created = await api('/workspaces', { cookie: alice, json: { name: 'Research', description: '' } });
  assert.equal(created.status, 201);
  assert.equal(created.body.memberCount, 1);
  assert.equal(created.body.documentCount, 0);

  const dashboard = (await api('/dashboard', { cookie: alice })).body;
  assert.equal(dashboard.metrics.totalDocuments, 3);
  assert.equal(dashboard.metrics.processedDocuments, 2);
  assert.equal(dashboard.metrics.queriesThisMonth, 0);
  assert.equal(dashboard.metrics.vectorChunks, 2);
  assert.equal(dashboard.queryActivity.length, 7);
  assert.equal(dashboard.queryActivity[6].date, new Date().toISOString().slice(0, 10));
  assert.equal(dashboard.queryActivity[6].uploads, 3);
  assert.equal(dashboard.documents[0].name, 'scan.pdf');

  assert.equal((await api(`/documents/${documentId}`, { cookie: alice, method: 'DELETE' })).status, 204);
  assert.equal((await api(`/documents/${documentId}`, { cookie: alice })).status, 404);
  assert.equal(await prisma.documentChunk.count({ where: { documentId } }), 0);
  const log = (await api('/dashboard', { cookie: alice })).body.activityLog;
  assert.equal(log[0].action, 'document_deleted');
});

test('rate limits repeated failed logins', async () => {
  let status = 0;
  for (let i = 0; i < 12 && status !== 429; i++) {
    status = (await api('/auth/login', { json: { email: 'alice@example.com', password: 'wrong' } })).status;
  }
  assert.equal(status, 429);
});
