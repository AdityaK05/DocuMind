"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Upload, Search, Filter, Eye, Trash2, ChevronUp, ChevronDown, X } from "lucide-react";
import { DeleteDocumentsDialog } from "@/components/documents/delete-documents-dialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/states";
import { useApi } from "@/hooks/use-api";
import { cn, formatRelativeTime, getDocTypeLabel, getStatusColor } from "@/lib/utils";
import { getDocuments } from "@/services/api";
import type { Document } from "@/types";

const TYPES = ["pdf", "txt", "md"] as const;
const STATUSES = ["indexed", "processing", "pending", "failed"] as const;
const COLUMNS = [
  { key: "name", label: "Name", align: "left" },
  { key: "type", label: "Type", align: "left" },
  { key: "pages", label: "Pages", align: "right" },
  { key: "createdAt", label: "Upload Date", align: "left" },
  { key: "status", label: "Status", align: "left" },
] as const;
type SortKey = (typeof COLUMNS)[number]["key"];

function compare(a: Document, b: Document, key: SortKey) {
  if (key === "pages") return a.pages - b.pages;
  if (key === "createdAt") return Date.parse(a.createdAt) - Date.parse(b.createdAt);
  return a[key].localeCompare(b[key]);
}

function setParams(changes: Record<string, string | null>) {
  const next = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(changes)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  const query = next.toString();
  window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
}

const checkboxClass = "w-4 h-4 rounded border-slate-300 text-blue-500 focus:ring-blue-200";

