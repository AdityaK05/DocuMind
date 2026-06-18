import {
  type Document,
  type Workspace,
  type DashboardMetrics,
  type ActivityLogEntry,
  type PipelineStage,
  type SearchResult,
  type QAQuery,
  type Citation,
  type KnowledgeNode,
  type KnowledgeEdge,
  type ComparisonResult,
  type Report,
  type AdminMetrics,
  type RetrievalMetrics,
  type ObservabilityTrace,
  type User,
} from '@/types';

// ============================================================
// Users
// ============================================================
export const mockCurrentUser: User = {
  id: 'usr_01',
  email: 'sarah.chen@acme.com',
  name: 'Sarah Chen',
  avatar: undefined,
  role: 'admin',
  createdAt: '2024-09-15T10:00:00Z',
};

export const mockUsers: User[] = [
  mockCurrentUser,
  { id: 'usr_02', email: 'james.wilson@acme.com', name: 'James Wilson', role: 'user', createdAt: '2024-10-01T10:00:00Z' },
  { id: 'usr_03', email: 'priya.sharma@acme.com', name: 'Priya Sharma', role: 'user', createdAt: '2024-10-15T10:00:00Z' },
  { id: 'usr_04', email: 'michael.ross@acme.com', name: 'Michael Ross', role: 'viewer', createdAt: '2024-11-01T10:00:00Z' },
  { id: 'usr_05', email: 'emily.zhang@acme.com', name: 'Emily Zhang', role: 'user', createdAt: '2024-11-20T10:00:00Z' },
];

// ============================================================
// Workspaces
// ============================================================
export const mockWorkspaces: Workspace[] = [
  {
    id: 'ws_01',
    name: 'LLM Research',
    description: 'Research papers on large language models, transformers, and NLP',
    color: '#3B82F6',
    ownerId: 'usr_01',
    documentCount: 47,
    memberCount: 4,
    lastActivity: '2025-06-18T09:30:00Z',
    createdAt: '2024-10-01T10:00:00Z',
    updatedAt: '2025-06-18T09:30:00Z',
  },
  {
    id: 'ws_02',
    name: 'Legal Compliance',
    description: 'Regulatory documents, contracts, and compliance reports',
    color: '#8B5CF6',
    ownerId: 'usr_01',
    documentCount: 132,
    memberCount: 6,
    lastActivity: '2025-06-17T16:45:00Z',
    createdAt: '2024-09-20T10:00:00Z',
    updatedAt: '2025-06-17T16:45:00Z',
  },
  {
    id: 'ws_03',
    name: 'Product Specs',
    description: 'Product requirements, technical specifications, and architecture docs',
    color: '#10B981',
    ownerId: 'usr_02',
    documentCount: 28,
    memberCount: 3,
    lastActivity: '2025-06-16T14:20:00Z',
    createdAt: '2025-01-10T10:00:00Z',
    updatedAt: '2025-06-16T14:20:00Z',
  },
  {
    id: 'ws_04',
    name: 'Financial Analysis',
    description: 'Quarterly reports, earnings calls, and market analysis',
    color: '#F59E0B',
    ownerId: 'usr_03',
    documentCount: 64,
    memberCount: 5,
    lastActivity: '2025-06-15T11:00:00Z',
    createdAt: '2025-02-01T10:00:00Z',
    updatedAt: '2025-06-15T11:00:00Z',
  },
];

