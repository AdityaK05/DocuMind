"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  Search,
  StickyNote,
  Users,
  Activity,
  Upload,
  FolderKanban,
} from "lucide-react";
import { mockWorkspaces, mockDocuments, mockActivityLog, mockQAQueries } from "@/services/mock-data";
import { cn, formatRelativeTime, formatFileSize, getStatusColor } from "@/lib/utils";

const tabs = [
  { id: "documents", label: "Documents", icon: FileText },
  { id: "queries", label: "Queries", icon: Search },
  { id: "notes", label: "Notes", icon: StickyNote },
  { id: "members", label: "Members", icon: Users },
  { id: "activity", label: "Activity", icon: Activity },
];

export default function WorkspaceDetailPage() {
  const params = useParams();
  const wsId = params.id as string;
  const [activeTab, setActiveTab] = useState("documents");

  const workspace = mockWorkspaces.find((w) => w.id === wsId);
  const wsDocs = mockDocuments.filter((d) => d.workspaceId === wsId);

  if (!workspace) {
    return (
      <div className="space-y-4">
        <a href="/workspaces" className="inline-flex items-center gap-1 text-[13px] text-slate-400 hover:text-slate-600 transition-colors">
          <ArrowLeft size={14} /> Back to Workspaces
        </a>
        <div className="text-center py-20">
          <FolderKanban size={40} className="text-slate-300 mx-auto mb-3" />
          <h2 className="text-[16px] font-medium text-slate-500">Workspace not found</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <a href="/workspaces" className="inline-flex items-center gap-1 text-[13px] text-slate-400 hover:text-slate-600 transition-colors">
        <ArrowLeft size={14} /> Back to Workspaces
      </a>

      {/* Workspace Header */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: workspace.color + "15" }}>
            <FolderKanban size={22} style={{ color: workspace.color }} />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-semibold text-slate-900 tracking-tight">{workspace.name}</h1>
            {workspace.description && (
              <p className="text-[13px] text-slate-500 mt-1">{workspace.description}</p>
            )}
            <div className="flex items-center gap-4 mt-3 text-[12px] text-slate-400">
              <span>{workspace.documentCount} documents</span>
              <span>{workspace.memberCount} members</span>
              <span>Last active {formatRelativeTime(workspace.lastActivity)}</span>
            </div>
          </div>
          <button className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-slate-900 text-white text-[13px] font-medium hover:bg-slate-800 transition-colors">
            <Upload size={14} /> Upload
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 pb-px">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-2.5 text-[13px] font-medium border-b-2 -mb-px transition-colors",
              activeTab === tab.id
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-400 hover:text-slate-600"
            )}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "documents" && (
        <div className="bg-white rounded-xl border border-slate-200/80">
          {wsDocs.length > 0 ? (
            <div className="divide-y divide-slate-50">
              {wsDocs.map((doc) => (
                <div key={doc.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50/50 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">{doc.type}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] text-slate-700 font-medium truncate">{doc.name}</p>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {formatFileSize(doc.size)} · {doc.pages} pages
                    </div>
                  </div>
                  <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full border capitalize", getStatusColor(doc.status))}>
                    {doc.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText size={28} className="text-slate-300 mx-auto mb-2" />
              <p className="text-[13px] text-slate-400">No documents in this workspace</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "queries" && (
        <div className="bg-white rounded-xl border border-slate-200/80">
          <div className="divide-y divide-slate-50">
            {mockQAQueries.map((q) => (
              <div key={q.id} className="px-5 py-3.5 hover:bg-slate-50/50 transition-colors">
                <p className="text-[13px] text-slate-700 font-medium">{q.question}</p>
                <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-400">
                  <span>{q.sourcesUsed} sources</span>
                  <span>{q.chunksRetrieved} chunks</span>
                  <span>{formatRelativeTime(q.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "notes" && (
        <div className="bg-white rounded-xl border border-slate-200/80 text-center py-16">
          <StickyNote size={32} className="text-slate-300 mx-auto mb-3" />
          <h3 className="text-[14px] font-medium text-slate-500 mb-1">No notes yet</h3>
          <p className="text-[13px] text-slate-400">Create notes to capture insights from your research</p>
        </div>
      )}

      {activeTab === "members" && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-3">
          {[
            { name: "Sarah Chen", role: "Owner", email: "sarah.chen@acme.com" },
            { name: "James Wilson", role: "Editor", email: "james.wilson@acme.com" },
            { name: "Priya Sharma", role: "Editor", email: "priya.sharma@acme.com" },
            { name: "Michael Ross", role: "Viewer", email: "michael.ross@acme.com" },
          ].map((member) => (
            <div key={member.email} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                <span className="text-[10px] font-semibold text-slate-500">{member.name.split(" ").map(n => n[0]).join("")}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-medium text-slate-700">{member.name}</div>
                <div className="text-[11px] text-slate-400">{member.email}</div>
              </div>
              <span className="text-[11px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{member.role}</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === "activity" && (
        <div className="bg-white rounded-xl border border-slate-200/80">
          <div className="divide-y divide-slate-50">
            {mockActivityLog.slice(0, 5).map((activity) => (
              <div key={activity.id} className="px-5 py-3.5">
                <p className="text-[13px] text-slate-600">{activity.details}</p>
                <div className="text-[11px] text-slate-400 mt-1">
                  {activity.userName} · {formatRelativeTime(activity.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
