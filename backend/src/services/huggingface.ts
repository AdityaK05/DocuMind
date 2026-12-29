import { resolve } from 'node:path';
import { env, pipeline } from '@huggingface/transformers';
import { setting } from '../config';
import { HttpError } from '../http';

let extractor: any = null;

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  // Use a completely free, local embedding model that doesn't require API keys
  if (!extractor) {
    const cacheDir = setting('MODEL_CACHE_DIR');
    if (cacheDir) env.cacheDir = resolve(cacheDir);
    // q8 is the quantized weights that already-indexed vectors were built with.
    extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8' }).catch((error) => {
      throw new HttpError(502, 'The embedding model could not be loaded. Check that the server can reach huggingface.co, then try again.', error);
    });
  }
  
  const results = await extractor(texts, { pooling: 'mean', normalize: true });
  return results.tolist();
}