// ============================================================
// Documents
// ============================================================
export const mockDocuments: Document[] = [
  {
    id: 'doc_01',
    name: 'Attention Is All You Need.pdf',
    type: 'pdf',
    size: 2_450_000,
    pages: 15,
    status: 'indexed',
    confidenceScore: 0.97,
    tags: ['transformer', 'attention', 'NLP', 'seminal'],
    workspaceId: 'ws_01',
    uploadedBy: 'usr_01',
    createdAt: '2025-03-15T10:30:00Z',
    updatedAt: '2025-03-15T10:45:00Z',
  },
  {
    id: 'doc_02',
    name: 'BERT_Pretraining_Deep_Bidirectional.pdf',
    type: 'pdf',
    size: 3_100_000,
    pages: 16,
    status: 'indexed',
    confidenceScore: 0.94,
    tags: ['BERT', 'pretraining', 'NLP'],
    workspaceId: 'ws_01',
    uploadedBy: 'usr_01',
    createdAt: '2025-03-16T08:00:00Z',
    updatedAt: '2025-03-16T08:20:00Z',
  },
  {
    id: 'doc_03',
    name: 'GPT-4 Technical Report.pdf',
    type: 'pdf',
    size: 5_800_000,
    pages: 98,
    status: 'indexed',
    confidenceScore: 0.91,
    tags: ['GPT-4', 'multimodal', 'scaling'],
    workspaceId: 'ws_01',
    uploadedBy: 'usr_03',
    createdAt: '2025-04-01T14:00:00Z',
    updatedAt: '2025-04-01T14:30:00Z',
  },
  {
    id: 'doc_04',
    name: 'Constitutional AI Anthropic.pdf',
    type: 'pdf',
    size: 1_900_000,
    pages: 22,
    status: 'indexed',
    confidenceScore: 0.93,
    tags: ['RLHF', 'alignment', 'safety'],
    workspaceId: 'ws_01',
    uploadedBy: 'usr_01',
    createdAt: '2025-04-10T09:15:00Z',
    updatedAt: '2025-04-10T09:35:00Z',
  },
  {
    id: 'doc_05',
    name: 'GDPR_Compliance_Guidelines_2025.pdf',
    type: 'pdf',
    size: 4_200_000,
    pages: 67,
    status: 'indexed',
    confidenceScore: 0.89,
    tags: ['GDPR', 'compliance', 'privacy', 'EU'],
    workspaceId: 'ws_02',
    uploadedBy: 'usr_02',
    createdAt: '2025-02-20T11:00:00Z',
    updatedAt: '2025-02-20T11:40:00Z',
  },
  {
    id: 'doc_06',
    name: 'Service_Agreement_CloudVendor_v3.docx',
    type: 'docx',
    size: 890_000,
    pages: 24,
    status: 'indexed',
    confidenceScore: 0.86,
    tags: ['contract', 'SaaS', 'vendor'],
    workspaceId: 'ws_02',
    uploadedBy: 'usr_02',
    createdAt: '2025-05-01T15:30:00Z',
    updatedAt: '2025-05-01T15:50:00Z',
  },
  {
    id: 'doc_07',
    name: 'Data_Processing_Agreement.pdf',
    type: 'pdf',
    size: 1_500_000,
    pages: 18,
    status: 'processing',
    confidenceScore: undefined,
    tags: ['DPA', 'data processing', 'legal'],
    workspaceId: 'ws_02',
    uploadedBy: 'usr_04',
    createdAt: '2025-06-18T08:00:00Z',
    updatedAt: '2025-06-18T08:05:00Z',
  },
  {
    id: 'doc_08',
    name: 'Q1_2025_Earnings_Report.pptx',
    type: 'pptx',
    size: 12_300_000,
    pages: 45,
    status: 'indexed',
    confidenceScore: 0.82,
    tags: ['earnings', 'Q1', 'financial'],
    workspaceId: 'ws_04',
    uploadedBy: 'usr_03',
    createdAt: '2025-04-15T10:00:00Z',
    updatedAt: '2025-04-15T10:25:00Z',
  },
  {
    id: 'doc_09',
    name: 'architecture_decisions.md',
    type: 'md',
    size: 45_000,
    pages: 1,
    status: 'indexed',
    confidenceScore: 0.95,
    tags: ['architecture', 'ADR', 'technical'],
    workspaceId: 'ws_03',
    uploadedBy: 'usr_01',
    createdAt: '2025-05-20T09:00:00Z',
    updatedAt: '2025-05-20T09:10:00Z',
  },
  {
    id: 'doc_10',
    name: 'RAG_Survey_2024.pdf',
    type: 'pdf',
    size: 3_600_000,
    pages: 34,
    status: 'indexed',
    confidenceScore: 0.96,
    tags: ['RAG', 'survey', 'retrieval'],
    workspaceId: 'ws_01',
    uploadedBy: 'usr_05',
    createdAt: '2025-05-25T13:00:00Z',
    updatedAt: '2025-05-25T13:20:00Z',
  },
  {
    id: 'doc_11',
    name: 'NDA_Template_2025.docx',
    type: 'docx',
    size: 320_000,
    pages: 8,
    status: 'indexed',
    confidenceScore: 0.88,
    tags: ['NDA', 'template', 'legal'],
    workspaceId: 'ws_02',
    uploadedBy: 'usr_02',
    createdAt: '2025-06-01T14:00:00Z',
    updatedAt: '2025-06-01T14:15:00Z',
  },
  {
    id: 'doc_12',
    name: 'Risk_Assessment_Framework.txt',
    type: 'txt',
    size: 78_000,
    pages: 1,
    status: 'failed',
    confidenceScore: undefined,
    tags: ['risk', 'framework'],
    workspaceId: 'ws_02',
    uploadedBy: 'usr_04',
    createdAt: '2025-06-10T10:30:00Z',
    updatedAt: '2025-06-10T10:32:00Z',
  },
  {
    id: 'doc_13',
    name: 'LLaMA_Open_Foundation_Models.pdf',
    type: 'pdf',
    size: 4_100_000,
    pages: 27,
    status: 'pending',
    confidenceScore: undefined,
    tags: ['LLaMA', 'open-source', 'Meta'],
    workspaceId: 'ws_01',
    uploadedBy: 'usr_01',
    createdAt: '2025-06-18T10:00:00Z',
    updatedAt: '2025-06-18T10:00:00Z',
  },
];

