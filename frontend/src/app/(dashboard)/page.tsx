"use client";

import React from "react";
import {
  FileText,
  CheckCircle2,
  Clock,
  Database,
  Search,
  Target,
  ArrowUpRight,
  Upload,
  FolderPlus,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { mockDashboardMetrics, mockActivityLog, mockDocuments } from "@/services/mock-data";
import { formatNumber, formatPercent, formatRelativeTime, cn, getDocTypeLabel, getStatusColor, formatFileSize } from "@/lib/utils";

// ============================================================
// Metric Card
// ============================================================
function MetricCard({
  label,
  value,
  icon: Icon,
  trend,
  trendLabel,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  trend?: "up" | "down" | "neutral";
  trendLabel?: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 hover:border-slate-300/80 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
          <Icon size={18} className="text-slate-500" strokeWidth={1.8} />
        </div>
        {trend && trendLabel && (
          <div
            className={cn(
              "flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full",
              trend === "up"
                ? "text-emerald-700 bg-emerald-50"
                : trend === "down"
                ? "text-red-600 bg-red-50"
                : "text-slate-500 bg-slate-100"
            )}
          >
            {trend === "up" ? (
              <TrendingUp size={12} />
            ) : trend === "down" ? (
              <TrendingDown size={12} />
            ) : null}
            {trendLabel}
          </div>
        )}
      </div>
      <div className="text-2xl font-semibold text-slate-900 tracking-tight">
        {value}
      </div>
      <div className="text-[13px] text-slate-500 mt-0.5">{label}</div>
    </div>
  );
}

// ============================================================
// Activity Icon
// ============================================================
function getActivityIcon(action: string) {
  const iconMap: Record<string, { icon: React.ElementType; color: string }> = {
    document_indexed: { icon: CheckCircle2, color: "text-emerald-500" },
    document_uploaded: { icon: Upload, color: "text-blue-500" },
    document_failed: { icon: FileText, color: "text-red-500" },
    query_executed: { icon: Search, color: "text-violet-500" },
    workspace_updated: { icon: FolderPlus, color: "text-amber-500" },
    knowledge_graph_refreshed: { icon: Database, color: "text-teal-500" },
    report_generated: { icon: FileText, color: "text-indigo-500" },
    comparison_run: { icon: Target, color: "text-pink-500" },
  };
  return iconMap[action] || { icon: FileText, color: "text-slate-400" };
}

// ============================================================
// Dashboard Page
// ============================================================
export default function DashboardPage() {
  const metrics = mockDashboardMetrics;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Overview of your document intelligence platform
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/documents/upload"
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-slate-900 text-white text-[13px] font-medium hover:bg-slate-800 transition-colors"
          >
            <Upload size={14} strokeWidth={2} />
            Upload
          </a>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard
          label="Total Documents"
          value={formatNumber(metrics.totalDocuments)}
          icon={FileText}
          trend="up"
          trendLabel="+12"
        />
        <MetricCard
          label="Processed"
          value={formatNumber(metrics.processedDocuments)}
          icon={CheckCircle2}
          trend="up"
          trendLabel="+8"
        />
        <MetricCard
          label="Pending"
          value={formatNumber(metrics.pendingProcessing)}
          icon={Clock}
          trend="down"
          trendLabel="-3"
        />
        <MetricCard
          label="Vector Chunks"
          value={formatNumber(metrics.vectorChunks)}
          icon={Database}
          trend="up"
          trendLabel="+1.2k"
        />
        <MetricCard
          label="Queries This Month"
          value={formatNumber(metrics.queriesThisMonth)}
          icon={Search}
          trend="up"
          trendLabel="+23%"
        />
        <MetricCard
          label="Retrieval Accuracy"
          value={formatPercent(metrics.avgRetrievalAccuracy)}
          icon={Target}
          trend="up"
          trendLabel="+1.2%"
        />
      </div>

      {/* Two Column: Activity + Recent Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Activity Feed */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/80">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="text-[14px] font-semibold text-slate-900">
              Recent Activity
            </h2>
            <button className="text-[12px] text-slate-400 hover:text-slate-600 transition-colors">
              View all
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {mockActivityLog.map((activity) => {
              const { icon: ActivityIcon, color } = getActivityIcon(
                activity.action
              );
              return (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 px-5 py-3.5 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="mt-0.5 flex-shrink-0">
                    <ActivityIcon size={16} className={color} strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] text-slate-700 leading-snug">
                      {activity.details}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[11px] text-slate-400">
                        {activity.userName}
                      </span>
                      <span className="text-slate-200">·</span>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeTime(activity.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Documents */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="text-[14px] font-semibold text-slate-900">
              Recent Documents
            </h2>
            <a
              href="/documents"
              className="text-[12px] text-blue-500 hover:text-blue-600 flex items-center gap-0.5 transition-colors"
            >
              View all
              <ArrowUpRight size={11} />
            </a>
          </div>
          <div className="divide-y divide-slate-50">
            {mockDocuments.slice(0, 6).map((doc) => (
              <div
                key={doc.id}
                className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50/50 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">
                    {doc.type}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-slate-700 font-medium truncate">
                    {doc.name}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] text-slate-400">
                      {formatFileSize(doc.size)}
                    </span>
                    <span className="text-slate-200">·</span>
                    <span className="text-[11px] text-slate-400">
                      {doc.pages} {doc.pages === 1 ? "page" : "pages"}
                    </span>
                  </div>
                </div>
                <span
                  className={cn(
                    "text-[11px] font-medium px-2 py-0.5 rounded-full border",
                    getStatusColor(doc.status)
                  )}
                >
                  {doc.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Processing Queue */}
      <div className="bg-white rounded-xl border border-slate-200/80">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="text-[14px] font-semibold text-slate-900">
            Processing Queue
          </h2>
          <span className="text-[12px] text-slate-400">
            {mockDocuments.filter((d) => d.status === "processing" || d.status === "pending").length} items in queue
          </span>
        </div>
        <div className="px-5 py-4 space-y-3">
          {mockDocuments
            .filter((d) => d.status === "processing" || d.status === "pending")
            .map((doc) => (
              <div
                key={doc.id}
                className="flex items-center gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[13px] text-slate-700 font-medium truncate">
                      {doc.name}
                    </span>
                    <span
                      className={cn(
                        "text-[11px] font-medium px-2 py-0.5 rounded-full border flex-shrink-0 ml-2",
                        getStatusColor(doc.status)
                      )}
                    >
                      {doc.status}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        doc.status === "processing"
                          ? "bg-blue-500 animate-pulse-subtle"
                          : "bg-slate-200"
                      )}
                      style={{
                        width: doc.status === "processing" ? "65%" : "0%",
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          {mockDocuments.filter((d) => d.status === "processing" || d.status === "pending").length === 0 && (
            <div className="text-center py-8">
              <CheckCircle2 size={24} className="text-slate-300 mx-auto mb-2" />
              <p className="text-[13px] text-slate-400">All documents processed</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
