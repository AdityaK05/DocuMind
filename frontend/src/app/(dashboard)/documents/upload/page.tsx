"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Upload, FileText, X, CheckCircle2, AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { UPLOAD_ACCEPT, validateUpload } from "@/components/documents/upload-rules";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/states";
import { useApi } from "@/hooks/use-api";
import { cn, formatFileSize } from "@/lib/utils";
import { ApiError, getWorkspaces, uploadDocument } from "@/services/api";

interface UploadItem {
  id: string;
  file: File;
  status: "pending" | "queued" | "uploading" | "success" | "error" | "invalid";
  error?: string;
  documentId?: string;
  mayBeSaved?: boolean;
}

export default function UploadPage() {
  const workspaces = useApi(getWorkspaces);
  const [choice, setChoice] = useState("");
  const [files, setFiles] = useState<UploadItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const busy = useRef(false);

  const workspaceId = workspaces.data?.find((w) => w.id === choice)?.id ?? workspaces.data?.[0]?.id;
  const pending = files.filter((f) => f.status === "pending");
  const successCount = files.filter((f) => f.status === "success").length;

  function addFiles(list: FileList) {
    const added = Array.from(list, (file): UploadItem => {
      const error = validateUpload(file);
      return { id: crypto.randomUUID(), file, status: error ? "invalid" : "pending", error };
    });
    setFiles((previous) => [...previous, ...added]);
  }

  function patch(id: string, changes: Partial<UploadItem>) {
    setFiles((previous) => previous.map((f) => (f.id === id ? { ...f, ...changes } : f)));
  }

  async function upload(batch: UploadItem[]) {
    // A ref, so a second click before re-render cannot submit twice.
    if (busy.current || !workspaceId || !batch.length) return;
    busy.current = true;
    setIsUploading(true);
    batch.forEach((item) => patch(item.id, { status: "queued", error: undefined, mayBeSaved: false }));

    let succeeded = 0;
    for (const item of batch) {
      patch(item.id, { status: "uploading" });
      try {
        const result = await uploadDocument(item.file, workspaceId);
        patch(item.id, { status: "success", documentId: result.document.id });
        succeeded++;
      } catch (error) {
        patch(item.id, {
          status: "error",
          error: (error as Error).message,
          // The backend keeps a failed record when indexing breaks after the file is accepted.
          mayBeSaved: error instanceof ApiError && (error.status === 422 || error.status >= 500),
        });
      }
    }

    busy.current = false;
    setIsUploading(false);
    const failed = batch.length - succeeded;
    if (succeeded) toast.success(`${succeeded} ${succeeded === 1 ? "file" : "files"} uploaded`);
    if (failed) toast.error(`${failed} ${failed === 1 ? "file" : "files"} failed to upload`);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <Link
          href="/documents"
          className="inline-flex items-center gap-1 text-[13px] text-slate-500 hover:text-slate-700 mb-3 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Documents
        </Link>
        <h1 className="text-xl font-semibold text-slate-900 tracking-tight">Upload Documents</h1>
        <p className="text-sm text-slate-500 mt-0.5">Upload PDF, TXT, or Markdown files to begin processing</p>
      </div>

      {workspaces.error && <ErrorState message={workspaces.error} onRetry={workspaces.reload} />}
      {!workspaces.data && !workspaces.error && <LoadingState label="Loading workspaces" rows={2} />}
      {workspaces.data?.length === 0 && (
        <EmptyState title="Create a workspace first">
          Documents are uploaded into a workspace.{" "}
          <Link href="/workspaces" className="font-semibold text-primary underline">
            Go to workspaces
          </Link>
        </EmptyState>
      )}

      {workspaces.data && workspaces.data.length > 0 && (
        <>
          <label className="block text-[13px] font-medium text-slate-700">
            Workspace
            <select
              value={workspaceId}
              onChange={(e) => setChoice(e.target.value)}
              disabled={isUploading}
              className="mt-1 block h-10 w-full max-w-sm rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-700 disabled:opacity-60"
            >
              {workspaces.data.map((workspace) => (
                <option key={workspace.id} value={workspace.id}>
                  {workspace.name}
                </option>
              ))}
            </select>
          </label>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsDragging(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              addFiles(e.dataTransfer.files);
            }}
          >
            <input
              id="file-upload"
              type="file"
              multiple
              accept={UPLOAD_ACCEPT}
              onChange={(e) => {
                if (e.target.files) addFiles(e.target.files);
                e.target.value = "";
              }}
              className="peer sr-only"
            />
            <label
              htmlFor="file-upload"
              className={cn(
                "block border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500",
                isDragging
                  ? "border-blue-400 bg-blue-50/50"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
              )}
            >
              <span
                className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4",
                  isDragging ? "bg-blue-100" : "bg-slate-100"
                )}
              >
                <Upload size={22} className={isDragging ? "text-blue-500" : "text-slate-400"} />
              </span>
              <span className="block text-[14px] font-medium text-slate-700">
                {isDragging ? "Drop files here" : "Click to upload or drag and drop"}
              </span>
              <span className="block text-[12px] text-slate-500 mt-1">PDF, TXT, Markdown — up to 20 MB per file</span>
            </label>
          </div>
        </>
      )}

      {files.length === 0 && workspaces.data && workspaces.data.length > 0 && (
        <p className="text-center text-[13px] text-slate-500">No files selected yet.</p>
      )}

      {files.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/80">
          <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-100">
            <h2 className="text-[13px] font-semibold text-slate-900">Files ({files.length})</h2>
            <div className="flex items-center gap-2">
              {successCount > 0 && <span className="text-[12px] text-emerald-700">{successCount} uploaded</span>}
              {(pending.length > 0 || isUploading) && (
                <button
                  type="button"
                  onClick={() => upload(pending)}
                  disabled={isUploading || !workspaceId}
                  className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-blue-600 text-white text-[12.5px] font-medium hover:bg-blue-700 transition-colors disabled:opacity-60"
                >
                  {isUploading ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                  {isUploading ? "Uploading..." : `Upload ${pending.length} ${pending.length === 1 ? "file" : "files"}`}
                </button>
              )}
            </div>
          </div>

          <ul className="divide-y divide-slate-50">
            {files.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-5 py-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <FileText size={16} className="text-slate-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-slate-700 truncate">{item.file.name}</span>
                    <span className="text-[11px] text-slate-500 flex-shrink-0">{formatFileSize(item.file.size)}</span>
                  </div>
                  {item.status === "queued" && <p className="text-[11px] text-slate-500 mt-0.5">Waiting...</p>}
                  {item.status === "uploading" && (
                    <div className="mt-1.5">
                      <div
                        role="progressbar"
                        aria-label={`Uploading ${item.file.name}`}
                        className="w-full h-1 rounded-full bg-blue-500 animate-pulse"
                      />
                      <p className="text-[11px] text-blue-600 mt-1">Uploading and indexing...</p>
                    </div>
                  )}
                  {item.error && (
                    <p role="alert" className="text-[12px] text-red-700 mt-0.5">{item.error}</p>
                  )}
                  {item.mayBeSaved && (
                    <p className="text-[12px] text-slate-600 mt-0.5">
                      A failed entry may have been saved.{" "}
                      <Link href="/documents?status=failed" className="underline">
                        Check failed documents
                      </Link>{" "}
                      before retrying.
                    </p>
                  )}
                  {item.documentId && (
                    <Link href={`/documents/${item.documentId}`} className="text-[12px] text-blue-600 underline">
                      View document
                    </Link>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {item.status === "success" && (
                    <CheckCircle2 size={16} role="img" aria-label="Uploaded" className="text-emerald-500" />
                  )}
                  {(item.status === "error" || item.status === "invalid") && (
                    <AlertCircle size={16} aria-hidden="true" className="text-red-500" />
                  )}
                  {item.status === "error" && (
                    <button
                      type="button"
                      onClick={() => upload([item])}
                      disabled={isUploading || !workspaceId}
                      aria-label={`Retry ${item.file.name}`}
                      className="h-7 px-2 rounded-md text-[12px] font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-60"
                    >
                      Retry
                    </button>
                  )}
                  {item.status !== "queued" && item.status !== "uploading" && (
                    <button
                      type="button"
                      aria-label={`Remove ${item.file.name} from the list`}
                      onClick={() => setFiles((previous) => previous.filter((f) => f.id !== item.id))}
                      className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