// ============================================================
// Pipeline Stages (for doc_07 — currently processing)
// ============================================================
export const mockPipelineStages: PipelineStage[] = [
  {
    id: 'ps_01', stage: 'file_validation', label: 'File Validation',
    status: 'completed', progress: 100, duration: 1200,
    logs: ['Detected file type: PDF', 'File size: 1.5MB — within limits', 'Virus scan: passed', 'Validation complete'],
    startedAt: '2025-06-18T08:00:00Z', completedAt: '2025-06-18T08:00:01Z',
  },
  {
    id: 'ps_02', stage: 'text_extraction', label: 'Text Extraction',
    status: 'completed', progress: 100, duration: 4500,
    logs: ['Using PyPDF2 extractor', 'Extracted 18 pages', 'OCR not required — text layer detected', 'Total characters: 42,617'],
    startedAt: '2025-06-18T08:00:01Z', completedAt: '2025-06-18T08:00:06Z',
  },
  {
    id: 'ps_03', stage: 'chunk_generation', label: 'Chunk Generation',
    status: 'completed', progress: 100, duration: 2100,
    logs: ['Strategy: recursive_character with 512 token chunks', 'Overlap: 50 tokens', 'Generated 84 chunks', 'Average chunk size: 487 tokens'],
    startedAt: '2025-06-18T08:00:06Z', completedAt: '2025-06-18T08:00:08Z',
  },
  {
    id: 'ps_04', stage: 'embedding_creation', label: 'Embedding Creation',
    status: 'running', progress: 68, duration: undefined,
    logs: ['Model: text-embedding-3-small', 'Dimension: 1536', 'Processing batch 3/4...', 'Processed 57/84 chunks'],
    startedAt: '2025-06-18T08:00:08Z', completedAt: undefined,
  },
  {
    id: 'ps_05', stage: 'vector_storage', label: 'Vector Storage',
    status: 'pending', progress: 0, duration: undefined,
    logs: [], startedAt: undefined, completedAt: undefined,
  },
  {
    id: 'ps_06', stage: 'metadata_extraction', label: 'Metadata Extraction',
    status: 'pending', progress: 0, duration: undefined,
    logs: [], startedAt: undefined, completedAt: undefined,
  },
  {
    id: 'ps_07', stage: 'knowledge_graph_update', label: 'Knowledge Graph Update',
    status: 'pending', progress: 0, duration: undefined,
    logs: [], startedAt: undefined, completedAt: undefined,
  },
];

// ============================================================
// Dashboard Metrics
// ============================================================
export const mockDashboardMetrics: DashboardMetrics = {
  totalDocuments: 271,
  processedDocuments: 248,
  pendingProcessing: 14,
  vectorChunks: 18_432,
  queriesThisMonth: 1_847,
  avgRetrievalAccuracy: 0.914,
};

// ============================================================
// Activity Feed
// ============================================================
export const mockActivityLog: ActivityLogEntry[] = [
  {
    id: 'act_01', action: 'document_indexed',
    details: 'RAG_Survey_2024.pdf indexed successfully — 156 chunks created',
    entityType: 'document', entityId: 'doc_10',
    userId: 'usr_05', userName: 'Emily Zhang',
    createdAt: '2025-06-18T09:30:00Z',
  },
  {
    id: 'act_02', action: 'query_executed',
    details: 'Query generated 12 citations across 4 documents',
    entityType: 'query', entityId: 'qa_03',
    userId: 'usr_01', userName: 'Sarah Chen',
    createdAt: '2025-06-18T09:15:00Z',
  },
  {
    id: 'act_03', action: 'workspace_updated',
    details: 'Legal Compliance workspace — 3 new documents added',
    entityType: 'workspace', entityId: 'ws_02',
    userId: 'usr_02', userName: 'James Wilson',
    createdAt: '2025-06-18T08:45:00Z',
  },
  {
    id: 'act_04', action: 'knowledge_graph_refreshed',
    details: 'Knowledge graph refreshed — 23 new nodes, 41 new edges',
    entityType: 'workspace', entityId: 'ws_01',
    userId: 'usr_01', userName: 'Sarah Chen',
    createdAt: '2025-06-18T08:00:00Z',
  },
  {
    id: 'act_05', action: 'document_failed',
    details: 'Risk_Assessment_Framework.txt — extraction failed: encoding error',
    entityType: 'document', entityId: 'doc_12',
    userId: 'usr_04', userName: 'Michael Ross',
    createdAt: '2025-06-17T16:30:00Z',
  },
  {
    id: 'act_06', action: 'report_generated',
    details: 'Executive Summary: Q1 Financial Review — exported as PDF',
    entityType: 'report', entityId: 'rpt_01',
    userId: 'usr_03', userName: 'Priya Sharma',
    createdAt: '2025-06-17T15:00:00Z',
  },
  {
    id: 'act_07', action: 'document_uploaded',
    details: 'LLaMA_Open_Foundation_Models.pdf uploaded to LLM Research',
    entityType: 'document', entityId: 'doc_13',
    userId: 'usr_01', userName: 'Sarah Chen',
    createdAt: '2025-06-17T14:00:00Z',
  },
  {
    id: 'act_08', action: 'comparison_run',
    details: 'Document comparison: GDPR Guidelines vs. Data Processing Agreement',
    entityType: 'comparison', entityId: 'cmp_01',
    userId: 'usr_02', userName: 'James Wilson',
    createdAt: '2025-06-17T11:20:00Z',
  },
];

