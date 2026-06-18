"use client";

import React, { useState } from "react";
import {
  MessageSquareText,
  Send,
  Clock,
  FileText,
  Zap,
  BookOpen,
  Layers,
  Hash,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { mockQAQueries } from "@/services/mock-data";
import { cn, formatPercent, formatDuration, formatRelativeTime, formatNumber } from "@/lib/utils";
import type { QAQuery, Citation } from "@/types";

function CitationCard({ citation, index }: { citation: Citation; index: number }) {
  return (
    <div className="border border-slate-200/80 rounded-lg p-3 hover:border-blue-200 hover:bg-blue-50/20 transition-colors cursor-pointer group">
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
        <div className="flex items-center gap-2">
          {citation.pageNumber && (
            <span className="text-[10px] text-slate-400">
              Page {citation.pageNumber}
            </span>
          )}
          <span className="text-[10px] text-slate-300">•</span>
          <span className="text-[10px] text-slate-400">
            {formatPercent(citation.relevanceScore, 0)} match
          </span>
        </div>
        <ChevronRight
          size={12}
          className="text-slate-300 group-hover:text-blue-400 transition-colors"
        />
      </div>
    </div>
  );
}

export default function QAPage() {
  const [question, setQuestion] = useState("");
  const [selectedQuery, setSelectedQuery] = useState<QAQuery | null>(
    mockQAQueries[0]
  );
  const [isAsking, setIsAsking] = useState(false);

  const handleAsk = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!question.trim()) return;

    setIsAsking(true);
    await new Promise((r) => setTimeout(r, 1500));
    setSelectedQuery(mockQAQueries[0]);
    setIsAsking(false);
    setQuestion("");
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
          Question & Answer
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Ask questions about your documents and get cited answers
        </p>
      </div>

      {/* Question Input */}
      <form onSubmit={handleAsk} className="relative">
        <MessageSquareText
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about your documents..."
          className="w-full h-12 pl-12 pr-28 rounded-xl border border-slate-200 bg-white text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 transition-all shadow-sm"
        />
        <button
          type="submit"
          disabled={!question.trim() || isAsking}
          className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 h-8 px-4 rounded-lg bg-slate-900 text-white text-[13px] font-medium hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isAsking ? "Analyzing..." : "Ask"}
          {!isAsking && <Send size={13} />}
        </button>
      </form>

      {/* Three Panel Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[600px]">
        {/* Left: Question History */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/80 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100">
            <h2 className="text-[13px] font-semibold text-slate-900">
              History
            </h2>
          </div>
          <div className="divide-y divide-slate-50 overflow-y-auto max-h-[550px]">
            {mockQAQueries.map((q) => (
              <button
                key={q.id}
                onClick={() => setSelectedQuery(q)}
                className={cn(
                  "w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors",
                  selectedQuery?.id === q.id && "bg-blue-50/50 border-l-2 border-l-blue-500"
                )}
              >
                <p className="text-[12.5px] text-slate-700 font-medium line-clamp-2 leading-snug">
                  {q.question}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[10px] text-slate-400">
                    {formatRelativeTime(q.createdAt)}
                  </span>
                  {q.confidence && (
                    <>
                      <span className="text-slate-200">·</span>
                      <span className="text-[10px] text-slate-400">
                        {formatPercent(q.confidence, 0)}
                      </span>
                    </>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Center: Answer */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/80 overflow-hidden flex flex-col">
          {selectedQuery ? (
            <>
              {/* Question */}
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/30">
                <p className="text-[14px] text-slate-800 font-medium">
                  {selectedQuery.question}
                </p>
              </div>

              {/* Metrics Bar */}
              <div className="flex items-center gap-4 px-6 py-2.5 border-b border-slate-100 bg-white">
                {[
                  {
                    icon: Zap,
                    label: "Confidence",
                    value: selectedQuery.confidence
                      ? formatPercent(selectedQuery.confidence, 0)
                      : "—",
                    color: "text-emerald-500",
                  },
                  {
                    icon: BookOpen,
                    label: "Sources",
                    value: String(selectedQuery.sourcesUsed),
                    color: "text-blue-500",
                  },
                  {
                    icon: Layers,
                    label: "Chunks",
                    value: String(selectedQuery.chunksRetrieved),
                    color: "text-violet-500",
                  },
                  {
                    icon: Clock,
                    label: "Latency",
                    value: selectedQuery.retrievalTime
                      ? formatDuration(selectedQuery.retrievalTime)
                      : "—",
                    color: "text-amber-500",
                  },
                  {
                    icon: Hash,
                    label: "Tokens",
                    value: selectedQuery.tokenUsage
                      ? formatNumber(selectedQuery.tokenUsage)
                      : "—",
                    color: "text-slate-500",
                  },
                ].map((metric) => (
                  <div key={metric.label} className="flex items-center gap-1.5">
                    <metric.icon size={12} className={metric.color} />
                    <span className="text-[11px] text-slate-400">
                      {metric.label}:
                    </span>
                    <span className="text-[11px] font-medium text-slate-600">
                      {metric.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Answer Content */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                <div className="prose-answer text-[13.5px] text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {selectedQuery.answer}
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
                <h3 className="text-[14px] font-medium text-slate-400">
                  Ask a question
                </h3>
                <p className="text-[12px] text-slate-400 mt-1">
                  Your answer will appear here with supporting citations
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Citations */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/80 overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-100">
            <h2 className="text-[13px] font-semibold text-slate-900">
              Citations
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {selectedQuery?.citations.map((citation, i) => (
              <CitationCard key={citation.id} citation={citation} index={i} />
            ))}
            {!selectedQuery && (
              <div className="text-center py-8">
                <FileText size={24} className="text-slate-200 mx-auto mb-2" />
                <p className="text-[12px] text-slate-400">
                  Citations will appear here
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
