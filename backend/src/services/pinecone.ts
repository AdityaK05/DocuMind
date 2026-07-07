import { Pinecone } from '@pinecone-database/pinecone';

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY || '',
});

const indexName = process.env.PINECONE_INDEX_NAME || 'documind';

export async function upsertDocumentChunks(documentId: string, chunks: { id: string; embedding: number[]; text: string; pageNumber?: number }[]) {
  const index = pc.Index(indexName);
  
  const vectors = chunks.map(chunk => ({
    id: chunk.id,
    values: chunk.embedding,
    metadata: {
      documentId,
      text: chunk.text,
      pageNumber: chunk.pageNumber || 1,
    }
  }));

  // Upsert in batches of 100 to avoid limits
  for (let i = 0; i < vectors.length; i += 100) {
    const batch = vectors.slice(i, i + 100);
    await index.upsert({ records: batch });
  }
}

export async function searchSimilarChunks(embedding: number[], topK: number = 5) {
  const index = pc.Index(indexName);
  
  const response = await index.query({
    vector: embedding,
    topK,
    includeMetadata: true,
  });

  return response.matches.map(match => ({
    id: match.id,
    score: match.score || 0,
    text: match.metadata?.text as string || '',
    documentId: match.metadata?.documentId as string || '',
    pageNumber: match.metadata?.pageNumber as number || 1,
  }));
}
