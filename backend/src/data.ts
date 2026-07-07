import { randomUUID, createHash } from 'crypto';

export type UserRole = 'admin' | 'user' | 'viewer';
export type DocumentStatus = 'pending' | 'processing' | 'indexed' | 'failed' | 'archived';
export type SearchMode = 'semantic' | 'keyword' | 'hybrid';

export const users = [
  { id: 'usr_01', email: 'sarah.chen@acme.com', name: 'Sarah Chen', avatar: '', role: 'admin' as UserRole, createdAt: '2024-09-15T10:00:00Z' },
  { id: 'usr_02', email: 'james.wilson@acme.com', name: 'James Wilson', avatar: '', role: 'user' as UserRole, createdAt: '2024-10-01T10:00:00Z' },
  { id: 'usr_03', email: 'priya.sharma@acme.com', name: 'Priya Sharma', avatar: '', role: 'user' as UserRole, createdAt: '2024-10-15T10:00:00Z' },
  { id: 'usr_04', email: 'michael.ross@acme.com', name: 'Michael Ross', avatar: '', role: 'viewer' as UserRole, createdAt: '2024-11-01T10:00:00Z' },
] as const;

export const workspaces = [
  { id: 'ws_01', name: 'LLM Research', description: 'Research papers on large language models and retrieval', color: '#2563EB', ownerId: 'usr_01', documentCount: 5, memberCount: 4, lastActivity: '2025-06-18T09:30:00Z', createdAt: '2024-10-01T10:00:00Z', updatedAt: '2025-06-18T09:30:00Z' },
  { id: 'ws_02', name: 'Legal Compliance', description: 'Contracts, regulatory material, and policy review', color: '#7C3AED', ownerId: 'usr_01', documentCount: 3, memberCount: 6, lastActivity: '2025-06-17T16:45:00Z', createdAt: '2024-09-20T10:00:00Z', updatedAt: '2025-06-17T16:45:00Z' },
  { id: 'ws_03', name: 'Product Specs', description: 'Product requirements and architecture notes', color: '#10B981', ownerId: 'usr_02', documentCount: 2, memberCount: 3, lastActivity: '2025-06-16T14:20:00Z', createdAt: '2025-01-10T10:00:00Z', updatedAt: '2025-06-16T14:20:00Z' },
  { id: 'ws_04', name: 'Financial Analysis', description: 'Quarterly reports, earnings calls, and market analysis', color: '#F59E0B', ownerId: 'usr_03', documentCount: 2, memberCount: 5, lastActivity: '2025-06-15T11:00:00Z', createdAt: '2025-02-01T10:00:00Z', updatedAt: '2025-06-15T11:00:00Z' },
] as const;

