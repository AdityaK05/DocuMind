"use client";

import React from "react";
import {
  Users,
  HardDrive,
  Zap,
  DollarSign,
  BarChart3,
  Activity,
  Target,
  Clock,
  TrendingUp,
} from "lucide-react";
import {
  mockAdminMetrics,
  mockRetrievalMetrics,
  mockQueryVolumeData,
  mockEmbeddingCostData,
  mockLatencyDistribution,
  mockUsers,
} from "@/services/mock-data";
import { formatNumber, formatPercent, formatFileSize, formatDuration, getInitials } from "@/lib/utils";

function AdminMetricCard({
  label,
  value,
  icon: Icon,
  subtitle,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  subtitle?: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
          <Icon size={17} className="text-slate-500" strokeWidth={1.8} />
        </div>
        <div className="text-[12px] text-slate-400 font-medium">{label}</div>
      </div>
      <div className="text-2xl font-semibold text-slate-900 tracking-tight">{value}</div>
      {subtitle && <div className="text-[11px] text-slate-400 mt-0.5">{subtitle}</div>}
    </div>
  );
}

function MiniBarChart({ data, maxValue }: { data: { label: string; value: number }[]; maxValue: number }) {
  return (
    <div className="flex items-end gap-1 h-24">
      {data.map((item, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full bg-blue-500/80 rounded-t-sm min-h-[2px] transition-all hover:bg-blue-600"
            style={{ height: `${(item.value / maxValue) * 100}%` }}
          />
          <span className="text-[8px] text-slate-400 truncate w-full text-center">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function AdminPage() {
  const admin = mockAdminMetrics;
  const retrieval = mockRetrievalMetrics;
  const queryData = mockQueryVolumeData.map((d) => ({
    label: d.date.slice(8),
    value: d.queries,
  }));
  const costData = mockEmbeddingCostData.map((d) => ({
    label: d.date.slice(8),
    value: d.cost,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 tracking-tight">Admin Panel</h1>
        <p className="text-sm text-slate-500 mt-0.5">System metrics and platform health</p>
      </div>

      {/* System Metrics */}
      <div>
        <h2 className="text-[13px] font-semibold text-slate-600 mb-3">System Metrics</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <AdminMetricCard label="Active Users" value={formatNumber(admin.activeUsers)} icon={Users} />
          <AdminMetricCard
            label="Storage Used"
            value={formatFileSize(admin.storageUsed)}
            icon={HardDrive}
            subtitle={`of ${formatFileSize(admin.storageLimit)}`}
          />
          <AdminMetricCard label="API Requests" value={formatNumber(admin.apiRequests)} icon={Zap} subtitle="This month" />
          <AdminMetricCard label="Embedding Cost" value={`$${admin.embeddingCost.toFixed(2)}`} icon={DollarSign} subtitle="This month" />
          <AdminMetricCard label="Query Volume" value={formatNumber(admin.queryVolume)} icon={BarChart3} subtitle="This month" />
          <AdminMetricCard label="Avg Latency" value={formatDuration(retrieval.avgLatency)} icon={Clock} />
        </div>
      </div>

      {/* Retrieval Metrics */}
      <div>
        <h2 className="text-[13px] font-semibold text-slate-600 mb-3">Retrieval Quality</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Precision@K", value: retrieval.precisionAtK, icon: Target },
            { label: "Recall@K", value: retrieval.recallAtK, icon: Activity },
            { label: "MRR", value: retrieval.mrr, icon: TrendingUp },
            { label: "Avg Latency", value: retrieval.avgLatency / 1000, icon: Clock, isTime: true },
          ].map((metric) => (
            <div key={metric.label} className="bg-white rounded-xl border border-slate-200/80 p-5">
              <div className="flex items-center gap-2 mb-3">
                <metric.icon size={14} className="text-slate-400" />
                <span className="text-[12px] text-slate-400 font-medium">{metric.label}</span>
              </div>
              <div className="text-2xl font-semibold text-slate-900 tracking-tight">
                {metric.isTime ? `${metric.value.toFixed(2)}s` : formatPercent(metric.value)}
              </div>
              <div className="mt-2 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${(metric.isTime ? Math.min(metric.value / 2, 1) : metric.value) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Query Volume Chart */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5">
          <h3 className="text-[13px] font-semibold text-slate-900 mb-4">Query Volume (June)</h3>
          <MiniBarChart data={queryData} maxValue={Math.max(...queryData.map((d) => d.value))} />
        </div>

        {/* Latency Distribution */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5">
          <h3 className="text-[13px] font-semibold text-slate-900 mb-4">Latency Distribution</h3>
          <div className="space-y-2">
            {mockLatencyDistribution.map((bucket) => (
              <div key={bucket.range} className="flex items-center gap-3">
                <span className="text-[11px] text-slate-400 w-16 flex-shrink-0 text-right font-mono">{bucket.range}</span>
                <div className="flex-1 h-5 bg-slate-50 rounded-md overflow-hidden">
                  <div
                    className="h-full bg-blue-500/70 rounded-md"
                    style={{ width: `${(bucket.count / 623) * 100}%` }}
                  />
                </div>
                <span className="text-[11px] text-slate-500 w-10 text-right tabular-nums">{bucket.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* User Management */}
      <div className="bg-white rounded-xl border border-slate-200/80">
        <div className="px-5 py-3.5 border-b border-slate-100">
          <h3 className="text-[13px] font-semibold text-slate-900">User Management</h3>
        </div>
        <div className="divide-y divide-slate-50">
          {mockUsers.map((user) => (
            <div key={user.id} className="flex items-center gap-3 px-5 py-3">
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                <span className="text-[10px] font-semibold text-slate-500">{getInitials(user.name)}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-medium text-slate-700">{user.name}</div>
                <div className="text-[11px] text-slate-400">{user.email}</div>
              </div>
              <span className="text-[11px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full capitalize">{user.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
