// Preloaded into the backend only when the real embedding model cannot be downloaded.
const path = require('node:path');
const target = path.resolve(process.cwd(), 'dist/services/huggingface.js');

require.cache[target] = {
  id: target,
  filename: target,
  loaded: true,
  exports: {
    generateEmbeddings: async (texts) =>
      texts.map((text) => {
        const vector = new Array(384).fill(0);
        for (const word of text.toLowerCase().match(/\p{L}+/gu) ?? []) {
          vector[[...word].reduce((hash, c) => (hash * 31 + c.charCodeAt(0)) % 384, 0)] += 1;
        }
        const length = Math.hypot(...vector) || 1;
        return vector.map((value) => value / length);
      }),
  },
};
