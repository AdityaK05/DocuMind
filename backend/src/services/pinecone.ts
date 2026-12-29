import { Pinecone } from '@pinecone-database/pinecone';
import { setting } from '../config';

let client: Pinecone | undefined;

export const pineconeEnabled = () => Boolean(setting('PINECONE_API_KEY'));

function getIndex() {
  client ??= new Pinecone({ apiKey: setting('PINECONE_API_KEY')! });
  return client.Index(setting('PINECONE_INDEX_NAME') ?? 'documind');
}

export async function upsertDocumentChunks(documentId: string, chunks: { id: string; embedding: number[]; text: string }[]) {
  const index = getIndex();

  const vectors = chunks.map(chunk => ({
    id: chunk.id,
    values: chunk.embedding,
    metadata: {
      documentId,
      text: chunk.text,
    }
  }));

  // Upsert in batches of 100 to avoid limits
  for (let i = 0; i < vectors.length; i += 100) {
    const batch = vectors.slice(i, i + 100);
    await index.upsert({ records: batch });
  }
}

export async function searchSimilarChunks(embedding: number[], topK: number, documentIds: string[]) {
  const response = await getIndex().query({
    vector: embedding,
    topK,
    filter: { documentId: { $in: documentIds } },
  });

  return response.matches.map(match => ({ id: match.id, score: match.score || 0 }));
}

export async function deleteDocumentChunks(ids: string[]) {
  const index = getIndex();
  for (let i = 0; i < ids.length; i += 1000) {
    await index.deleteMany({ ids: ids.slice(i, i + 1000) });
  }
}
