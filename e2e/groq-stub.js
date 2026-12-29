'use strict';

const { randomBytes } = require('node:crypto');
const { createServer } = require('node:http');

const STUB_ANSWER = 'Stub answer: each chunk holds one thousand characters.';

// A STUB of the Groq chat completions API: it returns a fixed answer and records what it was sent.
async function startGroqStub() {
  const apiKey = `stub-${randomBytes(16).toString('hex')}`;
  const prompts = [];
  const server = createServer((req, res) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      if (req.method !== 'POST' || req.url !== '/openai/v1/chat/completions' || req.headers.authorization !== `Bearer ${apiKey}`) {
        res.writeHead(404).end();
        return;
      }
      prompts.push(JSON.parse(Buffer.concat(chunks).toString()).messages[0].content);
      res.writeHead(200, { 'content-type': 'application/json' }).end(
        JSON.stringify({
          id: 'stub-completion',
          object: 'chat.completion',
          created: 0,
          model: 'stub',
          choices: [{ index: 0, message: { role: 'assistant', content: STUB_ANSWER }, finish_reason: 'stop' }],
        }),
      );
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  return {
    apiKey,
    prompts,
    url: `http://127.0.0.1:${server.address().port}`,
    close: () => {
      server.closeAllConnections();
      server.close();
    },
  };
}

module.exports = { startGroqStub, STUB_ANSWER };
