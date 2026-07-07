"use client";

import React, { useState } from "react";
import { Search, Loader2 } from "lucide-react";
import { searchDocuments } from "@/services/api";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setHasSearched(true);
    try {
      const response = await searchDocuments(query, "semantic" as any);
      setResults(response.results);
    } catch (e) {
      console.error(e);
      alert("Failed to search. Ensure backend and Pinecone are running.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-[#2B3674] tracking-tight">
          Search
        </h1>
        <p className="text-sm text-[#A3AED0] mt-0.5">
          Semantic vector search across all embedded documents in Pinecone
        </p>
      </div>

      <form onSubmit={handleSearch} className="relative">
        <Search
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What are the key innovations in..."
          className="w-full h-12 pl-12 pr-28 rounded-xl border border-slate-200 bg-white text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#4318FF] focus:ring-2 focus:ring-[#F4F7FE] transition-all shadow-sm"
        />
        <button
          type="submit"
          disabled={!query.trim() || isSearching}
          className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 h-8 px-4 rounded-lg bg-[#4318FF] text-white text-[13px] font-medium hover:bg-[#3412cb] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isSearching ? <Loader2 size={13} className="animate-spin" /> : "Search"}
        </button>
      </form>

      {hasSearched && !isSearching && results.length === 0 && (
         <div className="text-center text-[#A3AED0] py-12">No results found for your query.</div>
      )}

      <div className="space-y-4">
        {results.map((result, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-[#E9EDF7] shadow-sm">
            <div className="text-sm font-bold text-[#4318FF] mb-2">Confidence Score: {(result.relevanceScore * 100).toFixed(2)}%</div>
            <p className="text-sm text-[#2B3674]">{result.chunkContent}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