// ============================================================
// Search Results
// ============================================================
export const mockSearchResults: SearchResult[] = [
  {
    id: 'sr_01',
    documentId: 'doc_01',
    documentName: 'Attention Is All You Need.pdf',
    documentType: 'pdf',
    chunkContent: 'The dominant sequence transduction models are based on complex recurrent or convolutional neural networks that include an encoder and a decoder. The best performing models also connect the encoder and decoder through an attention mechanism. We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely.',
    highlightedText: 'We propose a new simple network architecture, the <mark>Transformer</mark>, based solely on <mark>attention mechanisms</mark>',
    relevanceScore: 0.96,
    pageNumber: 1,
    reason: 'Chunk contains the foundational definition of the Transformer architecture and its core innovation of replacing recurrence with attention mechanisms.',
    metadata: { section: 'Abstract', authors: ['Vaswani et al.'] },
  },
  {
    id: 'sr_02',
    documentId: 'doc_03',
    documentName: 'GPT-4 Technical Report.pdf',
    documentType: 'pdf',
    chunkContent: 'GPT-4 is a large-scale, multimodal model which can accept image and text inputs and produce text outputs. While less capable than humans in many real-world scenarios, it exhibits human-level performance on various professional and academic benchmarks.',
    highlightedText: 'GPT-4 is a large-scale, <mark>multimodal model</mark> which can accept image and text inputs',
    relevanceScore: 0.89,
    pageNumber: 1,
    reason: 'Describes GPT-4 capabilities and multimodal architecture, directly related to transformer-based language models.',
    metadata: { section: 'Introduction', authors: ['OpenAI'] },
  },
  {
    id: 'sr_03',
    documentId: 'doc_02',
    documentName: 'BERT_Pretraining_Deep_Bidirectional.pdf',
    documentType: 'pdf',
    chunkContent: 'We introduce a new language representation model called BERT, which stands for Bidirectional Encoder Representations from Transformers. Unlike recent language representation models, BERT is designed to pre-train deep bidirectional representations from unlabeled text by jointly conditioning on both left and right context.',
    highlightedText: '<mark>BERT</mark>, which stands for Bidirectional Encoder Representations from <mark>Transformers</mark>',
    relevanceScore: 0.87,
    pageNumber: 1,
    reason: 'Introduces BERT as a bidirectional transformer model, a direct descendant of the attention mechanism architecture.',
    metadata: { section: 'Abstract', authors: ['Devlin et al.'] },
  },
  {
    id: 'sr_04',
    documentId: 'doc_10',
    documentName: 'RAG_Survey_2024.pdf',
    documentType: 'pdf',
    chunkContent: 'Retrieval-Augmented Generation (RAG) has emerged as a promising approach to mitigate hallucinations in large language models by grounding responses in retrieved factual content. This survey covers 127 papers published between 2020-2024 examining various RAG architectures.',
    highlightedText: '<mark>Retrieval-Augmented Generation</mark> (RAG) has emerged as a promising approach',
    relevanceScore: 0.82,
    pageNumber: 2,
    reason: 'Provides comprehensive overview of RAG approaches built on top of transformer architectures.',
    metadata: { section: 'Introduction', authors: ['Survey Authors'] },
  },
  {
    id: 'sr_05',
    documentId: 'doc_04',
    documentName: 'Constitutional AI Anthropic.pdf',
    documentType: 'pdf',
    chunkContent: 'We experiment with methods for training a harmless AI assistant without human feedback labels for harmlessness. We pair this with a method for training language models to critique and revise their own outputs based on a set of principles drawn from a constitution.',
    highlightedText: 'methods for training a <mark>harmless AI assistant</mark> without human feedback labels',
    relevanceScore: 0.74,
    pageNumber: 1,
    reason: 'Discusses AI alignment techniques applicable to transformer-based language models, tangentially related to attention mechanisms.',
    metadata: { section: 'Abstract', authors: ['Bai et al.'] },
  },
];

