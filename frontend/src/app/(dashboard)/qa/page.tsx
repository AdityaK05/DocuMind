"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MessageSquareText,
  Send,
  Clock,
  FileText,
  BookOpen,
  ChevronRight,
} from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { useApi } from "@/hooks/use-api";
import { askQuestion, getQuestionHistory } from "@/services/api";
import { cn, formatPercent, formatDuration, formatRelativeTime } from "@/lib/utils";
import type { QAQuery, Citation } from "@/types";

function CitationCard({ citation, index }: { citation: Citation; index: number }) {
  return (
    <Link
      href={`/documents/${encodeURIComponent(citation.documentId)}`}
      className="block border border-slate-200/80 rounded-lg p-3 hover:border-blue-200 hover:bg-blue-50/20 transition-colors group"
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="w-5 h-5 rounded bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
          {index + 1}
        </span>
        <span className="text-[12px] font-medium text-slate-700 truncate">
          {citation.documentName}
        </span>
      </div>
      <p className="text-[11.5px] text-slate-500 leading-relaxed line-clamp-3">
        {citation.content}
      </p>
      <div className="flex items-center justify-between mt-2">
        <span className="text-[10px] text-slate-400">
          {formatPercent(citation.relevanceScore, 0)} match
        </span>
        <ChevronRight
          size={12}
          className="text-slate-300 group-hover:text-blue-400 transition-colors"
        />
      </div>
    </Link>
  );
}

export default function QAPage() {
  const history = useApi(getQuestionHistory);
  // Answers given without searchable documents are never saved, so keep this session's answers here.
  const [asked, setAsked] = useState<QAQuery[]>([]);
  const [question, setQuestion] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [askError, setAskError] = useState("");

  const queries = [
    ...asked,
    ...(history.data ?? []).filter((saved) => !asked.some((a) => a.id === saved.id)),
  ];
  const selectedQuery = queries.find((q) => q.id === selectedId);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = question.trim();
    if (!text || isAsking) return;

    setIsAsking(true);
    setAskError("");
    try {
      const { result } = await askQuestion(text);
      setAsked((current) => [result, ...current]);
      setSelectedId(result.id);
      setQuestion("");
    } catch (error) {
      setAskError((error as Error).message);
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-[#2B3674] tracking-tight">
          Question & Answer
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Ask questions about your documents and get answers with citations
        </p>
      </div>

      <form onSubmit={handleAsk} className="relative">
        <label htmlFor="qa-question" className="sr-only">
          Your question
        </label>
        <MessageSquareText
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          id="qa-question"
          type="text"
          maxLength={1000}
          value={question}
          readOnly={isAsking}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about your documents..."
          className="w-full h-12 pl-12 pr-28 rounded-xl border border-slate-200 bg-white text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 transition-all shadow-sm"
        />
        <button
          type="submit"
          disabled={!question.trim() || isAsking}
          className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 h-8 px-4 rounded-lg bg-[#4318FF] text-white text-[13px] font-medium hover:bg-[#3412cb] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isAsking ? "Thinking..." : "Ask"}
          {!isAsking && <Send size={13} />}
        </button>
      </form>

      {askError && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {askError}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[600px]">
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-slate-100">
            <h2 className="text-[13px] font-semibold text-slate-900">
              History
            </h2>
          </div>
          <div className="divide-y divide-slate-50 overflow-y-auto max-h-[550px]">
            {history.error && (
              <div className="p-3">
                <ErrorState message={history.error} onRetry={history.reload} />
              </div>
            )}
            {history.isLoading && !history.data && (
              <div className="p-3">
                <LoadingState label="Loading question history" />
              </div>
            )}
            {!history.isLoading && !history.error && queries.length === 0 && (
              <p className="px-4 py-8 text-center text-[12px] text-slate-400">
                No questions yet
              </p>
            )}
            {queries.map((q) => (
              <button
                key={q.id}
                type="button"
                aria-pressed={selectedId === q.id}
                onClick={() => setSelectedId(q.id)}
                className={cn(
                  "w-full text-left px-4 py-3 hover:bg-[#F4F7FE] transition-colors",
                  selectedId === q.id && "bg-[#F4F7FE] border-l-4 border-[#4318FF]"
                )}
              >
                <p className="text-[12.5px] text-slate-700 font-medium line-clamp-2 leading-snug">
                  {q.question}
                </p>
                <span className="block mt-1.5 text-[10px] text-slate-400">
                  {formatRelativeTime(q.createdAt)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div aria-live="polite" className="lg:col-span-6 bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-sm flex flex-col">
          {isAsking ? (
            <div className="p-6">
              <LoadingState label="Generating answer" />
            </div>
          ) : selectedQuery ? (
            <>
              <div className="px-6 py-4 border-b border-slate-100 bg-[#F4F7FE]/50">
                <p className="text-[14px] text-[#2B3674] font-bold">
                  {selectedQuery.question}
                </p>
              </div>

              <div className="flex items-center gap-4 px-6 py-2.5 border-b border-slate-100 bg-white">
                <div className="flex items-center gap-1.5">
                  <BookOpen size={12} className="text-[#4318FF]" />
                  <span className="text-[11px] text-slate-400">Sources:</span>
                  <span className="text-[11px] font-bold text-slate-600">
                    {selectedQuery.sourcesUsed}
                  </span>
                </div>
                {selectedQuery.retrievalTime != null && (
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} className="text-[#4318FF]" />
                    <span className="text-[11px] text-slate-400">Retrieval time:</span>
                    <span className="text-[11px] font-bold text-slate-600">
                      {formatDuration(selectedQuery.retrievalTime)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5">
                <div className="prose-answer text-[13.5px] text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {selectedQuery.answer || "No answer was recorded for this question."}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquareText
                  size={40}
                  className="text-slate-200 mx-auto mb-3"
                />
                <h2 className="text-[14px] font-medium text-slate-400">
                  Ask a question
                </h2>
                <p className="text-[12px] text-slate-400 mt-1">
                  Your answer will appear here with supporting citations
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-sm flex flex-col">
          <div className="px-4 py-3 border-b border-slate-100">
            <h2 className="text-[13px] font-semibold text-slate-900">
              Citations
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {!isAsking && selectedQuery?.citations.map((citation, i) => (
              <CitationCard key={citation.id} citation={citation} index={i} />
            ))}
            {(isAsking || !selectedQuery?.citations.length) && (
              <div className="text-center py-8">
                <FileText size={24} className="text-slate-200 mx-auto mb-2" />
                <p className="text-[12px] text-slate-400">
                  {selectedQuery && !isAsking
                    ? "No citations for this answer"
                    : "Citations will appear here"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
