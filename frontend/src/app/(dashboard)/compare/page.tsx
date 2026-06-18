"use client";

import React, { useState } from "react";
import {
  GitCompareArrows,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Minus,
  Plus,
  ArrowRight,
} from "lucide-react";
import { mockDocuments, mockComparisonResult } from "@/services/mock-data";
import { cn, formatPercent } from "@/lib/utils";

export default function ComparePage() {
  const [docA, setDocA] = useState<string>(mockDocuments[4].id);
  const [docB, setDocB] = useState<string>(mockDocuments[5].id);
  const [hasCompared, setHasCompared] = useState(true);
  const [isComparing, setIsComparing] = useState(false);

  const comparison = mockComparisonResult;

  const handleCompare = async () => {
    if (!docA || !docB) return;
    setIsComparing(true);
    await new Promise((r) => setTimeout(r, 1200));
    setHasCompared(true);
    setIsComparing(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
          Document Comparison
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Compare two documents side-by-side to find similarities and differences
        </p>
      </div>

      {/* Document Selector */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5 block">
              Document A
            </label>
            <select
              value={docA}
              onChange={(e) => setDocA(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-[13px] text-slate-700 focus:outline-none focus:border-blue-300 focus:ring-1 focus:ring-blue-200"
            >
              {mockDocuments
                .filter((d) => d.status === "indexed")
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="flex items-center justify-center mt-5">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
              <GitCompareArrows size={18} className="text-slate-400" />
            </div>
          </div>

          <div className="flex-1">
            <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5 block">
              Document B
            </label>
            <select
              value={docB}
              onChange={(e) => setDocB(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-[13px] text-slate-700 focus:outline-none focus:border-blue-300 focus:ring-1 focus:ring-blue-200"
            >
              {mockDocuments
                .filter((d) => d.status === "indexed")
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="mt-5">
            <button
              onClick={handleCompare}
              disabled={isComparing || docA === docB}
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-lg bg-slate-900 text-white text-[13px] font-medium hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {isComparing ? "Comparing..." : "Compare"}
              {!isComparing && <ArrowRight size={14} />}
            </button>
          </div>
        </div>
      </div>

      {/* Comparison Results */}
      {hasCompared && comparison && (
        <div className="space-y-4">
          {/* Similarity Score */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-6 text-center">
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2">
              Similarity Score
            </div>
            <div className="text-4xl font-bold text-slate-900 tracking-tight">
              {formatPercent(comparison.similarityScore, 0)}
            </div>
            <div className="mt-3 w-full max-w-xs mx-auto h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-700"
                style={{ width: `${comparison.similarityScore * 100}%` }}
              />
            </div>
          </div>

          {/* Topics Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Shared Topics */}
            <div className="bg-white rounded-xl border border-slate-200/80">
              <div className="flex items-center gap-2 px-5 py-3.5 border-b border-slate-100">
                <CheckCircle2 size={14} className="text-emerald-500" />
                <h3 className="text-[13px] font-semibold text-slate-900">
                  Shared Topics
                </h3>
                <span className="text-[11px] text-slate-400 ml-auto">
                  {comparison.sharedTopics.length}
                </span>
              </div>
              <div className="p-4 space-y-1.5">
                {comparison.sharedTopics.map((topic) => (
                  <div
                    key={topic}
                    className="flex items-center gap-2 text-[12.5px] text-slate-600 py-1"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                    {topic}
                  </div>
                ))}
              </div>
            </div>

            {/* Unique to A */}
            <div className="bg-white rounded-xl border border-slate-200/80">
              <div className="flex items-center gap-2 px-5 py-3.5 border-b border-slate-100">
                <Plus size={14} className="text-blue-500" />
                <h3 className="text-[13px] font-semibold text-slate-900">
                  Unique to Doc A
                </h3>
                <span className="text-[11px] text-slate-400 ml-auto">
                  {comparison.uniqueToA.length}
                </span>
              </div>
              <div className="p-4 space-y-1.5">
                {comparison.uniqueToA.map((topic) => (
                  <div
                    key={topic}
                    className="flex items-center gap-2 text-[12.5px] text-slate-600 py-1"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                    {topic}
                  </div>
                ))}
              </div>
            </div>

            {/* Unique to B */}
            <div className="bg-white rounded-xl border border-slate-200/80">
              <div className="flex items-center gap-2 px-5 py-3.5 border-b border-slate-100">
                <Minus size={14} className="text-violet-500" />
                <h3 className="text-[13px] font-semibold text-slate-900">
                  Unique to Doc B
                </h3>
                <span className="text-[11px] text-slate-400 ml-auto">
                  {comparison.uniqueToB.length}
                </span>
              </div>
              <div className="p-4 space-y-1.5">
                {comparison.uniqueToB.map((topic) => (
                  <div
                    key={topic}
                    className="flex items-center gap-2 text-[12.5px] text-slate-600 py-1"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0" />
                    {topic}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Contradictions */}
          {comparison.contradictions.length > 0 && (
            <div className="bg-white rounded-xl border border-amber-200">
              <div className="flex items-center gap-2 px-5 py-3.5 border-b border-amber-100">
                <AlertTriangle size={14} className="text-amber-500" />
                <h3 className="text-[13px] font-semibold text-slate-900">
                  Contradictions Found
                </h3>
                <span className="text-[11px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded ml-auto">
                  {comparison.contradictions.length}
                </span>
              </div>
              <div className="p-5 space-y-3">
                {comparison.contradictions.map((contradiction, i) => (
                  <div
                    key={i}
                    className="flex gap-3 text-[13px] text-slate-600 leading-relaxed"
                  >
                    <span className="text-amber-500 font-bold flex-shrink-0">{i + 1}.</span>
                    <p>{contradiction}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Summary */}
          <div className="bg-white rounded-xl border border-slate-200/80">
            <div className="px-5 py-3.5 border-b border-slate-100">
              <h3 className="text-[13px] font-semibold text-slate-900">
                AI Analysis Summary
              </h3>
            </div>
            <div className="px-5 py-4">
              <p className="text-[13.5px] text-slate-600 leading-relaxed">
                {comparison.summary}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