// ============================================================
// Q&A History
// ============================================================
export const mockQAQueries: QAQuery[] = [
  {
    id: 'qa_01',
    question: 'What are the key differences between the original Transformer architecture and BERT?',
    answer: 'The original Transformer architecture (Vaswani et al., 2017) uses both an encoder and decoder with autoregressive generation, while BERT (Devlin et al., 2019) uses only the encoder component with bidirectional attention.\n\nKey differences:\n\n1. **Architecture**: The Transformer uses encoder-decoder stacks, while BERT uses only the encoder.\n\n2. **Training Objective**: The Transformer is trained on sequence-to-sequence tasks (e.g., machine translation), while BERT uses Masked Language Modeling (MLM) and Next Sentence Prediction (NSP).\n\n3. **Attention Direction**: The original Transformer decoder uses masked (causal) self-attention to prevent looking at future tokens. BERT uses bidirectional attention, attending to all positions simultaneously.\n\n4. **Use Case**: The Transformer was designed for generation tasks, while BERT excels at understanding tasks like classification and question answering.\n\n5. **Pre-training**: BERT introduced the concept of pre-training on large unlabeled corpora followed by fine-tuning, which became the dominant paradigm.',
    confidence: 0.94,
    sourcesUsed: 3,
    chunksRetrieved: 8,
    retrievalTime: 342,
    tokenUsage: 847,
    citations: [
      { id: 'cit_01', documentId: 'doc_01', documentName: 'Attention Is All You Need.pdf', chunkId: 'chunk_01_03', content: 'The Transformer follows this overall architecture using stacked self-attention and point-wise, fully connected layers for both the encoder and decoder...', relevanceScore: 0.96, pageNumber: 3, reason: 'Primary source for original Transformer architecture details' },
      { id: 'cit_02', documentId: 'doc_02', documentName: 'BERT_Pretraining_Deep_Bidirectional.pdf', chunkId: 'chunk_02_01', content: 'BERT is designed to pre-train deep bidirectional representations from unlabeled text by jointly conditioning on both left and right context in all layers...', relevanceScore: 0.93, pageNumber: 1, reason: 'Defines BERT bidirectional approach contrasting with autoregressive models' },
      { id: 'cit_03', documentId: 'doc_02', documentName: 'BERT_Pretraining_Deep_Bidirectional.pdf', chunkId: 'chunk_02_05', content: 'We pre-train BERT using two unsupervised tasks: Masked LM and Next Sentence Prediction...', relevanceScore: 0.88, pageNumber: 4, reason: 'Details BERT pre-training objectives' },
    ],
    createdAt: '2025-06-18T09:15:00Z',
  },
  {
    id: 'qa_02',
    question: 'How does RAG reduce hallucinations in language models?',
    answer: 'Retrieval-Augmented Generation (RAG) reduces hallucinations by grounding the language model\'s responses in retrieved factual content from a knowledge base, rather than relying solely on parametric memory.\n\nThe mechanism works through several steps:\n\n1. **Query Encoding**: The user\'s query is converted into a dense vector embedding using a sentence transformer.\n\n2. **Retrieval**: The query embedding is used to find the most semantically similar document chunks from a vector store (e.g., FAISS, ChromaDB).\n\n3. **Augmented Context**: Retrieved chunks are prepended to the LLM prompt as context, providing factual grounding.\n\n4. **Constrained Generation**: The LLM generates responses based primarily on the retrieved context rather than its training data alone.\n\nThis approach significantly reduces hallucination rates because the model has direct access to source material and can cite specific passages, making it verifiable and trustworthy.',
    confidence: 0.91,
    sourcesUsed: 2,
    chunksRetrieved: 6,
    retrievalTime: 287,
    tokenUsage: 623,
    citations: [
      { id: 'cit_04', documentId: 'doc_10', documentName: 'RAG_Survey_2024.pdf', chunkId: 'chunk_10_02', content: 'RAG has emerged as a promising approach to mitigate hallucinations in large language models by grounding responses in retrieved factual content...', relevanceScore: 0.94, pageNumber: 2 },
      { id: 'cit_05', documentId: 'doc_10', documentName: 'RAG_Survey_2024.pdf', chunkId: 'chunk_10_08', content: 'The retrieval component typically uses dense passage retrieval with bi-encoder architectures to find relevant documents from large corpora...', relevanceScore: 0.87, pageNumber: 7 },
    ],
    createdAt: '2025-06-17T14:30:00Z',
  },
  {
    id: 'qa_03',
    question: 'What GDPR requirements apply to AI-generated content processing?',
    answer: 'Based on the GDPR Compliance Guidelines, several key requirements apply to AI-generated content processing:\n\n1. **Lawful Basis (Article 6)**: Processing must have a lawful basis. For AI content generation, this typically falls under legitimate interest or explicit consent.\n\n2. **Transparency (Articles 13-14)**: Organizations must inform data subjects when their data is used in AI training or processing. This includes disclosing automated decision-making.\n\n3. **Data Minimization (Article 5)**: Only data necessary for the AI processing purpose should be collected and used.\n\n4. **Right to Explanation (Article 22)**: When AI makes decisions significantly affecting individuals, they have the right to meaningful information about the logic involved.\n\n5. **Data Protection Impact Assessment (Article 35)**: Required for AI processing that poses high risk to individuals\' rights.\n\n6. **Cross-border Transfer Restrictions**: AI models trained on EU citizen data must comply with data transfer rules under Chapter V.',
    confidence: 0.87,
    sourcesUsed: 1,
    chunksRetrieved: 12,
    retrievalTime: 415,
    tokenUsage: 956,
    citations: [
      { id: 'cit_06', documentId: 'doc_05', documentName: 'GDPR_Compliance_Guidelines_2025.pdf', chunkId: 'chunk_05_12', content: 'Article 22 provides that data subjects shall have the right not to be subject to a decision based solely on automated processing...', relevanceScore: 0.91, pageNumber: 23 },
      { id: 'cit_07', documentId: 'doc_05', documentName: 'GDPR_Compliance_Guidelines_2025.pdf', chunkId: 'chunk_05_18', content: 'A Data Protection Impact Assessment must be carried out where processing using new technologies is likely to result in high risk...', relevanceScore: 0.85, pageNumber: 35 },
    ],
    createdAt: '2025-06-16T11:00:00Z',
  },
];

