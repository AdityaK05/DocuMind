"use client";

import React from "react";
import { Plus, FileBarChart, Download, Loader2, CheckCircle2, Clock } from "lucide-react";
import { mockReports } from "@/services/mock-data";
import { cn, formatRelativeTime, getReportTypeLabel } from "@/lib/utils";
import type { ReportType } from "@/types";

const typeColors: Record<ReportType, string> = {
  executive_summary: "text-blue-600 bg-blue-50 border-blue-200",
  research_report: "text-violet-600 bg-violet-50 border-violet-200",
  compliance_report: "text-amber-600 bg-amber-50 border-amber-200",
  technical_analysis: "text-emerald-600 bg-emerald-50 border-emerald-200",
};

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">Reports</h1>
          <p className="text-sm text-slate-500 mt-0.5">Generate and manage AI-powered reports</p>
        </div>
        <button className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-slate-900 text-white text-[13px] font-medium hover:bg-slate-800 transition-colors">
          <Plus size={14} strokeWidth={2} />
          Generate Report
        </button>
      </div>

      {/* Report Types */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {(["executive_summary", "research_report", "compliance_report", "technical_analysis"] as ReportType[]).map((type) => (
          <button
            key={type}
            className="bg-white rounded-xl border border-slate-200/80 p-4 text-left hover:border-slate-300 transition-colors group"
          >
            <FileBarChart size={18} className="text-slate-400 mb-2 group-hover:text-blue-500 transition-colors" />
            <div className="text-[13px] font-medium text-slate-700">{getReportTypeLabel(type)}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {mockReports.filter((r) => r.type === type).length} generated
            </div>
          </button>
        ))}
      </div>

      {/* Reports List */}
      <div className="bg-white rounded-xl border border-slate-200/80">
        <div className="px-5 py-3.5 border-b border-slate-100">
          <h2 className="text-[13px] font-semibold text-slate-900">All Reports</h2>
        </div>
        <div className="divide-y divide-slate-50">
          {mockReports.map((report) => (
            <div key={report.id} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50/50 transition-colors">
              <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                <FileBarChart size={16} className="text-slate-400" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-medium text-slate-700">{report.title}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded border", typeColors[report.type])}>
                    {getReportTypeLabel(report.type)}
                  </span>
                  <span className="text-[11px] text-slate-400">{report.format.toUpperCase()}</span>
                  <span className="text-slate-200">·</span>
                  <span className="text-[11px] text-slate-400">{formatRelativeTime(report.createdAt)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {report.status === "completed" ? (
                  <>
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    <button className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                      <Download size={14} />
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-1.5 text-blue-500">
                    <Loader2 size={14} className="animate-spin" />
                    <span className="text-[11px] font-medium">Generating</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