function DocumentsView() {
  const params = useSearchParams();
  const { data: documents, error, reload } = useApi(getDocuments);

  const searchQuery = params.get("q") ?? "";
  const typeFilter = TYPES.find((type) => type === params.get("type"));
  const statusFilter = STATUSES.find((status) => status === params.get("status"));
  const sortKey: SortKey = COLUMNS.find((column) => column.key === params.get("sort"))?.key ?? "createdAt";
  const sortDir = params.get("dir") === "asc" ? "asc" : "desc";
  const filterCount = (typeFilter ? 1 : 0) + (statusFilter ? 1 : 0);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(filterCount > 0);
  const [targets, setTargets] = useState<Document[]>([]);
  const searchRef = useRef<HTMLInputElement>(null);

  // The input is uncontrolled so URL updates cannot move the caret; this covers outside navigation.
  useEffect(() => {
    const input = searchRef.current;
    if (input && document.activeElement !== input) input.value = searchQuery;
  }, [searchQuery]);

  const q = searchQuery.trim().toLowerCase();
  const filteredDocs = (documents ?? [])
    .filter(
      (d) =>
        (!q || d.name.toLowerCase().includes(q) || d.tags.some((t) => t.toLowerCase().includes(q))) &&
        (!typeFilter || d.type === typeFilter) &&
        (!statusFilter || d.status === statusFilter)
    )
    .sort((a, b) => (sortDir === "asc" ? compare(a, b, sortKey) : -compare(a, b, sortKey)));
  const selected = filteredDocs.filter((d) => selectedIds.has(d.id));
  const allSelected = filteredDocs.length > 0 && selected.length === filteredDocs.length;

  function handleSort(key: SortKey) {
    const nextDir = sortKey === key && sortDir === "desc" ? "asc" : "desc";
    setParams({ sort: key === "createdAt" ? null : key, dir: nextDir === "desc" ? null : nextDir });
  }

  function toggleSelect(id: string) {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleDeleted(ids: string[]) {
    if (!ids.length) return;
    setTargets((previous) => previous.filter((d) => !ids.includes(d.id)));
    setSelectedIds((previous) => new Set([...previous].filter((id) => !ids.includes(id))));
    reload();
  }

  function clearAll() {
    if (searchRef.current) searchRef.current.value = "";
    setParams({ q: null, type: null, status: null });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">Documents</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {documents
              ? `${documents.length} ${documents.length === 1 ? "document" : "documents"} across all workspaces`
              : "All workspaces"}
          </p>
        </div>
        <Link
          href="/documents/upload"
          className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-slate-900 text-white text-[13px] font-medium hover:bg-slate-800 transition-colors"
        >
          <Upload size={14} strokeWidth={2} />
          Upload
        </Link>
      </div>

      {error && <ErrorState message={error} onRetry={reload} />}
      {!documents && !error && <LoadingState label="Loading documents" rows={4} />}
      {documents?.length === 0 && (
        <EmptyState title="No documents yet">
          <Link href="/documents/upload" className="font-semibold text-primary underline">
            Upload your first document
          </Link>
        </EmptyState>
      )}

      {documents && documents.length > 0 && (
        <div className="min-w-0 bg-white rounded-xl border border-slate-200/80">
          <div className="flex flex-wrap items-center gap-3 p-3 border-b border-slate-100">
            <div className="relative flex-1 min-w-48 max-w-sm">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchRef}
                type="search"
                aria-label="Search documents by name or tag"
                placeholder="Search documents..."
                defaultValue={searchQuery}
                onChange={(e) => setParams({ q: e.target.value || null })}
                className="w-full h-8 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50/50 text-[13px] text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-300 focus:ring-1 focus:ring-blue-200 transition-all"
              />
            </div>

            <button
              type="button"
              aria-expanded={showFilters}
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
              {filterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-blue-500 text-white text-[10px] flex items-center justify-center">
                  {filterCount}
                </span>
              )}
            </button>

            {selected.length > 0 && (
              <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
                <span role="status" className="text-[12px] text-slate-500">{selected.length} selected</span>
                <button
                  type="button"
                  onClick={() => setTargets(selected)}
                  className="h-7 px-2.5 rounded-md text-[12px] text-red-600 hover:bg-red-50 transition-colors"
                >
                  Delete
                </button>
                <button
                  type="button"
                  aria-label="Clear selection"
                  onClick={() => setSelectedIds(new Set())}
                  className="h-7 px-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          {showFilters && (
            <div className="flex flex-wrap items-center gap-3 px-3 py-2.5 border-b border-slate-100 bg-slate-50/30">
              <label className="flex items-center gap-2 text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Type
                <select
                  value={typeFilter ?? "all"}
                  onChange={(e) => setParams({ type: e.target.value === "all" ? null : e.target.value })}
                  className="h-7 px-2 rounded-md border border-slate-200 bg-white text-[12px] normal-case text-slate-600"
                >
                  <option value="all">All Types</option>
                  {TYPES.map((type) => (
                    <option key={type} value={type}>{getDocTypeLabel(type)}</option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Status
                <select
                  value={statusFilter ?? "all"}
                  onChange={(e) => setParams({ status: e.target.value === "all" ? null : e.target.value })}
                  className="h-7 px-2 rounded-md border border-slate-200 bg-white text-[12px] normal-case text-slate-600"
                >
                  <option value="all">All Status</option>
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              {filterCount > 0 && (
                <button
                  type="button"
                  onClick={() => setParams({ type: null, status: null })}
                  className="text-[12px] text-blue-600 hover:text-blue-700 ml-1"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {filteredDocs.length === 0 ? (
            <div className="p-4">
              <EmptyState title="No documents match">
                <button type="button" onClick={clearAll} className="min-h-11 font-semibold text-primary underline">
                  Clear search and filters
                </button>
              </EmptyState>
            </div>
          ) : (
            <>
              <div className="relative overflow-x-auto">
                <table aria-label="Documents" className="w-full min-w-[640px]">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th scope="col" className="w-10 px-3 py-3">
                        <input
                          type="checkbox"
                          aria-label="Select all shown documents"
                          ref={(input) => {
                            if (input) input.indeterminate = selected.length > 0 && !allSelected;
                          }}
                          checked={allSelected}
                          onChange={() => setSelectedIds(new Set(allSelected ? [] : filteredDocs.map((d) => d.id)))}
                          className={checkboxClass}
                        />
                      </th>
                      {COLUMNS.map((column) => {
                        const active = sortKey === column.key;
                        const Icon = active && sortDir === "asc" ? ChevronUp : ChevronDown;
                        return (
                          <th
                            key={column.key}
                            scope="col"
                            aria-sort={active ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                            className={cn("px-3 py-2", column.align === "right" ? "text-right" : "text-left")}
                          >
                            <button
                              type="button"
                              onClick={() => handleSort(column.key)}
                              className="group inline-flex items-center gap-1 py-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-700"
                            >
                              {column.label}
                              <Icon
                                size={12}
                                aria-hidden="true"
                                className={cn(!active && "opacity-0 group-hover:opacity-50 group-focus-visible:opacity-50")}
                              />
                            </button>
                          </th>
                        );
                      })}
                      <th scope="col" className="w-20 px-3 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredDocs.map((doc) => (
                      <tr
                        key={doc.id}
                        className={cn(
                          "hover:bg-slate-50/60 transition-colors",
                          selectedIds.has(doc.id) && "bg-blue-50/30"
                        )}
                      >
                        <td className="px-3 py-3 text-center">
                          <input
                            type="checkbox"
                            aria-label={`Select ${doc.name}`}
                            checked={selectedIds.has(doc.id)}
                            onChange={() => toggleSelect(doc.id)}
                            className={checkboxClass}
                          />
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2.5">
                            <div aria-hidden="true" className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                              <span className="text-[9px] font-bold text-slate-400 uppercase">{doc.type}</span>
                            </div>
                            <div className="min-w-0 max-w-64">
                              <Link
                                href={`/documents/${doc.id}`}
                                title={doc.name}
                                className="text-[13px] font-medium text-slate-800 hover:text-blue-600 truncate block transition-colors"
                              >
                                {doc.name}
                              </Link>
                              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                {doc.tags.slice(0, 3).map((tag) => (
                                  <span key={tag} className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-[12px] text-slate-500 font-medium">{getDocTypeLabel(doc.type)}</td>
                        <td className="px-3 py-3 text-right text-[13px] text-slate-600 tabular-nums">
                          {doc.pages > 0 ? doc.pages : "—"}
                        </td>
                        <td className="px-3 py-3 text-[12px] text-slate-500 whitespace-nowrap">
                          {formatRelativeTime(doc.createdAt)}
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
                        <td className="px-3 py-3">
                          <div className="flex justify-end gap-1">
                            <Link
                              href={`/documents/${doc.id}`}
                              aria-label={`View ${doc.name}`}
                              className="w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                            >
                              <Eye size={14} />
                            </Link>
                            <button
                              type="button"
                              aria-label={`Delete ${doc.name}`}
                              onClick={() => setTargets([doc])}
                              className="w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 border-t border-slate-100 text-[12px] text-slate-500">
                Showing {filteredDocs.length} of {documents.length} documents
              </div>
            </>
          )}
        </div>
      )}

      <DeleteDocumentsDialog targets={targets} onClose={() => setTargets([])} onDeleted={handleDeleted} />
    </div>
  );
}

export default function DocumentsPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading documents" rows={4} />}>
      <DocumentsView />
    </Suspense>
  );
}
