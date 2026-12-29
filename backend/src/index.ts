import 'dotenv/config';
import { randomUUID } from 'crypto';
import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { frontendOrigin } from './config';
import { HttpError } from './http';
import router from './routes';
import { pineconeEnabled } from './services/pinecone';

export const app = express();
const PORT = Number(process.env.PORT || 3001);
const origin = frontendOrigin();

app.use(helmet());
app.use(cors({ origin, credentials: true }));
app.use(morgan('combined', { skip: () => process.env.NODE_ENV === 'test' }));
app.use((req, res, next) => {
  const from = req.get('origin');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && from !== undefined && from !== origin) {
    res.status(403).json({ error: 'Request blocked: it came from an untrusted origin. Use the DocuMind web app.' });
    return;
  }
  next();
});
app.use(express.json({ limit: '100kb' }));
app.use('/api', router);

app.use((_req, res) => {
  res.status(404).json({ error: 'That endpoint does not exist. Check the URL and method.' });
});

const handleError: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);

  // Body parser errors carry the raw body, so they are answered without being logged.
  if (err.type === 'entity.too.large') {
    res.status(413).json({ error: 'The request body is too large. Send less than 100 KB.' });
    return;
  }
  if (!(err instanceof HttpError) && err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ error: 'The request could not be parsed. Send valid JSON and a valid URL.' });
    return;
  }

  const status = err instanceof HttpError ? err.status : 500;
  const error = err instanceof HttpError
    ? err.message
    : 'Something went wrong on the server. Try again; if it keeps happening, check the server logs for this request ID.';
  if (status < 500 || status === 503) {
    res.status(status).json({ error });
    return;
  }
  const requestId = randomUUID();
  console.error(`[Error] ${requestId}`, err);
  res.status(status).json({ error, requestId });
};
app.use(handleError);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[DocuMind API] Server running on http://localhost:${PORT}`);
    console.log(`[DocuMind API] Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`[DocuMind API] Vector store: ${pineconeEnabled() ? 'Pinecone' : 'local SQLite'}`);
  });
}

export default app;
