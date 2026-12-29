import type {
  ActivityLogEntry,
  Document,
  PipelineStage,
  QAQuery,
  User,
  Workspace,
} from '@/types';

const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      ...init,
      headers: typeof init?.body === 'string' ? { 'Content-Type': 'application/json' } : undefined,
      credentials: 'include',
      cache: 'no-store',
    });
  } catch {
    throw new ApiError('Cannot reach the DocuMind server. Check that the backend is running, then try again.', 0);
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(body.error || `Request failed (${response.status}). Try again.`, response.status);
  }

  return (response.status === 204 ? undefined : await response.json()) as T;
}

const post = (body: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(body) });

export type DashboardData = {
  metrics: {
    totalDocuments: number;
    processedDocuments: number;
    pendingProcessing: number;
    vectorChunks: number;
    queriesThisMonth: number;
  };
  documents: Document[];
  activityLog: ActivityLogEntry[];
  queryActivity: { date: string; uploads: number; queries: number }[];
};

export type SearchHit = {
  id: string;
  documentId: string;
  documentName: string;
  chunkContent: string;
  relevanceScore: number;
};

export type WorkspaceDetail = {
  workspace: Workspace;
  documents: Document[];
  members: { id: string; name: string; email: string; role: string }[];
  queries: QAQuery[];
  activityLog: ActivityLogEntry[];
};

export const login = (email: string, password: string) => request<{ user: User }>('/api/auth/login', post({ email, password }));
export const logout = () => request<void>('/api/auth/logout', { method: 'POST' });
export const getMe = () => request<{ user: User }>('/api/auth/me');

export const getDashboard = () => request<DashboardData>('/api/dashboard');

export const getDocuments = () => request<Document[]>('/api/documents');
export const getDocument = (id: string) =>
  request<{ document: Document; workspace: Workspace; pipeline: PipelineStage[] }>(`/api/documents/${encodeURIComponent(id)}`);
export const deleteDocument = (id: string) => request<void>(`/api/documents/${encodeURIComponent(id)}`, { method: 'DELETE' });
export function uploadDocument(file: File, workspaceId: string) {
  const formData = new FormData();
  formData.append('workspaceId', workspaceId);
  formData.append('file', file);
  return request<{ document: Document }>('/api/documents/upload', { method: 'POST', body: formData });
}

export const getWorkspaces = () => request<Workspace[]>('/api/workspaces');
export const getWorkspace = (id: string) => request<WorkspaceDetail>(`/api/workspaces/${encodeURIComponent(id)}`);
export const createWorkspace = (name: string, description = '') => request<Workspace>('/api/workspaces', post({ name, description }));

export const searchDocuments = (query: string) =>
  request<{ query: string; results: SearchHit[] }>(`/api/search?q=${encodeURIComponent(query)}`);
export const askQuestion = (question: string) => request<{ result: QAQuery }>('/api/qa', post({ question }));
export const getQuestionHistory = () => request<QAQuery[]>('/api/qa/history');
