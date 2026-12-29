import { pipeline } from '@xenova/transformers';
import { HttpError } from '../http';

let extractor: any = null;

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  // Use a completely free, local embedding model that doesn't require API keys
  if (!extractor) {
    extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2').catch((error) => {
      throw new HttpError(502, 'The embedding model could not be loaded. Check that the server can reach huggingface.co, then try again.', error);
    });
  }
  
  const results = await extractor(texts, { pooling: 'mean', normalize: true });
  return results.tolist();
}
