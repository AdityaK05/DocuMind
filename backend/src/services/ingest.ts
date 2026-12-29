import { prisma } from '../db';
import { HttpError } from '../http';
import { generateEmbeddings } from './huggingface';
import { deleteDocumentChunks, pineconeEnabled, upsertDocumentChunks } from './pinecone';

const pdfParse: (data: Uint8Array) => Promise<{ text: string; numpages: number }> = require('pdf-parse');

export const STAGE_LABELS = {
  file_validation: 'File validation',
  text_extraction: 'Text extraction',
  chunk_generation: 'Chunk generation',
  embedding_creation: 'Embedding creation',
  vector_storage: 'Vector storage',
} as const;

type Stage = keyof typeof STAGE_LABELS;

const EMBEDDING_BATCH = 16;

// Chunking helper
function chunkText(text: string, chunkSize: number = 500, overlap: number = 50): string[] {
  const chunks = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + chunkSize));
    i += chunkSize - overlap;
  }
  return chunks;
}

export function safeName(original: string): string {
  const base = original.split(/[\\/]/).pop()!.replace(/[\p{Cc}\p{Cf}<>:"|?*]/gu, '').trim();
  const dot = base.lastIndexOf('.');
  const ext = dot >= 0 ? base.slice(dot, dot + 10) : '';
  const stem = (dot >= 0 ? base.slice(0, dot) : base).slice(0, 180).trim();
  return `${stem || 'document'}${ext}`;
}

function detectType(name: string, buffer: Buffer): 'pdf' | 'txt' | 'md' {
  const ext = name.slice(name.lastIndexOf('.') + 1).toLowerCase();
  if (ext === 'pdf') {
    if (buffer.subarray(0, 5).toString('latin1') === '%PDF-') return ext;
    throw new HttpError(400, 'This file is not a valid PDF. Export it as a PDF again and re-upload.');
  }
  if (ext === 'txt' || ext === 'md') {
    const invalid = new HttpError(400, 'This file is not plain UTF-8 text. Save it with UTF-8 encoding and re-upload.');
    if (buffer.includes(0)) throw invalid;
    try {
      new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    } catch {
      throw invalid;
    }
    return ext;
  }
  throw new HttpError(400, 'Unsupported file type. Upload a .pdf, .txt or .md file.');
}

async function extractText(type: string, buffer: Buffer): Promise<{ text: string; pages: number }> {
  let result = { text: '', pages: 0 };
  if (type === 'pdf') {
    try {
      // pdf.js needs its own copy rather than a view into a pooled Buffer.
      const pdf = await pdfParse(new Uint8Array(buffer));
      result = { text: pdf.text, pages: pdf.numpages };
    } catch (error) {
      throw new HttpError(422, 'The PDF could not be read. It may be damaged or password-protected. Export it again and re-upload.', error);
    }
  } else {
    result.text = new TextDecoder().decode(buffer);
  }
  if (!result.text.trim()) {
    throw new HttpError(422, 'No text could be extracted. If this is a scanned PDF, run OCR on it and upload the result.');
  }
  return result;
}

async function runStage<T>(documentId: string, stage: Stage, work: () => Promise<T>): Promise<T> {
  const where = { documentId_stage: { documentId, stage } };
  const startedAt = new Date();
  const finished = () => ({ completedAt: new Date(), duration: Date.now() - startedAt.getTime() });
  await prisma.processingStage.update({ where, data: { status: 'running', startedAt } });
  try {
    const result = await work();
    await prisma.processingStage.update({ where, data: { status: 'completed', progress: 100, ...finished() } });
    return result;
  } catch (error) {
    await prisma.processingStage.update({
      where,
      data: { status: 'failed', logs: JSON.stringify(['This stage failed. See the server logs.']), ...finished() },
    });
    throw error;
  }
}

export async function ingest(input: { buffer: Buffer; originalName: string; workspaceId: string; userId: string }): Promise<string> {
  const { buffer, workspaceId, userId } = input;
  const startedAt = new Date();
  const name = safeName(input.originalName);
  const type = detectType(name, buffer);
  const validation = { status: 'completed', progress: 100, startedAt, completedAt: new Date(), duration: Date.now() - startedAt.getTime() };

  const { id } = await prisma.document.create({
    data: {
      name,
      type,
      size: buffer.length,
      status: 'processing',
      workspaceId,
      uploadedById: userId,
      processingStages: {
        create: (Object.keys(STAGE_LABELS) as Stage[]).map((stage) => ({
          stage,
          ...(stage === 'file_validation' && validation),
        })),
      },
    },
  });
  const log = (action: string, details: string) =>
    prisma.activityLog.create({ data: { action, details, entityType: 'document', entityId: id, userId, workspaceId } });

  let vectorIds: string[] = [];
  try {
    await log('document_uploaded', `${name} was uploaded`);
    const { text, pages } = await runStage(id, 'text_extraction', () => extractText(type, buffer));
    const chunks = await runStage(id, 'chunk_generation', async () =>
      chunkText(text, 1000, 100).map((content, index) => ({ id: `${id}_chunk_${index}`, content, chunkIndex: index })),
    );
    const embeddings = await runStage(id, 'embedding_creation', async () => {
      const all: number[][] = [];
      for (let i = 0; i < chunks.length; i += EMBEDDING_BATCH) {
        all.push(...(await generateEmbeddings(chunks.slice(i, i + EMBEDDING_BATCH).map((c) => c.content))));
      }
      return all;
    });
    await runStage(id, 'vector_storage', async () => {
      if (pineconeEnabled()) {
        vectorIds = chunks.map((c) => c.id);
        await upsertDocumentChunks(id, chunks.map((c, i) => ({ id: c.id, text: c.content, embedding: embeddings[i] })));
      }
      await prisma.documentChunk.createMany({
        data: chunks.map((c, i) => ({ ...c, documentId: id, embedding: JSON.stringify(embeddings[i]) })),
      });
    });
    await prisma.document.update({ where: { id }, data: { status: 'indexed', pages } });
    await log('document_indexed', `${name} was indexed`);
    return id;
  } catch (error) {
    // Cleanup must not replace the original error.
    if (vectorIds.length) await deleteDocumentChunks(vectorIds).catch((e) => console.error('[Ingest] vector cleanup failed', e));
    await prisma.document
      .update({ where: { id }, data: { status: 'failed' } })
      .then(() => log('document_failed', `${name} could not be indexed`))
      .catch((e) => console.error('[Ingest] could not record failure', e));
    if (error instanceof HttpError) throw error;
    throw new HttpError(500, 'The document was saved but indexing failed. Delete it and upload it again.', error);
  }
}
