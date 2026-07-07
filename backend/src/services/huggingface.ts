import { pipeline } from '@xenova/transformers';

let extractor: any = null;

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  // Use a completely free, local embedding model that doesn't require API keys
  if (!extractor) {
    extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  }
  
  const results = await extractor(texts, { pooling: 'mean', normalize: true });
  return results.tolist();
}