export const documents = [
  { id: 'doc_01', name: 'Attention Is All You Need.pdf', type: 'pdf', size: 2450000, pages: 15, status: 'indexed' as DocumentStatus, confidenceScore: 0.97, tags: ['transformer', 'attention', 'NLP'], workspaceId: 'ws_01', uploadedById: 'usr_01', createdAt: '2025-03-15T10:30:00Z', updatedAt: '2025-03-15T10:45:00Z' },
  { id: 'doc_02', name: 'BERT_Pretraining_Deep_Bidirectional.pdf', type: 'pdf', size: 3100000, pages: 16, status: 'indexed' as DocumentStatus, confidenceScore: 0.94, tags: ['BERT', 'pretraining', 'NLP'], workspaceId: 'ws_01', uploadedById: 'usr_01', createdAt: '2025-03-16T08:00:00Z', updatedAt: '2025-03-16T08:20:00Z' },
  { id: 'doc_03', name: 'GPT-4 Technical Report.pdf', type: 'pdf', size: 5800000, pages: 98, status: 'indexed' as DocumentStatus, confidenceScore: 0.91, tags: ['GPT-4', 'multimodal', 'scaling'], workspaceId: 'ws_01', uploadedById: 'usr_03', createdAt: '2025-04-01T14:00:00Z', updatedAt: '2025-04-01T14:30:00Z' },
  { id: 'doc_04', name: 'Constitutional AI Anthropic.pdf', type: 'pdf', size: 1900000, pages: 22, status: 'indexed' as DocumentStatus, confidenceScore: 0.93, tags: ['RLHF', 'alignment', 'safety'], workspaceId: 'ws_01', uploadedById: 'usr_01', createdAt: '2025-04-10T09:15:00Z', updatedAt: '2025-04-10T09:35:00Z' },
  { id: 'doc_05', name: 'GDPR_Compliance_Guidelines_2025.pdf', type: 'pdf', size: 4200000, pages: 67, status: 'indexed' as DocumentStatus, confidenceScore: 0.89, tags: ['GDPR', 'compliance', 'privacy'], workspaceId: 'ws_02', uploadedById: 'usr_02', createdAt: '2025-02-20T11:00:00Z', updatedAt: '2025-02-20T11:40:00Z' },
  { id: 'doc_06', name: 'Service_Agreement_CloudVendor_v3.docx', type: 'docx', size: 890000, pages: 24, status: 'indexed' as DocumentStatus, confidenceScore: 0.86, tags: ['contract', 'SaaS', 'vendor'], workspaceId: 'ws_02', uploadedById: 'usr_02', createdAt: '2025-05-01T15:30:00Z', updatedAt: '2025-05-01T15:50:00Z' },
  { id: 'doc_07', name: 'Data_Processing_Agreement.pdf', type: 'pdf', size: 1500000, pages: 18, status: 'processing' as DocumentStatus, confidenceScore: null, tags: ['DPA', 'data processing', 'legal'], workspaceId: 'ws_02', uploadedById: 'usr_04', createdAt: '2025-06-18T08:00:00Z', updatedAt: '2025-06-18T08:05:00Z' },
  { id: 'doc_08', name: 'architecture_decisions.md', type: 'md', size: 45000, pages: 1, status: 'indexed' as DocumentStatus, confidenceScore: 0.95, tags: ['architecture', 'ADR', 'technical'], workspaceId: 'ws_03', uploadedById: 'usr_01', createdAt: '2025-05-20T09:00:00Z', updatedAt: '2025-05-20T09:10:00Z' },
] as const;

export const pipelineStages = {
  doc_07: [
    { id: 'stage_1', stage: 'file_validation', label: 'File validation', status: 'completed', progress: 100, duration: 600, logs: ['Accepted PDF', 'Checksum verified'], startedAt: '2025-06-18T08:00:00Z', completedAt: '2025-06-18T08:00:01Z' },
    { id: 'stage_2', stage: 'text_extraction', label: 'Text extraction', status: 'completed', progress: 100, duration: 1800, logs: ['OCR fallback not needed', '94% text coverage'], startedAt: '2025-06-18T08:00:01Z', completedAt: '2025-06-18T08:00:03Z' },
    { id: 'stage_3', stage: 'chunk_generation', label: 'Chunk generation', status: 'running', progress: 72, duration: 2100, logs: ['Generated 18 chunks', 'Normalizing structure'], startedAt: '2025-06-18T08:00:03Z', completedAt: null },
    { id: 'stage_4', stage: 'embedding_creation', label: 'Embedding creation', status: 'pending', progress: 0, duration: null, logs: [], startedAt: null, completedAt: null },
  ],
} as const;

export const dashboardMetrics = {
  totalDocuments: documents.length,
  processedDocuments: documents.filter((doc) => doc.status === 'indexed').length,
  pendingProcessing: documents.filter((doc) => doc.status === 'processing' || doc.status === 'pending').length,
  vectorChunks: 12840,
  queriesThisMonth: 642,
  avgRetrievalAccuracy: 0.942,
};

export const activityLog = [
  { id: 'act_01', action: 'document_indexed', details: 'Attention Is All You Need.pdf was indexed into LLM Research', entityType: 'document', entityId: 'doc_01', userId: 'usr_01', userName: 'Sarah Chen', workspaceId: 'ws_01', createdAt: '2025-06-18T09:30:00Z' },
  { id: 'act_02', action: 'document_uploaded', details: 'Data_Processing_Agreement.pdf was uploaded to Legal Compliance', entityType: 'document', entityId: 'doc_07', userId: 'usr_04', userName: 'Michael Ross', workspaceId: 'ws_02', createdAt: '2025-06-18T08:00:00Z' },
  { id: 'act_03', action: 'query_executed', details: 'Query answered with 4 cited sources', entityType: 'query', entityId: 'qry_01', userId: 'usr_03', userName: 'Priya Sharma', workspaceId: 'ws_01', createdAt: '2025-06-17T15:20:00Z' },
  { id: 'act_04', action: 'report_generated', details: 'Compliance summary report completed', entityType: 'report', entityId: 'rep_01', userId: 'usr_01', userName: 'Sarah Chen', workspaceId: 'ws_02', createdAt: '2025-06-17T11:00:00Z' },
] as const;

