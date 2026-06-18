"use client";

import React, { useState, useMemo } from "react";
import {
  FileText,
  Upload,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  RefreshCw,
  Trash2,
  GitCompareArrows,
  FileBarChart,
  ChevronUp,
  ChevronDown,
  X,
} from "lucide-react";
import { mockDocuments, mockWorkspaces } from "@/services/mock-data";
import {
  cn,
  formatFileSize,
  formatRelativeTime,
  getDocTypeLabel,
  getStatusColor,
  formatPercent,
} from "@/lib/utils";
import type { Document, DocumentType, DocumentStatus } from "@/types";

type SortKey = "name" | "type" | "pages" | "createdAt" | "status" | "confidenceScore";
type SortDir = "asc" | "desc";

export default function DocumentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<DocumentType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | "all">("all");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selectedDocs, setSelectedDocs] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);

  const filteredDocs = useMemo(() => {
    let docs = [...mockDocuments];

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      docs = docs.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Type filter
    if (typeFilter !== "all") {
      docs = docs.filter((d) => d.type === typeFilter);
    }

    // Status filter
    if (statusFilter !== "all") {
      docs = docs.filter((d) => d.status === statusFilter);
    }

    // Sort
    docs.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "name":
          cmp = a.name.localeCompare(b.name);
          break;
        case "type":
          cmp = a.type.localeCompare(b.type);
          break;
        case "pages":
          cmp = a.pages - b.pages;
          break;
        case "createdAt":
          cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case "status":
          cmp = a.status.localeCompare(b.status);
          break;
        case "confidenceScore":
          cmp = (a.confidenceScore ?? 0) - (b.confidenceScore ?? 0);
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return docs;
  }, [searchQuery, typeFilter, statusFilter, sortKey, sortDir]);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  function toggleSelect(id: string) {
    setSelectedDocs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (selectedDocs.size === filteredDocs.length) {
      setSelectedDocs(new Set());
    } else {
      setSelectedDocs(new Set(filteredDocs.map((d) => d.id)));
    }
  }

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) return <ChevronUp size={12} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />;
    return sortDir === "asc" ? (
      <ChevronUp size={12} className="text-slate-600" />
    ) : (
      <ChevronDown size={12} className="text-slate-600" />
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
            Documents
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {filteredDocs.length} documents across all workspaces
          </p>
        </div>
        <a
          href="/documents/upload"
          className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-slate-900 text-white text-[13px] font-medium hover:bg-slate-800 transition-colors"
        >
          <Upload size={14} strokeWidth={2} />
          Upload
        </a>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200/80">
        <div className="flex items-center gap-3 p-3 border-b border-slate-100">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50/50 text-[13px] text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-300 focus:ring-1 focus:ring-blue-200 transition-all"
            />
          </div>

          {/* Filter Toggles */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border text-[12.5px] font-medium transition-colors",
              showFilters
                ? "border-blue-200 bg-blue-50 text-blue-600"
                : "border-slate-200 text-slate-500 hover:bg-slate-50"
            )}
          >
            <Filter size={13} />
            Filters
            {(typeFilter !== "all" || statusFilter !== "all") && (
              <span className="w-4 h-4 rounded-full bg-blue-500 text-white text-[10px] flex items-center justify-center">
                {(typeFilter !== "all" ? 1 : 0) + (statusFilter !== "all" ? 1 : 0)}
              </span>
            )}
          </button>

          {/* Bulk Actions */}
          {selectedDocs.size > 0 && (
            <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
              <span className="text-[12px] text-slate-500">
                {selectedDocs.size} selected
              </span>
              <button className="h-7 px-2.5 rounded-md text-[12px] text-red-600 hover:bg-red-50 transition-colors">
                Delete
              </button>
              <button
                onClick={() => setSelectedDocs(new Set())}
                className="h-7 px-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Filter Row */}
        {showFilters && (
          <div className="flex items-center gap-3 px-3 py-2.5 border-b border-slate-100 bg-slate-50/30">
            <div className="flex items-center gap-2">
              <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                Type
              </label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as DocumentType | "all")}
                className="h-7 px-2 rounded-md border border-slate-200 bg-white text-[12px] text-slate-600 focus:outline-none focus:border-blue-300"
              >
                <option value="all">All Types</option>
                <option value="pdf">PDF</option>
                <option value="docx">DOCX</option>
                <option value="txt">TXT</option>
                <option value="pptx">PPTX</option>
                <option value="md">Markdown</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as DocumentStatus | "all")}
                className="h-7 px-2 rounded-md border border-slate-200 bg-white text-[12px] text-slate-600 focus:outline-none focus:border-blue-300"
              >
                <option value="all">All Status</option>
                <option value="indexed">Indexed</option>
                <option value="processing">Processing</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>
            {(typeFilter !== "all" || statusFilter !== "all") && (
              <button
                onClick={() => {
                  setTypeFilter("all");
                  setStatusFilter("all");
                }}
                className="text-[12px] text-blue-500 hover:text-blue-600 ml-1"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="w-10 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={selectedDocs.size === filteredDocs.length && filteredDocs.length > 0}
                    onChange={toggleSelectAll}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-blue-500 focus:ring-blue-200"
                  />
                </th>
                {[
                  { key: "name" as SortKey, label: "Name", align: "left" },
                  { key: "type" as SortKey, label: "Type", align: "left" },
                  { key: "pages" as SortKey, label: "Pages", align: "right" },
                  { key: "createdAt" as SortKey, label: "Upload Date", align: "left" },
                  { key: "status" as SortKey, label: "Status", align: "left" },
                  { key: "confidenceScore" as SortKey, label: "Confidence", align: "right" },
                ].map((col) => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    className={cn(
                      "px-3 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-600 transition-colors group select-none",
                      col.align === "right" ? "text-right" : "text-left"
                    )}
                  >
                    <div
                      className={cn(
                        "flex items-center gap-1",
                        col.align === "right" && "justify-end"
                      )}
                    >
                      {col.label}
                      <SortIcon column={col.key} />
                    </div>
                  </th>
                ))}
                <th className="w-12 px-3 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredDocs.map((doc) => (
                <tr
                  key={doc.id}
                  className={cn(
                    "hover:bg-slate-50/60 transition-colors",
                    selectedDocs.has(doc.id) && "bg-blue-50/30"
                  )}
                >
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      checked={selectedDocs.has(doc.id)}
                      onChange={() => toggleSelect(doc.id)}
                      className="w-3.5 h-3.5 rounded border-slate-300 text-blue-500 focus:ring-blue-200"
                    />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-[9px] font-bold text-slate-400 uppercase">
                          {doc.type}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <a
                          href={`/documents/${doc.id}`}
                          className="text-[13px] font-medium text-slate-800 hover:text-blue-600 truncate block transition-colors"
                        >
                          {doc.name}
                        </a>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {doc.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-[12px] text-slate-500 font-medium">
                      {getDocTypeLabel(doc.type)}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <span className="text-[13px] text-slate-600 tabular-nums">
                      {doc.pages}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-[12px] text-slate-500">
                      {formatRelativeTime(doc.createdAt)}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={cn(
                        "text-[11px] font-medium px-2 py-0.5 rounded-full border capitalize",
                        getStatusColor(doc.status)
                      )}
                    >
                      {doc.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    {doc.confidenceScore != null ? (
                      <div className="flex items-center gap-2 justify-end">
                        <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              doc.confidenceScore >= 0.9
                                ? "bg-emerald-500"
                                : doc.confidenceScore >= 0.8
                                ? "bg-amber-400"
                                : "bg-red-400"
                            )}
                            style={{ width: `${doc.confidenceScore * 100}%` }}
                          />
                        </div>
                        <span className="text-[12px] text-slate-500 tabular-nums">
                          {formatPercent(doc.confidenceScore, 0)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[12px] text-slate-300">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <button className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                      <MoreHorizontal size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredDocs.length === 0 && (
          <div className="text-center py-16">
            <FileText size={32} className="text-slate-300 mx-auto mb-3" />
            <h3 className="text-[14px] font-medium text-slate-500 mb-1">
              No documents found
            </h3>
            <p className="text-[13px] text-slate-400">
              {searchQuery
                ? `No results for "${searchQuery}". Try adjusting your search.`
                : "Upload your first document to get started."}
            </p>
          </div>
        )}

        {/* Pagination */}
        {filteredDocs.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <span className="text-[12px] text-slate-400">
              Showing {filteredDocs.length} of {mockDocuments.length} documents
            </span>
            <div className="flex items-center gap-1">
              <button className="h-7 px-2.5 rounded-md text-[12px] text-slate-500 bg-slate-100 font-medium">
                1
              </button>
              <button className="h-7 px-2.5 rounded-md text-[12px] text-slate-400 hover:bg-slate-50 transition-colors">
                2
              </button>
              <button className="h-7 px-2.5 rounded-md text-[12px] text-slate-400 hover:bg-slate-50 transition-colors">
                3
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
