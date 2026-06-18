"use client";

import React, { useState, useCallback } from "react";
import { Upload, FileText, X, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { cn, formatFileSize } from "@/lib/utils";
import toast from "react-hot-toast";

interface UploadFile {
  id: string;
  file: File;
  status: "pending" | "uploading" | "success" | "error";
  progress: number;
  error?: string;
}

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/markdown",
];

const ACCEPTED_EXTENSIONS = [".pdf", ".docx", ".txt", ".pptx", ".md"];
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

export default function UploadPage() {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const validateFile = (file: File): string | null => {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      return `Unsupported file type: ${ext}`;
    }
    if (file.size > MAX_FILE_SIZE) {
      return `File too large: ${formatFileSize(file.size)} (max ${formatFileSize(MAX_FILE_SIZE)})`;
    }
    return null;
  };

  const addFiles = useCallback(
    (newFiles: FileList | File[]) => {
      const fileArray = Array.from(newFiles);
      const uploadFiles: UploadFile[] = [];

      for (const file of fileArray) {
        const error = validateFile(file);
        uploadFiles.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          file,
          status: error ? "error" : "pending",
          progress: 0,
          error: error || undefined,
        });
      }

      setFiles((prev) => [...prev, ...uploadFiles]);
    },
    []
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const simulateUpload = async () => {
    const pendingFiles = files.filter((f) => f.status === "pending");
    if (pendingFiles.length === 0) return;

    for (const uf of pendingFiles) {
      setFiles((prev) =>
        prev.map((f) => (f.id === uf.id ? { ...f, status: "uploading" as const, progress: 0 } : f))
      );

      // Simulate upload progress
      for (let progress = 0; progress <= 100; progress += 10) {
        await new Promise((r) => setTimeout(r, 150));
        setFiles((prev) =>
          prev.map((f) => (f.id === uf.id ? { ...f, progress } : f))
        );
      }

      setFiles((prev) =>
        prev.map((f) =>
          f.id === uf.id ? { ...f, status: "success" as const, progress: 100 } : f
        )
      );
    }

    toast.success(`${pendingFiles.length} file(s) uploaded successfully`);
  };

  const pendingCount = files.filter((f) => f.status === "pending").length;
  const successCount = files.filter((f) => f.status === "success").length;

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <a
          href="/documents"
          className="inline-flex items-center gap-1 text-[13px] text-slate-400 hover:text-slate-600 mb-3 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Documents
        </a>
        <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
          Upload Documents
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Upload PDF, DOCX, TXT, PPTX, or Markdown files to begin processing
        </p>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer",
          isDragging
            ? "border-blue-400 bg-blue-50/50"
            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
        )}
        onClick={() => {
          const input = document.createElement("input");
          input.type = "file";
          input.multiple = true;
          input.accept = ACCEPTED_EXTENSIONS.join(",");
          input.onchange = (e) => {
            const target = e.target as HTMLInputElement;
            if (target.files) addFiles(target.files);
          };
          input.click();
        }}
      >
        <div
          className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4",
            isDragging ? "bg-blue-100" : "bg-slate-100"
          )}
        >
          <Upload
            size={22}
            className={isDragging ? "text-blue-500" : "text-slate-400"}
          />
        </div>
        <p className="text-[14px] font-medium text-slate-700">
          {isDragging ? "Drop files here" : "Click to upload or drag and drop"}
        </p>
        <p className="text-[12px] text-slate-400 mt-1">
          PDF, DOCX, TXT, PPTX, Markdown — up to 100MB per file
        </p>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/80">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <h2 className="text-[13px] font-semibold text-slate-900">
              Files ({files.length})
            </h2>
            <div className="flex items-center gap-2">
              {successCount > 0 && (
                <span className="text-[12px] text-emerald-600">
                  {successCount} uploaded
                </span>
              )}
              {pendingCount > 0 && (
                <button
                  onClick={simulateUpload}
                  className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-blue-500 text-white text-[12.5px] font-medium hover:bg-blue-600 transition-colors"
                >
                  <Upload size={13} />
                  Upload {pendingCount} file{pendingCount !== 1 ? "s" : ""}
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-slate-50">
            {files.map((uf) => (
              <div key={uf.id} className="flex items-center gap-3 px-5 py-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <FileText size={16} className="text-slate-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-slate-700 truncate">
                      {uf.file.name}
                    </span>
                    <span className="text-[11px] text-slate-400 flex-shrink-0">
                      {formatFileSize(uf.file.size)}
                    </span>
                  </div>
                  {uf.status === "uploading" && (
                    <div className="mt-1.5">
                      <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full transition-all duration-300"
                          style={{ width: `${uf.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                  {uf.error && (
                    <p className="text-[11px] text-red-500 mt-0.5">{uf.error}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {uf.status === "success" && (
                    <CheckCircle2 size={16} className="text-emerald-500" />
                  )}
                  {uf.status === "error" && (
                    <AlertCircle size={16} className="text-red-400" />
                  )}
                  {uf.status === "uploading" && (
                    <span className="text-[11px] text-blue-500 tabular-nums font-medium">
                      {uf.progress}%
                    </span>
                  )}
                  {(uf.status === "pending" || uf.status === "error") && (
                    <button
                      onClick={() => removeFile(uf.id)}
                      className="w-7 h-7 rounded-md flex items-center justify-center text-slate-300 hover:text-slate-500 hover:bg-slate-100 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
