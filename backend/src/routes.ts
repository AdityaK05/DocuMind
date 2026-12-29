import { randomUUID } from 'crypto';
import bcrypt from 'bcryptjs';
import { Router, type RequestHandler } from 'express';
import { rateLimit, type Options } from 'express-rate-limit';
import multer from 'multer';
import { z } from 'zod';
import { setting } from './config';
import { accessibleBy, prisma } from './db';
import { HttpError, parse, route } from './http';
import { authenticate, generateToken, SESSION_COOKIE, SESSION_MS, sessionCookie, type AuthenticatedRequest } from './middleware/auth';
import {
  activityInclude, documentInclude, queryInclude, serializeActivity, serializeDocument, serializePipeline,
  serializeQuery, serializeUser, serializeWorkspace, workspaceInclude,
} from './serializers';
import { generateAnswer } from './services/groq';
import { ingest } from './services/ingest';
import { deleteDocumentChunks, pineconeEnabled } from './services/pinecone';
import { hasSearchableDocuments, retrieve } from './services/retrieval';

const router = Router();

const limiter = (windowMs: number, limit: number, options: Partial<Options> = {}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many requests. Wait a few minutes and try again.' },
    ...options,
  });
const loginLimit = limiter(15 * 60_000, 10, { skipSuccessfulRequests: true });
const costlyLimit = limiter(60_000, 60);

const upload = multer({
  storage: multer.memoryStorage(),
  defParamCharset: 'utf8',
  limits: { fileSize: 20 * 1024 * 1024, files: 1, fields: 5, fieldSize: 1024, parts: 6 },
}).single('file');

const receiveFile: RequestHandler = (req, res, next) => {
  upload(req, res, (error: unknown) => {
    if (!error) return next();
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      return next(new HttpError(413, 'The file is larger than 20 MB. Upload a smaller file.'));
    }
    next(new HttpError(400, 'The upload could not be read. Send a single file in the "file" field and try again.'));
  });
};

const text = (max: number) => z.string().trim().min(1).max(max);
const loginSchema = z.object({ email: z.string().trim().toLowerCase().email().max(254), password: z.string().min(1).max(200) }).strict();
const idSchema = z.object({ id: text(64) }).strict();
const uploadSchema = z.object({ workspaceId: text(64) }).strict();
const workspaceSchema = z.object({ name: text(100), description: z.string().trim().max(500).optional() }).strict();
const searchSchema = z.object({ q: text(500) }).strict();
const qaSchema = z.object({ question: text(1000) }).strict();

const userIdOf = (req: AuthenticatedRequest) => req.user!.id;
const notFound = (what: string) => new HttpError(404, `${what} not found. It may have been deleted, or you may not have access.`);

async function requireWriteAccess(workspaceId: string, userId: string) {
  const workspace = await prisma.workspace.findFirst({
    where: { id: workspaceId, ...accessibleBy(userId) },
    select: { ownerId: true, members: { where: { userId }, select: { role: true } } },
  });
  if (!workspace) throw notFound('Workspace');
  if (workspace.ownerId !== userId && workspace.members[0]?.role === 'viewer') {
    throw new HttpError(403, 'You have view-only access to this workspace. Ask its owner for edit access.');
  }
}

// ---------------------------------------------------------
// Public
// ---------------------------------------------------------

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Compared against for unknown emails so both failures take the same time.
const DUMMY_HASH = bcrypt.hashSync(randomUUID(), 12);

router.post('/auth/login', loginLimit, route(async (req, res) => {
  const { email, password } = parse(loginSchema, req.body);
  const user = await prisma.user.findUnique({ where: { email } });
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user?.passwordHash || !matches) {
    throw new HttpError(401, 'Email or password is incorrect. Check both and try again.');
  }
  res.cookie(SESSION_COOKIE, generateToken(user), { ...sessionCookie(), maxAge: SESSION_MS });
  res.json({ user: serializeUser(user) });
}));

router.post('/auth/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE, sessionCookie());
  res.status(204).end();
});

router.use(authenticate);

router.get('/auth/me', route(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: userIdOf(req) } });
  if (!user) throw new HttpError(401, 'This account no longer exists. Sign in with another account.');
  res.json({ user: serializeUser(user) });
}));

// ---------------------------------------------------------
// Dashboard
// ---------------------------------------------------------

