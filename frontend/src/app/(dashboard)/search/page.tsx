"use client";

import React, { useState } from "react";
import {
  Search as SearchIcon,
  FileText,
  Sparkles,
  Type,
  Blend,
  Clock,
  ArrowRight,
} from "lucide-react";
import { mockSearchResults } from "@/services/mock-data";
import { cn, formatPercent, getDocTypeLabel } from "@/lib/utils";
import type { SearchMode, SearchResult } from "@/types";

const searchModes: { id: SearchMode; label: string; icon: React.ElementType; description: string }[] = [
  { id: "semantic", label: "Semantic", icon: Sparkles, description: "AI-powered meaning-based search" },
  { id: "keyword", label: "Keyword", icon: Type, description: "Exact text matching" },
  { id: "hybrid", label: "Hybrid", icon: Blend, description: "Combined semantic + keyword" },
];

function SearchResultCard({ result }: { result: SearchResult }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 hover:border-slate-300 transition-colors group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
            <span className="text-[9px] font-bold text-slate-400 uppercase">
              {result.documentType}
            </span>
          </div>
          <div>
            <a
              href={`/documents/${result.documentId}`}
              className="text-[13px] font-medium text-slate-800 hover:text-blue-600 transition-colors"
            >
              {result.documentName}
            </a>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[11px] text-slate-400">
                {getDocTypeLabel(result.documentType)}
              </span>
              {result.pageNumber && (
                <>
                  <span className="text-slate-200">·</span>
                  <span className="text-[11px] text-slate-400">
                    Page {result.pageNumber}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Relevance Score */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full",
                result.relevanceScore >= 0.9
                  ? "bg-emerald-500"
                  : result.relevanceScore >= 0.8
                  ? "bg-blue-500"
                  : result.relevanceScore >= 0.7
                  ? "bg-amber-400"
                  : "bg-slate-300"
              )}
              style={{ width: `${result.relevanceScore * 100}%` }}
            />
          </div>
          <span className="text-[12px] font-medium text-slate-600 tabular-nums">
            {formatPercent(result.relevanceScore, 0)}
          </span>
        </div>
      </div>

      {/* Highlighted Content */}
      <div
        className="text-[13px] text-slate-600 leading-relaxed mb-3"
        dangerouslySetInnerHTML={{ __html: result.highlightedText }}
      />

      {/* Retrieval Reasoning */}
      <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
        <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1">
          Match Reasoning
        </div>
        <p className="text-[12px] text-slate-500 leading-relaxed">
          {result.reason}
        </p>
      </div>
    </div>
  );
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<SearchMode>("semantic");
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setHasSearched(true);

    // Simulate search delay
    await new Promise((r) => setTimeout(r, 600));

    setResults(mockSearchResults);
    setIsSearching(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
          Search
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Search across all documents using semantic, keyword, or hybrid modes
        </p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="space-y-3">
        <div className="relative">
          <SearchIcon
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What are the key innovations in transformer architectures?"
            className="w-full h-12 pl-12 pr-28 rounded-xl border border-slate-200 bg-white text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 transition-all shadow-sm"
          />
          <button
            type="submit"
            disabled={!query.trim() || isSearching}
            className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 h-8 px-4 rounded-lg bg-slate-900 text-white text-[13px] font-medium hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {isSearching ? "Searching..." : "Search"}
            {!isSearching && <ArrowRight size={13} />}
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex items-center gap-1.5">
          {searchModes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={cn(
                "inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-[12.5px] font-medium transition-all",
                mode === m.id
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              )}
            >
              <m.icon size={13} />
              {m.label}
            </button>
          ))}
          <span className="text-[11px] text-slate-400 ml-2">
            {searchModes.find((m) => m.id === mode)?.description}
          </span>
        </div>
      </form>

      {/* Results */}
      {hasSearched && (
        <div className="space-y-4">
          {/* Results Header */}
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-slate-500">
              {isSearching
                ? "Searching..."
                : `${results.length} results found`}
            </span>
            {!isSearching && results.length > 0 && (
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Clock size={11} />
                342ms
              </span>
            )}
          </div>

          {/* Skeleton Loading */}
          {isSearching && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl border border-slate-200/80 p-5"
                >
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="w-8 h-8 rounded-lg skeleton" />
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-48 skeleton" />
                      <div className="h-2.5 w-24 skeleton" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-3 w-full skeleton" />
                    <div className="h-3 w-4/5 skeleton" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Results List */}
          {!isSearching && (
            <div className="space-y-3">
              {results.map((result) => (
                <SearchResultCard key={result.id} result={result} />
              ))}
            </div>
          )}

          {/* No Results */}
          {!isSearching && results.length === 0 && (
            <div className="text-center py-16 bg-white rounded-xl border border-slate-200/80">
              <SearchIcon size={32} className="text-slate-300 mx-auto mb-3" />
              <h3 className="text-[14px] font-medium text-slate-500 mb-1">
                No results found
              </h3>
              <p className="text-[13px] text-slate-400">
                Try adjusting your search query or switching search modes
              </p>
            </div>
          )}
        </div>
      )}

      {/* Initial State */}
      {!hasSearched && (
        <div className="text-center py-20">
          <SearchIcon size={40} className="text-slate-200 mx-auto mb-4" />
          <h3 className="text-[15px] font-medium text-slate-400 mb-1">
            Start searching
          </h3>
          <p className="text-[13px] text-slate-400 max-w-md mx-auto">
            Enter a question or topic to search across all your documents. 
            Results include relevance scores and retrieval reasoning.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {[
              "Transformer architecture innovations",
              "GDPR compliance requirements",
              "RAG pipeline optimization",
            ].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => {
                  setQuery(suggestion);
                  // trigger search after state update
                  setTimeout(() => {
                    setHasSearched(true);
                    setIsSearching(true);
                    setTimeout(() => {
                      setResults(mockSearchResults);
                      setIsSearching(false);
                    }, 600);
                  }, 0);
                }}
                className="text-[12px] text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-lg hover:border-slate-300 hover:bg-slate-50 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
