"use client";

import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
  ChevronDown,
  ChevronRight,
  Copy,
  Tag,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { DeleteDocumentsDialog } from "@/components/documents/delete-documents-dialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/states";
import { useApi } from "@/hooks/use-api";
import { cn, formatDuration, formatFileSize, formatRelativeTime, getDocTypeLabel, getStatusColor } from "@/lib/utils";
import { ApiError, getDocument } from "@/services/api";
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
    stages.find((s) => s.status === "failed" || s.status === "running")?.id ?? null
  );

  return (
    <ol>
      {stages.map((stage, index) => {
        const hasLogs = stage.logs.length > 0;
        const isExpanded = hasLogs && expandedStage === stage.id;
        const content = (
          <>
            <span aria-hidden="true" className="flex-shrink-0 z-10 bg-white">
              <StageStatusIcon status={stage.status} />
            </span>
            <span className="block min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span
                  className={cn(
                    "text-[13px] font-medium",
                    stage.status === "pending" ? "text-slate-500" : "text-slate-700"
                  )}
                >
                  {stage.label}
                </span>
                <span className="sr-only">{stage.status}</span>
                {stage.duration != null && (
                  <span className="text-[11px] text-slate-500">{formatDuration(stage.duration)}</span>
                )}
              </span>
              {stage.status === "running" && (
                <span className="block mt-1.5 w-full max-w-xs h-1.5 rounded-full bg-blue-500 animate-pulse" />
              )}
            </span>
            {hasLogs &&
              (isExpanded ? (
                <ChevronDown size={14} className="text-slate-400 flex-shrink-0" />
              ) : (
                <ChevronRight size={14} className="text-slate-400 flex-shrink-0" />
              ))}
          </>
        );
        const rowClass = "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left";

        return (
          <li key={stage.id} className="relative">
            {index < stages.length - 1 && (
              <div
                className={cn(
                  "absolute left-[21px] top-[40px] w-0.5 h-[calc(100%-28px)]",
                  stage.status === "completed" ? "bg-emerald-200" : "bg-slate-100"
                )}
              />
            )}

            {hasLogs ? (
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => setExpandedStage(isExpanded ? null : stage.id)}
                className={cn(rowClass, "hover:bg-slate-50 transition-colors")}
              >
                {content}
              </button>
            ) : (
              <div className={rowClass}>{content}</div>
            )}

            {isExpanded && (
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
          </li>
        );
      })}
    </ol>
  );
}

function BackLink() {
  return (
    <Link
      href="/documents"
      className="inline-flex items-center gap-1 text-[13px] text-slate-500 hover:text-slate-700 transition-colors"
    >
      <ArrowLeft size={14} />
      Back to Documents
    </Link>
  );
}

export default function DocumentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [confirmingDelete, setConfirmingDelete] = React.useState(false);
  // null means the server answered 404.
  const { data, error, reload } = useApi(
    () =>
      getDocument(id).catch((failure) => {
        if (failure instanceof ApiError && failure.status === 404) return null;
        throw failure;
      }),
    id
  );

  if (!data) {
    return (
      <div className="space-y-4">
        <BackLink />
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : data === null ? (
          <EmptyState title="Document not found">
            It may have been deleted, or you may not have access to it.
          </EmptyState>
        ) : (
          <LoadingState label="Loading document" />
        )}
      </div>
    );
  }

  const { document: doc, workspace, pipeline } = data;

  async function copyId() {
    try {
      await navigator.clipboard.writeText(doc.id);
      toast.success("Document ID copied");
    } catch {
      toast.error("Could not copy. Select the ID and copy it manually.");
    }
  }

  const info: { label: string; value: React.ReactNode }[] = [
    { label: "File Name", value: doc.name },
    { label: "File Type", value: getDocTypeLabel(doc.type) },
    { label: "File Size", value: formatFileSize(doc.size) },
    ...(doc.pages > 0 ? [{ label: "Pages", value: doc.pages }] : []),
    { label: "Status", value: <span className="capitalize">{doc.status}</span> },
    {
      label: "Workspace",
      value: (
        <Link href={`/workspaces/${workspace.id}`} className="text-blue-600 underline">
          {workspace.name}
        </Link>
      ),
    },
    { label: "Uploaded By", value: doc.uploadedBy },
    {
      label: "Upload Date",
      value: new Date(doc.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
    },
    {
      label: "Document ID",
      value: (
        <span className="flex items-center gap-2">
          <code className="min-w-0 text-[12px]">{doc.id}</code>
          <button
            type="button"
            onClick={copyId}
            aria-label="Copy document ID"
            className="w-7 h-7 flex-shrink-0 rounded-md flex items-center justify-center text-slate-500 hover:bg-slate-100"
          >
            <Copy size={13} />
          </button>
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <BackLink />
      {error && <ErrorState message={error} onRetry={reload} />}

      <div className="bg-white rounded-xl border border-slate-200/80 p-6">
        <div className="flex flex-wrap items-start gap-4">
          <div aria-hidden="true" className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
            <span className="text-[11px] font-bold text-slate-400 uppercase">{doc.type}</span>
          </div>
          <div className="min-w-0 flex-1 basis-60">
            <h1 className="text-lg font-semibold text-slate-900 tracking-tight break-words">{doc.name}</h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[12px] text-slate-500">
              <span>{getDocTypeLabel(doc.type)}</span>
              <span aria-hidden="true" className="text-slate-300">|</span>
              <span>{formatFileSize(doc.size)}</span>
              {doc.pages > 0 && (
                <>
                  <span aria-hidden="true" className="text-slate-300">|</span>
                  <span>{doc.pages} {doc.pages === 1 ? "page" : "pages"}</span>
                </>
              )}
              <span aria-hidden="true" className="text-slate-300">|</span>
              <span>Uploaded {formatRelativeTime(doc.createdAt)}</span>
            </div>
            {doc.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mt-3">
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
            )}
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
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-[12.5px] font-medium text-red-600 hover:bg-red-50"
            >
              <Trash2 size={13} />
              Delete
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 min-w-0 bg-white rounded-xl border border-slate-200/80">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-[14px] font-semibold text-slate-900">Processing Pipeline</h2>
          </div>
          <div className="p-4">
            {pipeline.length > 0 ? (
              <PipelineViewer key={doc.id} stages={pipeline} />
            ) : (
              <EmptyState title="No processing details recorded" />
            )}
          </div>
        </div>

        <div className="min-w-0 bg-white rounded-xl border border-slate-200/80">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-[14px] font-semibold text-slate-900">Document Info</h2>
          </div>
          <dl className="p-5 space-y-4">
            {info.map((item) => (
              <div key={item.label}>
                <dt className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">{item.label}</dt>
                <dd className="text-[13px] text-slate-700 mt-0.5 break-all">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <DeleteDocumentsDialog
        targets={confirmingDelete ? [doc] : []}
        onClose={() => setConfirmingDelete(false)}
        onDeleted={(ids) => {
          if (ids.length) router.replace("/documents");
        }}
      />
    </div>
  );
}