export const searchResults = [
  { id: 'sr_01', documentId: 'doc_01', documentName: 'Attention Is All You Need.pdf', documentType: 'pdf', chunkContent: 'Transformer self-attention enables direct modeling of dependencies across tokens.', highlightedText: 'Transformer <mark>self-attention</mark> enables direct modeling of dependencies across tokens.', relevanceScore: 0.97, pageNumber: 3, reason: 'High semantic overlap with transformer architecture terminology', metadata: { section: 'architecture' } },
  { id: 'sr_02', documentId: 'doc_05', documentName: 'GDPR_Compliance_Guidelines_2025.pdf', documentType: 'pdf', chunkContent: 'Controllers must have a lawful basis and maintain clear records of processing activities.', highlightedText: 'Controllers must have a lawful basis and maintain clear records of <mark>processing</mark> activities.', relevanceScore: 0.91, pageNumber: 8, reason: 'Matches compliance language and data processing requirements', metadata: { section: 'policy' } },
  { id: 'sr_03', documentId: 'doc_06', documentName: 'Service_Agreement_CloudVendor_v3.docx', documentType: 'docx', chunkContent: 'The vendor shall maintain service availability, incident response, and data protection controls.', highlightedText: 'The vendor shall maintain service availability, incident response, and <mark>data protection</mark> controls.', relevanceScore: 0.88, pageNumber: 12, reason: 'Useful for contract clauses around privacy and security', metadata: { section: 'terms' } },
] as const;

export const qaQueries = [
  { id: 'qa_01', question: 'What drives the strongest retrieval performance in our RAG pipeline?', answer: 'The strongest results come from short, well-scoped chunks, clean metadata, and hybrid retrieval that blends semantic similarity with keyword matching.', confidence: 0.94, sourcesUsed: 4, chunksRetrieved: 7, retrievalTime: 312, tokenUsage: 892, citations: [{ id: 'cit_01', documentId: 'doc_01', documentName: 'Attention Is All You Need.pdf', chunkId: 'chunk_01', content: 'Transformer self-attention enables direct modeling of dependencies across tokens.', relevanceScore: 0.97, pageNumber: 3, reason: 'Core retrieval concept' }, { id: 'cit_02', documentId: 'doc_08', documentName: 'architecture_decisions.md', chunkId: 'chunk_02', content: 'Chunk size 512 with 50 token overlap balances recall and indexing cost.', relevanceScore: 0.84, pageNumber: 1, reason: 'Implementation note' }] , createdAt: '2025-06-17T15:20:00Z' },
  { id: 'qa_02', question: 'How do we keep compliance documents easy to audit?', answer: 'Use explicit sections for lawful basis, retention policy, access control, and data processing obligations. Keep citations attached to every generated answer.', confidence: 0.89, sourcesUsed: 3, chunksRetrieved: 6, retrievalTime: 401, tokenUsage: 761, citations: [{ id: 'cit_03', documentId: 'doc_05', documentName: 'GDPR_Compliance_Guidelines_2025.pdf', chunkId: 'chunk_03', content: 'Controllers must have a lawful basis and maintain clear records of processing activities.', relevanceScore: 0.91, pageNumber: 8, reason: 'Primary compliance clause' }], createdAt: '2025-06-16T11:10:00Z' },
] as const;

export const knowledgeNodes = [
  { id: 'node_01', label: 'Transformer', type: 'technology', metadata: { documents: 3, mentions: 18, domain: 'NLP' } },
  { id: 'node_02', label: 'OpenAI', type: 'organization', metadata: { documents: 2, mentions: 5 } },
  { id: 'node_03', label: 'Privacy', type: 'concept', metadata: { documents: 2, mentions: 9 } },
  { id: 'node_04', label: 'Sarah Chen', type: 'person', metadata: { documents: 4, mentions: 12 } },
  { id: 'node_05', label: 'Europe', type: 'location', metadata: { documents: 1, mentions: 4 } },
] as const;

export const knowledgeEdges = [
  { id: 'edge_01', sourceId: 'node_04', targetId: 'node_01', relationship: 'related_to', workspaceId: 'ws_01', weight: 0.8 },
  { id: 'edge_02', sourceId: 'node_03', targetId: 'node_05', relationship: 'mentioned_in', workspaceId: 'ws_02', weight: 0.7 },
  { id: 'edge_03', sourceId: 'node_02', targetId: 'node_01', relationship: 'developed_by', workspaceId: 'ws_01', weight: 0.9 },
] as const;

