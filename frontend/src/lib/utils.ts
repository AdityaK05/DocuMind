import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { type DocumentType, type DocumentStatus, type PipelineStageStatus, type KnowledgeNodeType, type ReportType } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format bytes into a human-readable string
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * Format a number with commas
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('en-US');
}

/**
 * Format a percentage value
 */
export function formatPercent(value: number, decimals = 1): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

/**
 * Format duration in milliseconds to human-readable
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.round((ms % 60000) / 1000);
  return `${minutes}m ${seconds}s`;
}

/**
 * Format a relative time string
 */
export function formatRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Get document type label
 */
export function getDocTypeLabel(type: DocumentType): string {
  const labels: Record<DocumentType, string> = {
    pdf: 'PDF',
    docx: 'DOCX',
    txt: 'TXT',
    pptx: 'PPTX',
    md: 'Markdown',
  };
  return labels[type] || type.toUpperCase();
}

/**
 * Get status color class
 */
export function getStatusColor(status: DocumentStatus | PipelineStageStatus): string {
  const colors: Record<string, string> = {
    pending: 'text-amber-600 bg-amber-50 border-amber-200',
    processing: 'text-blue-600 bg-blue-50 border-blue-200',
    running: 'text-blue-600 bg-blue-50 border-blue-200',
    indexed: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    completed: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    failed: 'text-red-600 bg-red-50 border-red-200',
    archived: 'text-slate-500 bg-slate-50 border-slate-200',
    skipped: 'text-slate-400 bg-slate-50 border-slate-200',
  };
  return colors[status] || 'text-slate-500 bg-slate-50 border-slate-200';
}

/**
 * Get knowledge node type color
 */
export function getNodeTypeColor(type: KnowledgeNodeType): string {
  const colors: Record<KnowledgeNodeType, string> = {
    person: '#F59E0B',
    organization: '#8B5CF6',
    concept: '#3B82F6',
    technology: '#10B981',
    location: '#EF4444',
  };
  return colors[type] || '#64748B';
}

/**
 * Get report type label
 */
export function getReportTypeLabel(type: ReportType): string {
  const labels: Record<ReportType, string> = {
    executive_summary: 'Executive Summary',
    research_report: 'Research Report',
    compliance_report: 'Compliance Report',
    technical_analysis: 'Technical Analysis',
  };
  return labels[type] || type;
}

/**
 * Truncate text to a max length
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '…';
}

/**
 * Generate initials from a name
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
