import 'dotenv/config';
import { generateEmbeddings } from '../src/services/huggingface';

async function main() {
  const [vector] = await generateEmbeddings(['probe']);
  if (vector.length !== 384) throw new Error(`Expected a 384-dimension embedding, got ${vector.length}.`);
  console.log('The embedding model is ready.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
