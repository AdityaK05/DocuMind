import type {
  DashboardMetrics,
  Document,
  QAQuery,
  SearchMode,
  SearchResult,
  User,
  Workspace,
  KnowledgeNode,
  KnowledgeEdge,
  ComparisonResult,
  Report,
  AdminMetrics,
  RetrievalMetrics,
  ObservabilityTrace,
  PipelineStage,
  ActivityLogEntry,
} from '@/types';

const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/$/, '');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export type BootstrapPayload = {
  users: User[];
  workspaces: Workspace[];
  documents: Document[];
  activityLog: ActivityLogEntry[];
  qaQueries: QAQuery[];
  searchResults: SearchResult[];
  knowledgeNodes: KnowledgeNode[];
  knowledgeEdges: KnowledgeEdge[];
  reports: Report[];
  adminMetrics: AdminMetrics;
  retrievalMetrics: RetrievalMetrics;
  observabilityTraces: ObservabilityTrace[];
  latencyDistribution: { range: string; count: number }[];
  queryVolumeData: { date: string; queries: number }[];
  embeddingCostData: { date: string; cost: number }[];
  comparisonResult: ComparisonResult;
  pipelineStages: Record<string, PipelineStage[]>;
};

export async function getBootstrap() {
  return request<BootstrapPayload>('/api/bootstrap');
}

export async function getDashboard() {
  return request<{ metrics: DashboardMetrics; activityLog: ActivityLogEntry[]; documents: Document[]; pipelineQueue: Document[] }>('/api/dashboard');
}

export async function getDocuments(params?: { workspaceId?: string; status?: string; q?: string }) {
  const query = new URLSearchParams();
  if (params?.workspaceId) query.set('workspaceId', params.workspaceId);
  if (params?.status) query.set('status', params.status);
  if (params?.q) query.set('q', params.q);
  return request<Document[]>(`/api/documents${query.toString() ? `?${query.toString()}` : ''}`);
}

export async function getDocument(id: string) {
  return request<{ document: Document; workspace: Workspace | null; pipeline: PipelineStage[] }>(`/api/documents/${id}`);
}

export async function searchDocuments(query: string, mode: SearchMode) {
  return request<{ query: string; mode: SearchMode; results: SearchResult[] }>(`/api/search?q=${encodeURIComponent(query)}&mode=${mode}`);
}

export async function askQuestion(question: string) {
  return request<{ query: string; result: QAQuery; history: QAQuery[] }>(`/api/qa?q=${encodeURIComponent(question)}`);
}

export async function getWorkspaces() {
  return request<Workspace[]>('/api/workspaces');
}

export async function getWorkspace(id: string) {
  return request<{ workspace: Workspace; documents: Document[]; queries: QAQuery[]; activityLog: ActivityLogEntry[] }>(`/api/workspaces/${id}`);
}

export async function getKnowledgeGraph() {
  return request<{ nodes: KnowledgeNode[]; edges: KnowledgeEdge[] }>('/api/knowledge-graph');
}

export async function getComparison() {
  return request<ComparisonResult>('/api/compare');
}

export async function getReports() {
  return request<Report[]>('/api/reports');
}

export async function getAdminMetrics() {
  return request<{ adminMetrics: AdminMetrics; retrievalMetrics: RetrievalMetrics; queryVolumeData: { date: string; queries: number }[]; embeddingCostData: { date: string; cost: number }[]; latencyDistribution: { range: string; count: number }[] }>('/api/admin/metrics');
}

export async function getObservabilityTraces() {
  return request<{ traces: ObservabilityTrace[]; retrievalMetrics: RetrievalMetrics }>('/api/observability/traces');
}

export async function createWorkspace(name: string, description: string = '') {
  return request<Workspace>('/api/workspaces', {
    method: 'POST',
    body: JSON.stringify({ name, description }),
  });
}

export async function uploadDocument(file: File, workspaceId: string) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('workspaceId', workspaceId);

  const response = await fetch(`${apiBase}/api/documents/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.details || errorData.error || `Upload failed: ${response.status}`);
  }

  return response.json();
}

export async function login(email: string, password: string) {
  return request<{ user: { id: string; email: string; name: string; avatar?: string; role: string; createdAt: string }; token: string; fallbackToken: string; sessionId: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}
