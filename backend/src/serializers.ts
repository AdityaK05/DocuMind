import type { Prisma, ProcessingStage, User } from '@prisma/client';
import { accessibleBy } from './db';
import { STAGE_LABELS } from './services/ingest';

export const serializeUser = ({ id, email, name, role, createdAt }: User) => ({ id, email, name, role, createdAt });

export const documentInclude = { uploadedBy: { select: { name: true } } } satisfies Prisma.DocumentInclude;

export const serializeDocument = (d: Prisma.DocumentGetPayload<{ include: typeof documentInclude }>) => ({
  id: d.id,
  name: d.name,
  type: d.type,
  size: d.size,
  pages: d.pages,
  status: d.status,
  tags: JSON.parse(d.tags) as string[],
  workspaceId: d.workspaceId,
  uploadedBy: d.uploadedBy.name,
  createdAt: d.createdAt,
  updatedAt: d.updatedAt,
});

export function serializePipeline(stages: ProcessingStage[]) {
  return Object.entries(STAGE_LABELS).flatMap(([name, label]) => {
    const s = stages.find((row) => row.stage === name);
    if (!s) return [];
    return [{
      id: s.id,
      stage: s.stage,
      label,
      status: s.status,
      progress: s.progress,
      duration: s.duration ?? undefined,
      logs: JSON.parse(s.logs) as string[],
      startedAt: s.startedAt ?? undefined,
      completedAt: s.completedAt ?? undefined,
    }];
  });
}

export const workspaceInclude = {
  _count: { select: { documents: true } },
  members: { select: { userId: true } },
  activityLogs: { select: { createdAt: true }, orderBy: { createdAt: 'desc' }, take: 1 },
} satisfies Prisma.WorkspaceInclude;

export function serializeWorkspace(w: Prisma.WorkspaceGetPayload<{ include: typeof workspaceInclude }>) {
  const latest = w.activityLogs[0]?.createdAt;
  return {
    id: w.id,
    name: w.name,
    description: w.description ?? undefined,
    color: w.color,
    ownerId: w.ownerId,
    documentCount: w._count.documents,
    memberCount: 1 + w.members.filter((m) => m.userId !== w.ownerId).length,
    lastActivity: latest && latest > w.updatedAt ? latest : w.updatedAt,
    createdAt: w.createdAt,
    updatedAt: w.updatedAt,
  };
}

export const activityInclude = { user: { select: { name: true } } } satisfies Prisma.ActivityLogInclude;

export const serializeActivity = (a: Prisma.ActivityLogGetPayload<{ include: typeof activityInclude }>) => ({
  id: a.id,
  action: a.action,
  details: a.details ?? undefined,
  entityType: a.entityType ?? undefined,
  entityId: a.entityId ?? undefined,
  userId: a.userId ?? undefined,
  userName: a.user?.name,
  createdAt: a.createdAt,
});

export const queryInclude = (userId: string) => ({
  citations: {
    where: { document: { workspace: accessibleBy(userId) } },
    include: { document: { select: { name: true } } },
    orderBy: { relevanceScore: 'desc' as const },
  },
});

export const serializeQuery = (q: Prisma.QueryGetPayload<{ include: ReturnType<typeof queryInclude> }>) => ({
  id: q.id,
  question: q.question,
  answer: q.answer ?? undefined,
  sourcesUsed: q.sourcesUsed,
  chunksRetrieved: q.chunksRetrieved,
  retrievalTime: q.retrievalTime ?? undefined,
  citations: q.citations.map((c) => ({
    id: c.id,
    documentId: c.documentId,
    documentName: c.document.name,
    chunkId: c.chunkId ?? undefined,
    content: c.highlightedText ?? '',
    relevanceScore: c.relevanceScore,
  })),
  createdAt: q.createdAt,
});