router.get('/dashboard', route(async (req, res) => {
  const userId = userIdOf(req);
  const workspace = accessibleBy(userId);
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const days = Array.from({ length: 7 }, (_, i) => new Date(today - (6 - i) * 86_400_000));
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  const [documents, vectorChunks, queriesThisMonth, recentQueries, activity] = await Promise.all([
    prisma.document.findMany({ where: { workspace }, include: documentInclude, orderBy: { createdAt: 'desc' } }),
    prisma.documentChunk.count({ where: { document: { workspace } } }),
    prisma.query.count({ where: { userId, workspace, createdAt: { gte: monthStart } } }),
    prisma.query.findMany({ where: { userId, workspace, createdAt: { gte: days[0] } }, select: { createdAt: true } }),
    prisma.activityLog.findMany({ where: { workspace }, include: activityInclude, orderBy: { createdAt: 'desc' }, take: 10 }),
  ]);

  const dayOf = (date: Date) => date.toISOString().slice(0, 10);
  const onDay = (rows: { createdAt: Date }[], date: string) => rows.filter((r) => dayOf(r.createdAt) === date).length;

  res.json({
    metrics: {
      totalDocuments: documents.length,
      processedDocuments: documents.filter((d) => d.status === 'indexed').length,
      pendingProcessing: documents.filter((d) => d.status === 'pending' || d.status === 'processing').length,
      vectorChunks,
      queriesThisMonth,
    },
    documents: documents.map(serializeDocument),
    activityLog: activity.map(serializeActivity),
    queryActivity: days.map(dayOf).map((date) => ({ date, uploads: onDay(documents, date), queries: onDay(recentQueries, date) })),
  });
}));

// ---------------------------------------------------------
// Documents
// ---------------------------------------------------------

router.get('/documents', route(async (req, res) => {
  const documents = await prisma.document.findMany({
    where: { workspace: accessibleBy(userIdOf(req)) },
    include: documentInclude,
    orderBy: { createdAt: 'desc' },
  });
  res.json(documents.map(serializeDocument));
}));

router.post('/documents/upload', costlyLimit, receiveFile, route(async (req, res) => {
  const userId = userIdOf(req);
  const { workspaceId } = parse(uploadSchema, req.body);
  await requireWriteAccess(workspaceId, userId);
  if (!req.file) throw new HttpError(400, 'No file was received. Attach a file in the "file" field and try again.');

  const id = await ingest({ buffer: req.file.buffer, originalName: req.file.originalname, workspaceId, userId });
  const document = await prisma.document.findUniqueOrThrow({ where: { id }, include: documentInclude });
  res.status(201).json({ document: serializeDocument(document) });
}));

router.get('/documents/:id', route(async (req, res) => {
  const { id } = parse(idSchema, req.params);
  const document = await prisma.document.findFirst({
    where: { id, workspace: accessibleBy(userIdOf(req)) },
    include: { ...documentInclude, processingStages: true, workspace: { include: workspaceInclude } },
  });
  if (!document) throw notFound('Document');
  res.json({
    document: serializeDocument(document),
    workspace: serializeWorkspace(document.workspace),
    pipeline: serializePipeline(document.processingStages),
  });
}));

router.delete('/documents/:id', route(async (req, res) => {
  const userId = userIdOf(req);
  const { id } = parse(idSchema, req.params);
  const document = await prisma.document.findFirst({
    where: { id, workspace: accessibleBy(userId) },
    select: { name: true, workspaceId: true, chunks: { select: { id: true } } },
  });
  if (!document) throw notFound('Document');
  await requireWriteAccess(document.workspaceId, userId);

  // Vectors go first so a failure leaves the document in place to retry.
  if (pineconeEnabled() && document.chunks.length) {
    await deleteDocumentChunks(document.chunks.map((c) => c.id)).catch((error) => {
      throw new HttpError(502, 'The vector store could not be reached, so nothing was deleted. Try again shortly.', error);
    });
  }
  await prisma.$transaction([
    prisma.document.delete({ where: { id } }),
    prisma.activityLog.create({
      data: {
        action: 'document_deleted', details: `${document.name} was deleted`, entityType: 'document',
        entityId: id, userId, workspaceId: document.workspaceId,
      },
    }),
  ]);
  res.status(204).end();
}));

// ---------------------------------------------------------
// Workspaces
// ---------------------------------------------------------

router.get('/workspaces', route(async (req, res) => {
  const workspaces = await prisma.workspace.findMany({
    where: accessibleBy(userIdOf(req)),
    include: workspaceInclude,
    orderBy: { createdAt: 'asc' },
  });
  res.json(workspaces.map(serializeWorkspace));
}));

