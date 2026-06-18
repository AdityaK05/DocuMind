import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'healthy',
    service: 'documind-api',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Route mounting will go here as routes are built
// app.use('/api/auth', authRoutes);
// app.use('/api/documents', documentRoutes);
// app.use('/api/workspaces', workspaceRoutes);
// app.use('/api/search', searchRoutes);
// app.use('/api/qa', qaRoutes);
// app.use('/api/knowledge-graph', knowledgeGraphRoutes);
// app.use('/api/reports', reportRoutes);
// app.use('/api/admin', adminRoutes);
// app.use('/api/observability', observabilityRoutes);

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Error]', err.message);
  console.error(err.stack);

  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
  });
});

app.listen(PORT, () => {
  console.log(`[DocuMind API] Server running on http://localhost:${PORT}`);
  console.log(`[DocuMind API] Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
