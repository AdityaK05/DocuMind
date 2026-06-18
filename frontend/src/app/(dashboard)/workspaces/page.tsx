"use client";

import React from "react";
import { Plus, FolderKanban, FileText, Users, Clock } from "lucide-react";
import { mockWorkspaces } from "@/services/mock-data";
import { formatRelativeTime, formatNumber } from "@/lib/utils";

export default function WorkspacesPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
            Workspaces
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Organize documents into research projects and collections
          </p>
        </div>
        <button className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-slate-900 text-white text-[13px] font-medium hover:bg-slate-800 transition-colors">
          <Plus size={14} strokeWidth={2} />
          New Workspace
        </button>
      </div>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {mockWorkspaces.map((ws) => (
          <a
            key={ws.id}
            href={`/workspaces/${ws.id}`}
            className="bg-white rounded-xl border border-slate-200/80 p-5 hover:border-slate-300 hover:shadow-sm transition-all group"
          >
            <div className="flex items-start gap-3 mb-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: ws.color + "15" }}
              >
                <FolderKanban size={18} style={{ color: ws.color }} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[14px] font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
                  {ws.name}
                </h3>
                {ws.description && (
                  <p className="text-[12px] text-slate-400 mt-0.5 line-clamp-2">
                    {ws.description}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 text-[12px] text-slate-400">
              <div className="flex items-center gap-1">
                <FileText size={12} />
                <span>{ws.documentCount} docs</span>
              </div>
              <div className="flex items-center gap-1">
                <Users size={12} />
                <span>{ws.memberCount} members</span>
              </div>
              <div className="flex items-center gap-1 ml-auto">
                <Clock size={12} />
                <span>{formatRelativeTime(ws.lastActivity)}</span>
              </div>
            </div>
          </a>
        ))}

        {/* Create Workspace Card */}
        <button className="bg-white rounded-xl border-2 border-dashed border-slate-200 p-5 flex flex-col items-center justify-center min-h-[140px] hover:border-slate-300 hover:bg-slate-50/50 transition-all group">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mb-2 group-hover:bg-slate-200 transition-colors">
            <Plus size={18} className="text-slate-400" />
          </div>
          <span className="text-[13px] font-medium text-slate-400 group-hover:text-slate-600 transition-colors">
            Create Workspace
          </span>
        </button>
      </div>
    </div>
  );
}