router.post('/workspaces', route(async (req, res) => {
  const userId = userIdOf(req);
  const { name, description } = parse(workspaceSchema, req.body);
  const colors = ['#4318FF', '#8997F4', '#EE5D50'];
  const workspace = await prisma.workspace.create({
    data: {
      name,
      description: description || null,
      color: colors[Math.floor(Math.random() * colors.length)],
      ownerId: userId,
      activityLogs: { create: { action: 'workspace_created', details: `Workspace ${name} was created`, entityType: 'workspace', userId } },
    },
    include: workspaceInclude,
  });
  res.status(201).json(serializeWorkspace(workspace));
}));

router.get('/workspaces/:id', route(async (req, res) => {
  const userId = userIdOf(req);
  const { id } = parse(idSchema, req.params);
  const person = { select: { id: true, name: true, email: true } };
  const workspace = await prisma.workspace.findFirst({
    where: { id, ...accessibleBy(userId) },
    include: { ...workspaceInclude, members: { include: { user: person } }, owner: person },
  });
  if (!workspace) throw notFound('Workspace');

  const [documents, queries, activity] = await Promise.all([
    prisma.document.findMany({ where: { workspaceId: id }, include: documentInclude, orderBy: { createdAt: 'desc' } }),
    // Own queries only: another member's answer may cite workspaces this user cannot see.
    prisma.query.findMany({ where: { workspaceId: id, userId }, include: queryInclude(userId), orderBy: { createdAt: 'desc' }, take: 50 }),
    prisma.activityLog.findMany({ where: { workspaceId: id }, include: activityInclude, orderBy: { createdAt: 'desc' }, take: 10 }),
  ]);

  res.json({
    workspace: serializeWorkspace(workspace),
    documents: documents.map(serializeDocument),
    members: [
      { ...workspace.owner, role: 'owner' },
      ...workspace.members.filter((m) => m.userId !== workspace.ownerId).map((m) => ({ ...m.user, role: m.role })),
    ],
    queries: queries.map(serializeQuery),
    activityLog: activity.map(serializeActivity),
  });
}));

// ---------------------------------------------------------
// Search and QA
// ---------------------------------------------------------

router.get('/search', costlyLimit, route(async (req, res) => {
  const userId = userIdOf(req);
  const { q } = parse(searchSchema, req.query);
  const hits = (await hasSearchableDocuments(userId)) ? await retrieve(userId, q, 5) : [];
  res.json({
    query: q,
    results: hits.map((h) => ({
      id: h.id,
      documentId: h.documentId,
      documentName: h.documentName,
      chunkContent: h.content,
      relevanceScore: h.score,
    })),
  });
}));

const unanswered = (question: string, answer: string) => ({
  result: { id: randomUUID(), question, answer, sourcesUsed: 0, chunksRetrieved: 0, citations: [], createdAt: new Date() },
});

router.post('/qa', costlyLimit, route(async (req, res) => {
  const userId = userIdOf(req);
  const { question } = parse(qaSchema, req.body);
  if (!(await hasSearchableDocuments(userId))) {
    return res.json(unanswered(question, 'There are no indexed documents to search yet. Upload a document, then ask again.'));
  }
  if (!setting('GROQ_API_KEY')) {
    throw new HttpError(503, 'Answer generation is not configured. Set GROQ_API_KEY in backend/.env and restart the server.');
  }

  const startedAt = Date.now();
  const hits = await retrieve(userId, question, 3);
  if (!hits.length) return res.json(unanswered(question, 'No matching passages were found in your documents.'));
  const retrievalTime = Date.now() - startedAt;

  const context = hits.map((h) => h.content).join('\n\n---\n\n');
  const answer = await generateAnswer(question, context).catch((error) => {
    throw new HttpError(502, 'The answer service failed to respond. Try again in a moment.', error);
  });

  const saved = await prisma.query.create({
    data: {
      question,
      answer,
      retrievalTime,
      sourcesUsed: new Set(hits.map((h) => h.documentId)).size,
      chunksRetrieved: hits.length,
      workspaceId: hits[0].workspaceId,
      userId,
      citations: {
        create: hits.map((h) => ({
          documentId: h.documentId,
          chunkId: h.id,
          relevanceScore: h.score,
          highlightedText: h.content.length > 200 ? `${h.content.slice(0, 200)}...` : h.content,
        })),
      },
    },
    include: queryInclude(userId),
  });
  res.json({ result: serializeQuery(saved) });
}));

router.get('/qa/history', route(async (req, res) => {
  const userId = userIdOf(req);
  const queries = await prisma.query.findMany({
    where: { userId, workspace: accessibleBy(userId) },
    include: queryInclude(userId),
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json(queries.map(serializeQuery));
}));

export default router;