// ============================================================
// Knowledge Graph
// ============================================================
export const mockKnowledgeNodes: KnowledgeNode[] = [
  { id: 'kn_01', label: 'Transformer', type: 'concept', metadata: { documentCount: 5 } },
  { id: 'kn_02', label: 'Attention Mechanism', type: 'concept', metadata: { documentCount: 4 } },
  { id: 'kn_03', label: 'BERT', type: 'technology', metadata: { documentCount: 2 } },
  { id: 'kn_04', label: 'GPT-4', type: 'technology', metadata: { documentCount: 1 } },
  { id: 'kn_05', label: 'OpenAI', type: 'organization', metadata: { documentCount: 2 } },
  { id: 'kn_06', label: 'Google', type: 'organization', metadata: { documentCount: 3 } },
  { id: 'kn_07', label: 'Vaswani et al.', type: 'person', metadata: { documentCount: 1 } },
  { id: 'kn_08', label: 'Devlin et al.', type: 'person', metadata: { documentCount: 1 } },
  { id: 'kn_09', label: 'RAG', type: 'concept', metadata: { documentCount: 2 } },
  { id: 'kn_10', label: 'RLHF', type: 'concept', metadata: { documentCount: 1 } },
  { id: 'kn_11', label: 'Anthropic', type: 'organization', metadata: { documentCount: 1 } },
  { id: 'kn_12', label: 'NLP', type: 'concept', metadata: { documentCount: 6 } },
  { id: 'kn_13', label: 'Pre-training', type: 'concept', metadata: { documentCount: 3 } },
  { id: 'kn_14', label: 'Fine-tuning', type: 'concept', metadata: { documentCount: 4 } },
  { id: 'kn_15', label: 'Meta', type: 'organization', metadata: { documentCount: 1 } },
  { id: 'kn_16', label: 'LLaMA', type: 'technology', metadata: { documentCount: 1 } },
  { id: 'kn_17', label: 'Constitutional AI', type: 'concept', metadata: { documentCount: 1 } },
  { id: 'kn_18', label: 'GDPR', type: 'concept', metadata: { documentCount: 2 } },
  { id: 'kn_19', label: 'European Union', type: 'location', metadata: { documentCount: 2 } },
  { id: 'kn_20', label: 'Vector Database', type: 'technology', metadata: { documentCount: 2 } },
];

export const mockKnowledgeEdges: KnowledgeEdge[] = [
  { id: 'ke_01', sourceId: 'kn_07', targetId: 'kn_01', relationship: 'developed_by', weight: 1.0 },
  { id: 'ke_02', sourceId: 'kn_01', targetId: 'kn_02', relationship: 'related_to', weight: 0.95 },
  { id: 'ke_03', sourceId: 'kn_03', targetId: 'kn_01', relationship: 'related_to', weight: 0.9 },
  { id: 'ke_04', sourceId: 'kn_08', targetId: 'kn_03', relationship: 'developed_by', weight: 1.0 },
  { id: 'ke_05', sourceId: 'kn_04', targetId: 'kn_05', relationship: 'developed_by', weight: 1.0 },
  { id: 'ke_06', sourceId: 'kn_03', targetId: 'kn_06', relationship: 'developed_by', weight: 1.0 },
  { id: 'ke_07', sourceId: 'kn_07', targetId: 'kn_06', relationship: 'works_with', weight: 0.8 },
  { id: 'ke_08', sourceId: 'kn_09', targetId: 'kn_01', relationship: 'related_to', weight: 0.85 },
  { id: 'ke_09', sourceId: 'kn_09', targetId: 'kn_20', relationship: 'related_to', weight: 0.9 },
  { id: 'ke_10', sourceId: 'kn_10', targetId: 'kn_11', relationship: 'developed_by', weight: 0.9 },
  { id: 'ke_11', sourceId: 'kn_17', targetId: 'kn_11', relationship: 'developed_by', weight: 1.0 },
  { id: 'ke_12', sourceId: 'kn_17', targetId: 'kn_10', relationship: 'related_to', weight: 0.85 },
  { id: 'ke_13', sourceId: 'kn_04', targetId: 'kn_01', relationship: 'related_to', weight: 0.92 },
  { id: 'ke_14', sourceId: 'kn_12', targetId: 'kn_01', relationship: 'related_to', weight: 0.88 },
  { id: 'ke_15', sourceId: 'kn_13', targetId: 'kn_03', relationship: 'related_to', weight: 0.93 },
  { id: 'ke_16', sourceId: 'kn_14', targetId: 'kn_13', relationship: 'related_to', weight: 0.87 },
  { id: 'ke_17', sourceId: 'kn_16', targetId: 'kn_15', relationship: 'developed_by', weight: 1.0 },
  { id: 'ke_18', sourceId: 'kn_16', targetId: 'kn_01', relationship: 'related_to', weight: 0.88 },
  { id: 'ke_19', sourceId: 'kn_18', targetId: 'kn_19', relationship: 'mentioned_in', weight: 0.95 },
  { id: 'ke_20', sourceId: 'kn_09', targetId: 'kn_12', relationship: 'related_to', weight: 0.82 },
];

