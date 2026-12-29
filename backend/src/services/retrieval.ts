import type { Prisma } from '@prisma/client';
import { accessibleBy, prisma } from '../db';
import { generateEmbeddings } from './huggingface';
import { pineconeEnabled, searchSimilarChunks } from './pinecone';

const searchable = (userId: string): Prisma.DocumentWhereInput => ({
  status: 'indexed',
  workspace: accessibleBy(userId),
});

export async function hasSearchableDocuments(userId: string): Promise<boolean> {
  return (await prisma.document.count({ where: searchable(userId) })) > 0;
}

async function rankLocal(userId: string, vector: number[], topK: number) {
  let best: { id: string; score: number }[] = [];
  let cursor: string | undefined;
  for (;;) {
    const rows = await prisma.documentChunk.findMany({
      where: { document: searchable(userId) },
      select: { id: true, embedding: true },
      orderBy: { id: 'asc' },
      take: 1000,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });
    if (!rows.length) return best;
    // Embeddings are normalized, so the dot product is the cosine similarity.
    const scored = rows.map((row) => ({
      id: row.id,
      score: (JSON.parse(row.embedding) as number[]).reduce((sum, value, i) => sum + value * vector[i], 0),
    }));
    best = best.concat(scored).sort((a, b) => b.score - a.score).slice(0, topK);
    cursor = rows[rows.length - 1].id;
  }
}

async function rankPinecone(userId: string, vector: number[], topK: number) {
  const documents = await prisma.document.findMany({ where: searchable(userId), select: { id: true } });
  if (!documents.length) return [];
  return searchSimilarChunks(vector, topK, documents.map((d) => d.id));
}

export async function retrieve(userId: string, query: string, topK: number) {
  const [vector] = await generateEmbeddings([query]);
  const ranked = await (pineconeEnabled() ? rankPinecone : rankLocal)(userId, vector, topK);

  const rows = await prisma.documentChunk.findMany({
    where: { id: { in: ranked.map((r) => r.id) }, document: searchable(userId) },
    select: { id: true, content: true, documentId: true, document: { select: { name: true, workspaceId: true } } },
  });
  const byId = new Map(rows.map((row) => [row.id, row]));

  return ranked.flatMap(({ id, score }) => {
    const row = byId.get(id);
    if (!row) return [];
    const { documentId, content, document } = row;
    return [{ id, score, documentId, content, documentName: document.name, workspaceId: document.workspaceId }];
  });
}