export const comparisonResult = {
  documentA: documents[4],
  documentB: documents[5],
  similarityScore: 0.73,
  sharedTopics: ['Data processing obligations', 'Security controls', 'Service review'],
  uniqueToA: ['EU privacy law specifics', 'Breach notification timelines'],
  uniqueToB: ['Vendor uptime commitments', 'Commercial liability caps'],
  contradictions: ['The compliance brief emphasizes stricter retention windows than the vendor agreement.', 'The service agreement allows broader subcontractor usage than the policy doc recommends.'],
  summary: 'The documents align on core security and processing principles, but they diverge on retention, subcontracting, and operational thresholds. Treat the compliance brief as the stricter baseline.',
} as const;

export const reports = [
  { id: 'rep_01', title: 'June Compliance Summary', type: 'compliance_report', content: 'Summary of legal review outcomes and policy deltas.', format: 'markdown', status: 'completed', workspaceId: 'ws_02', generatedBy: 'usr_01', createdAt: '2025-06-17T11:00:00Z' },
  { id: 'rep_02', title: 'Transformer Research Digest', type: 'research_report', content: 'Highlights from the latest research corpus.', format: 'pdf', status: 'generating', workspaceId: 'ws_01', generatedBy: 'usr_03', createdAt: '2025-06-16T09:10:00Z' },
] as const;

export const adminMetrics = {
  activeUsers: 42,
  storageUsed: 387_000_000,
  storageLimit: 1_000_000_000,
  apiRequests: 18_240,
  embeddingCost: 128.42,
  queryVolume: 642,
};

export const retrievalMetrics = {
  precisionAtK: 0.92,
  recallAtK: 0.88,
  mrr: 0.81,
  avgLatency: 420,
};

export const observabilityTraces = [
  { id: 'trace_01', queryId: 'qa_01', question: 'What drives the strongest retrieval performance in our RAG pipeline?', retrievedChunks: [{ chunkId: 'chunk_01', content: 'Transformer self-attention enables direct modeling of dependencies across tokens.', similarityScore: 0.97, documentName: 'Attention Is All You Need.pdf' }, { chunkId: 'chunk_02', content: 'Chunk size 512 with 50 token overlap balances recall and indexing cost.', similarityScore: 0.84, documentName: 'architecture_decisions.md' }], embeddingModel: 'text-embedding-3-small', pipeline: 'hybrid-rerank', queryLatency: 312, hallucinationScore: 0.04, hallucinationStatus: 'safe', timestamp: '2025-06-17T15:20:00Z' },
  { id: 'trace_02', queryId: 'qa_02', question: 'How do we keep compliance documents easy to audit?', retrievedChunks: [{ chunkId: 'chunk_03', content: 'Controllers must have a lawful basis and maintain clear records of processing activities.', similarityScore: 0.91, documentName: 'GDPR_Compliance_Guidelines_2025.pdf' }], embeddingModel: 'text-embedding-3-small', pipeline: 'hybrid-rerank', queryLatency: 401, hallucinationScore: 0.12, hallucinationStatus: 'warning', timestamp: '2025-06-16T11:10:00Z' },
] as const;

export const latencyDistribution = [
  { range: '0-100ms', count: 42 },
  { range: '100-250ms', count: 128 },
  { range: '250-500ms', count: 236 },
  { range: '500-1000ms', count: 98 },
  { range: '1s+', count: 19 },
] as const;

export const queryVolumeData = [
  { date: '2025-06-01', queries: 46 },
  { date: '2025-06-08', queries: 63 },
  { date: '2025-06-15', queries: 74 },
  { date: '2025-06-22', queries: 92 },
  { date: '2025-06-29', queries: 88 },
  { date: '2025-07-06', queries: 104 },
] as const;

export const embeddingCostData = [
  { date: '2025-06-01', cost: 18.4 },
  { date: '2025-06-08', cost: 20.3 },
  { date: '2025-06-15', cost: 21.8 },
  { date: '2025-06-22', cost: 22.1 },
  { date: '2025-06-29', cost: 23.0 },
  { date: '2025-07-06', cost: 22.8 },
] as const;

export const loginToken = (email: string) => createHash('sha256').update(email).digest('hex');
export const createId = () => randomUUID();