// ============================================================
// Comparison
// ============================================================
export const mockComparisonResult: ComparisonResult = {
  documentA: mockDocuments[4], // GDPR Guidelines
  documentB: mockDocuments[5], // Service Agreement
  similarityScore: 0.72,
  sharedTopics: ['Data Protection', 'Privacy', 'Compliance', 'Data Processing', 'Third-Party Access'],
  uniqueToA: ['Right to Erasure', 'Data Portability', 'Cross-border Transfers', 'DPIA Requirements', 'Consent Management'],
  uniqueToB: ['Service Level Agreement', 'Payment Terms', 'Intellectual Property', 'Liability Limitations', 'Termination Clauses'],
  contradictions: [
    'GDPR requires data deletion within 30 days; service agreement specifies 90-day retention period after termination.',
    'Service agreement allows data transfer to US servers; GDPR guidelines require adequate safeguards for such transfers.',
  ],
  summary: 'The GDPR Compliance Guidelines and the CloudVendor Service Agreement share significant overlap in data protection terminology but diverge in practical implementation. The service agreement\'s 90-day data retention clause may conflict with GDPR\'s right to erasure requirements. Additionally, the cross-border data transfer provisions in the service agreement need to be reconciled with GDPR Chapter V requirements. Recommend legal review of sections 4.2 and 7.1 of the service agreement.',
};

// ============================================================
// Reports
// ============================================================
export const mockReports: Report[] = [
  { id: 'rpt_01', title: 'Q1 Financial Review — Executive Summary', type: 'executive_summary', format: 'pdf', status: 'completed', workspaceId: 'ws_04', generatedBy: 'usr_03', createdAt: '2025-06-17T15:00:00Z' },
  { id: 'rpt_02', title: 'LLM Architecture Comparison Study', type: 'research_report', format: 'markdown', status: 'completed', workspaceId: 'ws_01', generatedBy: 'usr_01', createdAt: '2025-06-15T10:00:00Z' },
  { id: 'rpt_03', title: 'GDPR Data Processing Compliance Audit', type: 'compliance_report', format: 'pdf', status: 'completed', workspaceId: 'ws_02', generatedBy: 'usr_02', createdAt: '2025-06-10T09:00:00Z' },
  { id: 'rpt_04', title: 'RAG Pipeline Technical Analysis', type: 'technical_analysis', format: 'docx', status: 'generating', workspaceId: 'ws_01', generatedBy: 'usr_01', createdAt: '2025-06-18T10:00:00Z' },
];

// ============================================================
// Admin Metrics
// ============================================================
export const mockAdminMetrics: AdminMetrics = {
  activeUsers: 12,
  storageUsed: 4_800_000_000, // 4.8 GB
  storageLimit: 50_000_000_000, // 50 GB
  apiRequests: 24_567,
  embeddingCost: 18.43,
  queryVolume: 1_847,
};

export const mockRetrievalMetrics: RetrievalMetrics = {
  precisionAtK: 0.847,
  recallAtK: 0.792,
  mrr: 0.881,
  avgLatency: 324,
};

