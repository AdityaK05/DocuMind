// ============================================================
// DocuMind Type Definitions
// ============================================================

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'admin' | 'user' | 'viewer';
  createdAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  color: string;
  ownerId: string;
  documentCount: number;
  memberCount: number;
  lastActivity: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMember {
  id: string;
  userId: string;
  user: User;
  role: 'owner' | 'editor' | 'viewer';
  joinedAt: string;
}

export type DocumentType = 'pdf' | 'docx' | 'txt' | 'pptx' | 'md';
export type DocumentStatus = 'pending' | 'processing' | 'indexed' | 'failed' | 'archived';

export interface Document {
  id: string;
  name: string;
  type: DocumentType;
  size: number;
  pages: number;
  status: DocumentStatus;
  confidenceScore?: number;
  tags: string[];
  workspaceId: string;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  content: string;
  chunkIndex: number;
  pageNumber?: number;
  metadata: Record<string, unknown>;
}

export type PipelineStageType =
  | 'file_validation'
  | 'text_extraction'
  | 'chunk_generation'
  | 'embedding_creation'
  | 'vector_storage'
  | 'metadata_extraction'
  | 'knowledge_graph_update';

export type PipelineStageStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped';

export interface PipelineStage {
  id: string;
  stage: PipelineStageType;
  label: string;
  status: PipelineStageStatus;
  progress: number;
  duration?: number;
  logs: string[];
  startedAt?: string;
  completedAt?: string;
}

export type SearchMode = 'semantic' | 'keyword' | 'hybrid';

export interface SearchResult {
  id: string;
  documentId: string;
  documentName: string;
  documentType: DocumentType;
  chunkContent: string;
  highlightedText: string;
  relevanceScore: number;
  pageNumber?: number;
  reason: string;
  metadata: Record<string, unknown>;
}

export interface SearchQuery {
  query: string;
  mode: SearchMode;
  filters?: {
    documentTypes?: DocumentType[];
    workspaceId?: string;
    dateRange?: { from: string; to: string };
    tags?: string[];
  };
}

export interface QAQuery {
  id: string;
  question: string;
  answer?: string;
  confidence?: number;
  sourcesUsed: number;
  chunksRetrieved: number;
  retrievalTime?: number;
  tokenUsage?: number;
  citations: Citation[];
  createdAt: string;
}

export interface Citation {
  id: string;
  documentId: string;
  documentName: string;
  chunkId?: string;
  content: string;
  relevanceScore: number;
  pageNumber?: number;
  reason?: string;
}

export type KnowledgeNodeType = 'person' | 'organization' | 'concept' | 'technology' | 'location';
export type KnowledgeEdgeType = 'works_with' | 'related_to' | 'developed_by' | 'mentioned_in';

export interface KnowledgeNode {
  id: string;
  label: string;
  type: KnowledgeNodeType;
  metadata: Record<string, unknown>;
  x?: number;
  y?: number;
}

export interface KnowledgeEdge {
  id: string;
  sourceId: string;
  targetId: string;
  relationship: KnowledgeEdgeType;
  weight: number;
}

export interface ComparisonResult {
  documentA: Document;
  documentB: Document;
  similarityScore: number;
  sharedTopics: string[];
  uniqueToA: string[];
  uniqueToB: string[];
  contradictions: string[];
  summary: string;
}

export type ReportType = 'executive_summary' | 'research_report' | 'compliance_report' | 'technical_analysis';
export type ReportFormat = 'pdf' | 'docx' | 'markdown';

export interface Report {
  id: string;
  title: string;
  type: ReportType;
  content?: string;
  format: ReportFormat;
  status: 'generating' | 'completed' | 'failed';
  workspaceId: string;
  generatedBy: string;
  createdAt: string;
}

export interface DashboardMetrics {
  totalDocuments: number;
  processedDocuments: number;
  pendingProcessing: number;
  vectorChunks: number;
  queriesThisMonth: number;
  avgRetrievalAccuracy: number;
}

export interface AdminMetrics {
  activeUsers: number;
  storageUsed: number;
  storageLimit: number;
  apiRequests: number;
  embeddingCost: number;
  queryVolume: number;
}

export interface RetrievalMetrics {
  precisionAtK: number;
  recallAtK: number;
  mrr: number;
  avgLatency: number;
}

export interface ActivityLogEntry {
  id: string;
  action: string;
  details?: string;
  entityType?: string;
  entityId?: string;
  userId?: string;
  userName?: string;
  userAvatar?: string;
  createdAt: string;
}

export interface ObservabilityTrace {
  id: string;
  queryId: string;
  question: string;
  retrievedChunks: {
    chunkId: string;
    content: string;
    similarityScore: number;
    documentName: string;
  }[];
  embeddingModel: string;
  pipeline: string;
  queryLatency: number;
  hallucinationScore: number;
  hallucinationStatus: 'safe' | 'warning' | 'flagged';
  timestamp: string;
}
