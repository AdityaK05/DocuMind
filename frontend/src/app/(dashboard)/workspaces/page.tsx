"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, FolderKanban, FileText, Users, Clock } from "lucide-react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/states";
import { useApi } from "@/hooks/use-api";
import { formatRelativeTime } from "@/lib/utils";
import { createWorkspace, getWorkspaces } from "@/services/api";
import { useWorkspaceStore } from "@/stores/workspace-store";

export default function WorkspacesPage() {
  const { data, error, isLoading, reload } = useApi(getWorkspaces);
  const setWorkspaces = useWorkspaceStore((state) => state.setWorkspaces);
  const [isCreating, setIsCreating] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [createError, setCreateError] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newWorkspaceName.trim();
    if (!name || isCreating) return;

    setIsCreating(true);
    setCreateError("");
    try {
      const created = await createWorkspace(name);
      setWorkspaces([...(data ?? useWorkspaceStore.getState().workspaces), created]);
      setNewWorkspaceName("");
      reload();
    } catch (e) {
      setCreateError((e as Error).message);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
          Workspaces
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Organize documents into research projects and collections
        </p>
      </div>

      {error && <ErrorState message={error} onRetry={reload} />}
      {isLoading && !data && <LoadingState label="Loading workspaces" />}
      {data?.length === 0 && (
        <EmptyState title="No workspaces yet">
          Create a workspace to start uploading documents.
        </EmptyState>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {data?.map((ws) => (
          <Link
            key={ws.id}
            href={`/workspaces/${encodeURIComponent(ws.id)}`}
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
                <h2 className="text-[14px] font-semibold text-slate-800 group-hover:text-blue-600 transition-colors break-words">
                  {ws.name}
                </h2>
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
                <span>{ws.documentCount} {ws.documentCount === 1 ? "doc" : "docs"}</span>
              </div>
              <div className="flex items-center gap-1">
                <Users size={12} />
                <span>{ws.memberCount} {ws.memberCount === 1 ? "member" : "members"}</span>
              </div>
              <div className="flex items-center gap-1 ml-auto">
                <Clock size={12} />
                <span>{formatRelativeTime(ws.lastActivity)}</span>
              </div>
            </div>
          </Link>
        ))}

        <form
          onSubmit={handleCreate}
          className="bg-white rounded-xl border-2 border-dashed border-slate-200 p-5 flex flex-col items-center justify-center min-h-[140px] hover:border-slate-300 hover:bg-slate-50/50 transition-all"
        >
          <label htmlFor="workspace-name" className="sr-only">
            Workspace name
          </label>
          <input
            id="workspace-name"
            type="text"
            maxLength={100}
            placeholder="Workspace Name"
            value={newWorkspaceName}
            readOnly={isCreating}
            onChange={(e) => setNewWorkspaceName(e.target.value)}
            className="mb-3 px-3 py-1.5 text-sm border border-slate-200 rounded focus:outline-none focus:border-blue-500 text-center"
          />
          <button
            type="submit"
            disabled={!newWorkspaceName.trim() || isCreating}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded hover:bg-slate-800 transition-colors text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus size={16} />
            {isCreating ? "Creating..." : "Create Workspace"}
          </button>
          {createError && (
            <p role="alert" className="mt-3 text-center text-sm text-destructive">
              {createError}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
