"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Loader2 } from "lucide-react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/states";
import { useApi } from "@/hooks/use-api";
import { formatPercent } from "@/lib/utils";
import { searchDocuments } from "@/services/api";

function SearchContent() {
  const router = useRouter();
  const q = useSearchParams().get("q")?.trim() ?? "";
  const [draft, setDraft] = useState({ q, text: q });
  if (draft.q !== q) setDraft({ q, text: q });

  const { data, error, isLoading, reload } = useApi(
    () => (q ? searchDocuments(q) : Promise.resolve(null)),
    q,
  );
  const isSearching = Boolean(q) && isLoading;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const next = draft.text.trim();
    if (!next || isSearching) return;
    if (next === q) reload();
    else router.push(`/search?q=${encodeURIComponent(next)}`, { scroll: false });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-[#2B3674] tracking-tight">
          Search
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Semantic search across your indexed documents
        </p>
      </div>

      <form onSubmit={handleSearch} role="search" className="relative">
        <label htmlFor="search-query" className="sr-only">
          Search your documents
        </label>
        <Search
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          id="search-query"
          type="text"
          maxLength={500}
          value={draft.text}
          onChange={(e) => setDraft({ q, text: e.target.value })}
          placeholder="What are the key innovations in..."
          className="w-full h-12 pl-12 pr-28 rounded-xl border border-slate-200 bg-white text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#4318FF] focus:ring-2 focus:ring-[#F4F7FE] transition-all shadow-sm"
        />
        <button
          type="submit"
          disabled={!draft.text.trim() || isSearching}
          className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 h-8 px-4 rounded-lg bg-[#4318FF] text-white text-[13px] font-medium hover:bg-[#3412cb] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isSearching ? (
            <Loader2 size={13} className="animate-spin" aria-label="Searching" />
          ) : (
            "Search"
          )}
        </button>
      </form>

      {!q ? (
        <EmptyState title="Search your documents">
          Enter a question or phrase to find matching passages.
        </EmptyState>
      ) : isLoading ? (
        <LoadingState label="Searching" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : data?.results.length === 0 ? (
        <EmptyState title="No results found">
          Try different wording, or check that your documents have finished indexing.
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {data?.results.map((result) => (
            <li key={result.id}>
              <Link
                href={`/documents/${encodeURIComponent(result.documentId)}`}
                className="block bg-white p-5 rounded-xl border border-[#E9EDF7] shadow-sm hover:border-[#4318FF] transition-colors"
              >
                <div className="flex items-center justify-between gap-4 mb-2">
                  <h2 className="min-w-0 truncate text-sm font-bold text-[#4318FF]">
                    {result.documentName}
                  </h2>
                  <span className="flex-shrink-0 text-xs font-medium text-slate-500">
                    {formatPercent(result.relevanceScore, 0)} match
                  </span>
                </div>
                <p className="text-sm text-[#2B3674] whitespace-pre-wrap break-words">
                  {result.chunkContent}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading search" />}>
      <SearchContent />
    </Suspense>
  );
}
