"use client";

import React from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Tag,
} from "lucide-react";
import { mockDocuments, mockPipelineStages } from "@/services/mock-data";
import {
  cn,
  formatFileSize,
  formatRelativeTime,
  getDocTypeLabel,
  getStatusColor,
  formatPercent,
  formatDuration,
} from "@/lib/utils";
import type { PipelineStage, PipelineStageStatus } from "@/types";

function StageStatusIcon({ status }: { status: PipelineStageStatus }) {
  switch (status) {
    case "completed":
      return <CheckCircle2 size={18} className="text-emerald-500" />;
    case "running":
      return <Loader2 size={18} className="text-blue-500 animate-spin" />;
    case "failed":
      return <XCircle size={18} className="text-red-500" />;
    case "pending":
      return <Clock size={18} className="text-slate-300" />;
    case "skipped":
      return <div className="w-4.5 h-4.5 rounded-full border-2 border-slate-200" />;
    default:
      return null;
  }
}

function PipelineViewer({ stages }: { stages: PipelineStage[] }) {
  const [expandedStage, setExpandedStage] = React.useState<string | null>(
    stages.find((s) => s.status === "running")?.id || null
  );

  return (
    <div className="space-y-0">
      {stages.map((stage, index) => {
        const isExpanded = expandedStage === stage.id;
        const isLast = index === stages.length - 1;

        return (
          <div key={stage.id} className="relative">
            {/* Connector line */}
            {!isLast && (
              <div
                className={cn(
                  "absolute left-[21px] top-[40px] w-0.5 h-[calc(100%-28px)]",
                  stage.status === "completed" ? "bg-emerald-200" : "bg-slate-100"
                )}
              />
            )}

            {/* Stage Row */}
            <button
              onClick={() => setExpandedStage(isExpanded ? null : stage.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors group text-left"
            >
              <div className="flex-shrink-0 z-10 bg-white">
                <StageStatusIcon status={stage.status} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-[13px] font-medium",
                      stage.status === "pending"
                        ? "text-slate-400"
                        : "text-slate-700"
                    )}
                  >
                    {stage.label}
                  </span>
                  {stage.duration != null && (
                    <span className="text-[11px] text-slate-400">
                      {formatDuration(stage.duration)}
                    </span>
                  )}
                </div>
                {stage.status === "running" && (
                  <div className="mt-1.5">
                    <div className="w-full max-w-xs h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full transition-all duration-500 animate-pulse-subtle"
                        style={{ width: `${stage.progress}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-blue-500 mt-0.5 inline-block">
                      {stage.progress}%
                    </span>
                  </div>
                )}
              </div>
              <div className="flex-shrink-0">
                {stage.logs.length > 0 &&
                  (isExpanded ? (
                    <ChevronDown size={14} className="text-slate-400" />
                  ) : (
                    <ChevronRight size={14} className="text-slate-300 group-hover:text-slate-400" />
                  ))}
              </div>
            </button>

            {/* Expanded Logs */}
            {isExpanded && stage.logs.length > 0 && (
              <div className="ml-[42px] mb-2 bg-slate-900 rounded-lg p-3 overflow-x-auto">
                <div className="font-mono text-[11px] text-slate-300 space-y-0.5">
                  {stage.logs.map((log, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-slate-500 select-none">{String(i + 1).padStart(2, "0")}</span>
                      <span>{log}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function DocumentDetailPage() {
  const params = useParams();
  const docId = params.id as string;

  const doc = mockDocuments.find((d) => d.id === docId);

  if (!doc) {
    return (
      <div className="space-y-4">
        <a
          href="/documents"
          className="inline-flex items-center gap-1 text-[13px] text-slate-400 hover:text-slate-600 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Documents
        </a>
        <div className="text-center py-20">
          <FileText size={40} className="text-slate-300 mx-auto mb-3" />
          <h2 className="text-[16px] font-medium text-slate-500">Document not found</h2>
          <p className="text-[13px] text-slate-400 mt-1">
            The document you&apos;re looking for doesn&apos;t exist or has been removed.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <a
        href="/documents"
        className="inline-flex items-center gap-1 text-[13px] text-slate-400 hover:text-slate-600 transition-colors"
      >
        <ArrowLeft size={14} />
        Back to Documents
      </a>

      {/* Document Header */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              {doc.type}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-semibold text-slate-900 tracking-tight">
              {doc.name}
            </h1>
            <div className="flex items-center gap-3 mt-2 text-[12px] text-slate-500">
              <span>{getDocTypeLabel(doc.type)}</span>
              <span className="text-slate-200">|</span>
              <span>{formatFileSize(doc.size)}</span>
              <span className="text-slate-200">|</span>
              <span>{doc.pages} pages</span>
              <span className="text-slate-200">|</span>
              <span>Uploaded {formatRelativeTime(doc.createdAt)}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-3">
              {doc.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md"
                >
                  <Tag size={10} className="text-slate-400" />
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span
              className={cn(
                "text-[11px] font-medium px-2.5 py-1 rounded-full border capitalize",
                getStatusColor(doc.status)
              )}
            >
              {doc.status}
            </span>
            {doc.confidenceScore != null && (
              <span className="text-[12px] text-slate-500 font-medium">
                {formatPercent(doc.confidenceScore)} confidence
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Two Column: Pipeline + Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Processing Pipeline */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="text-[14px] font-semibold text-slate-900">
              Processing Pipeline
            </h2>
            <button className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[12px] text-slate-500 hover:bg-slate-100 transition-colors">
              <RefreshCw size={12} />
              Reprocess
            </button>
          </div>
          <div className="p-4">
            <PipelineViewer stages={mockPipelineStages} />
          </div>
        </div>

        {/* Metadata Panel */}
        <div className="bg-white rounded-xl border border-slate-200/80">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-[14px] font-semibold text-slate-900">
              Document Info
            </h2>
          </div>
          <div className="p-5 space-y-4">
            {[
              { label: "File Name", value: doc.name },
              { label: "File Type", value: getDocTypeLabel(doc.type) },
              { label: "File Size", value: formatFileSize(doc.size) },
              { label: "Pages", value: String(doc.pages) },
              { label: "Status", value: doc.status },
              {
                label: "Confidence",
                value: doc.confidenceScore ? formatPercent(doc.confidenceScore) : "N/A",
              },
              { label: "Workspace", value: "LLM Research" },
              { label: "Uploaded By", value: "Sarah Chen" },
              { label: "Upload Date", value: new Date(doc.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) },
            ].map((item) => (
              <div key={item.label}>
                <dt className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  {item.label}
                </dt>
                <dd className="text-[13px] text-slate-700 mt-0.5 break-all">
                  {item.value}
                </dd>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
