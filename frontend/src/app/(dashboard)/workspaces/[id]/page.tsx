"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  Search,
  Users,
  Activity,
  Upload,
  FolderKanban,
} from "lucide-react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/states";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApi } from "@/hooks/use-api";
import { cn, formatRelativeTime, formatFileSize, getInitials, getStatusColor } from "@/lib/utils";
import { ApiError, getWorkspace } from "@/services/api";

const tabs = [
  { id: "documents", label: "Documents", icon: FileText },
  { id: "queries", label: "Queries", icon: Search },
  { id: "members", label: "Members", icon: Users },
  { id: "activity", label: "Activity", icon: Activity },
];

const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

function BackLink() {
  return (
    <Link href="/workspaces" className="inline-flex items-center gap-1 text-[13px] text-slate-400 hover:text-slate-600 transition-colors">
      <ArrowLeft size={14} /> Back to Workspaces
    </Link>
  );
}

function WorkspaceDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const requestedTab = useSearchParams().get("tab");
  const activeTab = tabs.find((tab) => tab.id === requestedTab)?.id ?? "documents";

  const { data, error, isLoading, reload } = useApi(
    () =>
      getWorkspace(id).catch((e: unknown) => {
        if (e instanceof ApiError && e.status === 404) return null;
        throw e;
      }),
    id,
  );

  if (!data) {
    return (
      <div className="space-y-4">
        <BackLink />
        {data === null ? (
          <EmptyState title="Workspace not found">
            It may have been deleted, or you may not have access.
          </EmptyState>
        ) : isLoading ? (
          <LoadingState label="Loading workspace" />
        ) : (
          <ErrorState message={error ?? "The workspace could not be loaded."} onRetry={reload} />
        )}
      </div>
    );
  }

  const { workspace, documents, members, queries, activityLog } = data;

  return (
    <div className="space-y-6">
      <BackLink />

      <div className="bg-white rounded-xl border border-slate-200/80 p-6">
        <div className="flex flex-wrap items-start gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: workspace.color + "15" }}>
            <FolderKanban size={22} style={{ color: workspace.color }} />
          </div>
          <div className="flex-1 min-w-40">
            <h1 className="text-lg font-semibold text-slate-900 tracking-tight break-words">{workspace.name}</h1>
            {workspace.description && (
              <p className="text-[13px] text-slate-500 mt-1">{workspace.description}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 mt-3 text-[12px] text-slate-400">
              <span>{count(workspace.documentCount, "document")}</span>
              <span>{count(workspace.memberCount, "member")}</span>
              <span>Last active {formatRelativeTime(workspace.lastActivity)}</span>
            </div>
          </div>
          <Link
            href={`/documents/upload?workspaceId=${encodeURIComponent(workspace.id)}`}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-slate-900 text-white text-[13px] font-medium hover:bg-slate-800 transition-colors"
          >
            <Upload size={14} /> Upload
          </Link>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => router.replace(`/workspaces/${id}?tab=${value}`, { scroll: false })}
        className="gap-6"
      >
        <TabsList
          variant="line"
          aria-label="Workspace sections"
          className="w-full justify-start overflow-x-auto overflow-y-hidden border-b border-slate-200 p-0 group-data-horizontal/tabs:h-auto"
        >
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="h-auto flex-none rounded-none border-0 border-b-2 px-3 py-2.5 text-[13px] text-slate-400 after:hidden hover:text-slate-600 data-active:border-slate-900 data-active:text-slate-900"
            >
              <tab.icon size={14} />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="documents">
          {documents.length === 0 ? (
            <EmptyState title="No documents in this workspace">
              Use Upload to add the first one.
            </EmptyState>
          ) : (
            <ul className="bg-white rounded-xl border border-slate-200/80 divide-y divide-slate-50">
              {documents.map((doc) => (
                <li key={doc.id}>
                  <Link href={`/documents/${encodeURIComponent(doc.id)}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50/50 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">{doc.type}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] text-slate-700 font-medium truncate">{doc.name}</p>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {formatFileSize(doc.size)} · {count(doc.pages, "page")}
                      </div>
                    </div>
                    <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full border capitalize", getStatusColor(doc.status))}>
                      {doc.status}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="queries">
          {queries.length === 0 ? (
            <EmptyState title="No questions yet">
              Questions you ask that are answered from this workspace appear here.{" "}
              <Link href="/qa" className="font-semibold text-[#4318FF] underline">Ask a question</Link>
            </EmptyState>
          ) : (
            <ul className="bg-white rounded-xl border border-slate-200/80 divide-y divide-slate-50">
              {queries.map((q) => (
                <li key={q.id} className="px-5 py-3.5">
                  <p className="text-[13px] text-slate-700 font-medium">{q.question}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-400">
                    <span>{count(q.sourcesUsed, "source")}</span>
                    <span>{count(q.chunksRetrieved, "chunk")}</span>
                    <span>{formatRelativeTime(q.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="members">
          {members.length === 0 ? (
            <EmptyState title="No members" />
          ) : (
            <ul className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-3">
              {members.map((member) => (
                <li key={member.id} className="flex items-center gap-3">
                  <div aria-hidden="true" className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                    <span className="text-[10px] font-semibold text-slate-500">{getInitials(member.name)}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium text-slate-700">{member.name}</div>
                    <div className="text-[11px] text-slate-400">{member.email}</div>
                  </div>
                  <span className="text-[11px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full capitalize">{member.role}</span>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="activity">
          {activityLog.length === 0 ? (
            <EmptyState title="No activity yet" />
          ) : (
            <ul className="bg-white rounded-xl border border-slate-200/80 divide-y divide-slate-50">
              {activityLog.map((activity) => (
                <li key={activity.id} className="px-5 py-3.5">
                  <p className="text-[13px] text-slate-600">{activity.details ?? activity.action.replace(/_/g, " ")}</p>
                  <div className="text-[11px] text-slate-400 mt-1">
                    {activity.userName && `${activity.userName} · `}
                    {formatRelativeTime(activity.createdAt)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function WorkspaceDetailPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading workspace" />}>
      <WorkspaceDetail />
    </Suspense>
  );
}
