"use client";

import React, { useState } from "react";
import {
  Activity,
  Eye,
  Layers,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Shield,
  Cpu,
  ChevronDown,
  ChevronRight,
  Gauge,
} from "lucide-react";
import { mockObservabilityTraces, mockRetrievalMetrics } from "@/services/mock-data";
import { cn, formatPercent, formatDuration } from "@/lib/utils";
import type { ObservabilityTrace } from "@/types";

function HallucinationBadge({ status }: { status: ObservabilityTrace["hallucinationStatus"] }) {
  const config = {
    safe: { label: "Safe", color: "text-emerald-600 bg-emerald-50 border-emerald-200", icon: CheckCircle2 },
    warning: { label: "Warning", color: "text-amber-600 bg-amber-50 border-amber-200", icon: AlertTriangle },
    flagged: { label: "Flagged", color: "text-red-600 bg-red-50 border-red-200", icon: Shield },
  };
  const { label, color, icon: Icon } = config[status];
  return (
    <span className={cn("inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border", color)}>
      <Icon size={11} />
      {label}
    </span>
  );
}

function TraceCard({ trace }: { trace: ObservabilityTrace }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 px-5 py-4 hover:bg-slate-50/50 transition-colors text-left"
      >
        <div className="flex-shrink-0">
          {expanded ? (
            <ChevronDown size={14} className="text-slate-400" />
          ) : (
            <ChevronRight size={14} className="text-slate-400" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium text-slate-700 truncate">
            {trace.question}
          </p>
          <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400">
            <span>{trace.retrievedChunks.length} chunks retrieved</span>
            <span className="text-slate-200">·</span>
            <span>{formatDuration(trace.queryLatency)}</span>
            <span className="text-slate-200">·</span>
            <span>{trace.pipeline}</span>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <HallucinationBadge status={trace.hallucinationStatus} />
        </div>
      </button>

      {/* Expanded Detail */}
      {expanded && (
        <div className="border-t border-slate-100 px-5 py-4 space-y-4">
          {/* Trace Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              { label: "Embedding Model", value: trace.embeddingModel, icon: Cpu },
              { label: "Pipeline", value: trace.pipeline, icon: Layers },
              { label: "Query Latency", value: formatDuration(trace.queryLatency), icon: Clock },
              { label: "Chunks Retrieved", value: String(trace.retrievedChunks.length), icon: Layers },
              {
                label: "Hallucination Score",
                value: formatPercent(trace.hallucinationScore),
                icon: Shield,
              },
            ].map((item) => (
              <div key={item.label} className="bg-slate-50 rounded-lg p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <item.icon size={11} className="text-slate-400" />
                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                    {item.label}
                  </span>
                </div>
                <div className="text-[13px] font-medium text-slate-700">{item.value}</div>
              </div>
            ))}
          </div>

          {/* Retrieved Chunks */}
          <div>
            <h4 className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2">
              Retrieved Chunks (by similarity)
            </h4>
            <div className="space-y-2">
              {trace.retrievedChunks.map((chunk, i) => (
                <div
                  key={chunk.chunkId}
                  className="border border-slate-100 rounded-lg p-3 hover:border-slate-200 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                        {i + 1}
                      </span>
                      <span className="text-[12px] font-medium text-slate-600">
                        {chunk.documentName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            chunk.similarityScore >= 0.9
                              ? "bg-emerald-500"
                              : chunk.similarityScore >= 0.8
                              ? "bg-blue-500"
                              : "bg-amber-400"
                          )}
                          style={{ width: `${chunk.similarityScore * 100}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                        {formatPercent(chunk.similarityScore)}
                      </span>
                    </div>
                  </div>
                  <p className="text-[12px] text-slate-500 leading-relaxed line-clamp-2">
                    {chunk.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ObservabilityPage() {
  const retrieval = mockRetrievalMetrics;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
          RAG Observability
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Monitor retrieval pipeline performance and detect hallucinations
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/80 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Gauge size={14} className="text-slate-400" />
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Avg Precision@K</span>
          </div>
          <div className="text-xl font-semibold text-slate-900">{formatPercent(retrieval.precisionAtK)}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={14} className="text-slate-400" />
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Avg Recall@K</span>
          </div>
          <div className="text-xl font-semibold text-slate-900">{formatPercent(retrieval.recallAtK)}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={14} className="text-slate-400" />
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Avg Latency</span>
          </div>
          <div className="text-xl font-semibold text-slate-900">{formatDuration(retrieval.avgLatency)}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Shield size={14} className="text-slate-400" />
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Hallucination Rate</span>
          </div>
          <div className="text-xl font-semibold text-slate-900">
            {formatPercent(mockObservabilityTraces.filter((t) => t.hallucinationStatus === "safe").length / mockObservabilityTraces.length)}
            <span className="text-[11px] text-slate-400 font-normal ml-1">safe</span>
          </div>
        </div>
      </div>

      {/* Pipeline Info */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5">
        <h2 className="text-[13px] font-semibold text-slate-900 mb-3">Retrieval Pipeline Configuration</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Embedding Model", value: "text-embedding-3-small" },
            { label: "Vector Dimension", value: "1536" },
            { label: "Chunk Size", value: "512 tokens" },
            { label: "Chunk Overlap", value: "50 tokens" },
            { label: "Vector Store", value: "FAISS + ChromaDB" },
            { label: "Retriever Type", value: "Hybrid (Dense + BM25)" },
            { label: "Top-K", value: "5" },
            { label: "Reranker", value: "Cross-Encoder (MiniLM)" },
          ].map((item) => (
            <div key={item.label}>
              <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{item.label}</div>
              <div className="text-[13px] text-slate-700 font-mono mt-0.5">{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Query Traces */}
      <div>
        <h2 className="text-[13px] font-semibold text-slate-600 mb-3">Query Traces</h2>
        <div className="space-y-3">
          {mockObservabilityTraces.map((trace) => (
            <TraceCard key={trace.id} trace={trace} />
          ))}
        </div>
      </div>
    </div>
  );
}