// ============================================================
// Observability Traces
// ============================================================
export const mockObservabilityTraces: ObservabilityTrace[] = [
  {
    id: 'trace_01',
    queryId: 'qa_01',
    question: 'What are the key differences between the original Transformer architecture and BERT?',
    retrievedChunks: [
      { chunkId: 'chunk_01_03', content: 'The Transformer follows this overall architecture using stacked self-attention...', similarityScore: 0.961, documentName: 'Attention Is All You Need.pdf' },
      { chunkId: 'chunk_02_01', content: 'BERT is designed to pre-train deep bidirectional representations...', similarityScore: 0.934, documentName: 'BERT_Pretraining_Deep_Bidirectional.pdf' },
      { chunkId: 'chunk_02_05', content: 'We pre-train BERT using two unsupervised tasks...', similarityScore: 0.882, documentName: 'BERT_Pretraining_Deep_Bidirectional.pdf' },
      { chunkId: 'chunk_01_07', content: 'Multi-head attention allows the model to jointly attend to information from different representation subspaces...', similarityScore: 0.845, documentName: 'Attention Is All You Need.pdf' },
      { chunkId: 'chunk_03_02', content: 'GPT-4 builds on the transformer architecture with significant scale improvements...', similarityScore: 0.723, documentName: 'GPT-4 Technical Report.pdf' },
    ],
    embeddingModel: 'text-embedding-3-small',
    pipeline: 'hybrid (semantic + keyword)',
    queryLatency: 342,
    hallucinationScore: 0.08,
    hallucinationStatus: 'safe',
    timestamp: '2025-06-18T09:15:00Z',
  },
  {
    id: 'trace_02',
    queryId: 'qa_02',
    question: 'How does RAG reduce hallucinations in language models?',
    retrievedChunks: [
      { chunkId: 'chunk_10_02', content: 'RAG has emerged as a promising approach to mitigate hallucinations...', similarityScore: 0.942, documentName: 'RAG_Survey_2024.pdf' },
      { chunkId: 'chunk_10_08', content: 'The retrieval component typically uses dense passage retrieval...', similarityScore: 0.871, documentName: 'RAG_Survey_2024.pdf' },
      { chunkId: 'chunk_10_14', content: 'Experiments show that RAG reduces hallucination rates by 47% compared to vanilla LLM generation...', similarityScore: 0.856, documentName: 'RAG_Survey_2024.pdf' },
    ],
    embeddingModel: 'text-embedding-3-small',
    pipeline: 'semantic',
    queryLatency: 287,
    hallucinationScore: 0.12,
    hallucinationStatus: 'safe',
    timestamp: '2025-06-17T14:30:00Z',
  },
  {
    id: 'trace_03',
    queryId: 'qa_03',
    question: 'What GDPR requirements apply to AI-generated content processing?',
    retrievedChunks: [
      { chunkId: 'chunk_05_12', content: 'Article 22 provides that data subjects shall have the right...', similarityScore: 0.912, documentName: 'GDPR_Compliance_Guidelines_2025.pdf' },
      { chunkId: 'chunk_05_18', content: 'A Data Protection Impact Assessment must be carried out...', similarityScore: 0.854, documentName: 'GDPR_Compliance_Guidelines_2025.pdf' },
      { chunkId: 'chunk_05_07', content: 'The lawful bases for processing personal data under Article 6...', similarityScore: 0.831, documentName: 'GDPR_Compliance_Guidelines_2025.pdf' },
      { chunkId: 'chunk_05_22', content: 'Chapter V governs the transfer of personal data to third countries...', similarityScore: 0.798, documentName: 'GDPR_Compliance_Guidelines_2025.pdf' },
    ],
    embeddingModel: 'text-embedding-3-small',
    pipeline: 'semantic',
    queryLatency: 415,
    hallucinationScore: 0.23,
    hallucinationStatus: 'warning',
    timestamp: '2025-06-16T11:00:00Z',
  },
];

// ============================================================
// Chart Data for Admin Panel
// ============================================================
export const mockQueryVolumeData = [
  { date: '2025-06-01', queries: 42 },
  { date: '2025-06-02', queries: 58 },
  { date: '2025-06-03', queries: 65 },
  { date: '2025-06-04', queries: 51 },
  { date: '2025-06-05', queries: 73 },
  { date: '2025-06-06', queries: 38 },
  { date: '2025-06-07', queries: 29 },
  { date: '2025-06-08', queries: 67 },
  { date: '2025-06-09', queries: 82 },
  { date: '2025-06-10', queries: 94 },
  { date: '2025-06-11', queries: 71 },
  { date: '2025-06-12', queries: 88 },
  { date: '2025-06-13', queries: 102 },
  { date: '2025-06-14', queries: 45 },
  { date: '2025-06-15', queries: 56 },
  { date: '2025-06-16', queries: 98 },
  { date: '2025-06-17', queries: 115 },
  { date: '2025-06-18', queries: 78 },
];

export const mockLatencyDistribution = [
  { range: '0-100ms', count: 124 },
  { range: '100-200ms', count: 456 },
  { range: '200-300ms', count: 623 },
  { range: '300-500ms', count: 412 },
  { range: '500ms-1s', count: 187 },
  { range: '1s+', count: 45 },
];

export const mockEmbeddingCostData = [
  { date: '2025-06-01', cost: 0.82 },
  { date: '2025-06-02', cost: 1.14 },
  { date: '2025-06-03', cost: 0.96 },
  { date: '2025-06-04', cost: 1.23 },
  { date: '2025-06-05', cost: 0.67 },
  { date: '2025-06-06', cost: 0.45 },
  { date: '2025-06-07', cost: 0.38 },
  { date: '2025-06-08', cost: 1.56 },
  { date: '2025-06-09', cost: 1.89 },
  { date: '2025-06-10', cost: 2.13 },
  { date: '2025-06-11', cost: 0.91 },
  { date: '2025-06-12', cost: 1.34 },
  { date: '2025-06-13', cost: 1.78 },
  { date: '2025-06-14', cost: 0.52 },
  { date: '2025-06-15', cost: 0.71 },
  { date: '2025-06-16', cost: 1.45 },
  { date: '2025-06-17', cost: 1.92 },
  { date: '2025-06-18', cost: 0.87 },
];
