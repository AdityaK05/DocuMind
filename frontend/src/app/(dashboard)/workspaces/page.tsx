"use client";

import React, { useState } from "react";
import { Plus, FolderKanban, FileText, Users, Clock } from "lucide-react";
import { useBootstrapData } from "@/hooks/use-bootstrap-data";
import { formatRelativeTime } from "@/lib/utils";
import { createWorkspace } from "@/services/api";

export default function WorkspacesPage() {
  const { workspaces } = useBootstrapData();
  const [isCreating, setIsCreating] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState("");

  const handleCreate = async () => {
    if (!newWorkspaceName.trim()) return;
    setIsCreating(true);
    try {
      await createWorkspace(newWorkspaceName);
      window.location.reload(); // Quickest way to refresh state
    } catch (e) {
      console.error(e);
    } finally {
      setIsCreating(false);
      setNewWorkspaceName("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
            Workspaces
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Organize documents into research projects and collections
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {workspaces.map((ws) => (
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
                <span>{ws.documentCount || 0} docs</span>
              </div>
              <div className="flex items-center gap-1">
                <Users size={12} />
                <span>1 member</span>
              </div>
              <div className="flex items-center gap-1 ml-auto">
                <Clock size={12} />
                <span>Just now</span>
              </div>
            </div>
          </a>
        ))}

        <div className="bg-white rounded-xl border-2 border-dashed border-slate-200 p-5 flex flex-col items-center justify-center min-h-[140px] hover:border-slate-300 hover:bg-slate-50/50 transition-all group">
          <input 
            type="text" 
            placeholder="Workspace Name" 
            value={newWorkspaceName}
            onChange={e => setNewWorkspaceName(e.target.value)}
            className="mb-3 px-3 py-1.5 text-sm border border-slate-200 rounded focus:outline-none focus:border-blue-500 text-center"
          />
          <button 
            disabled={isCreating}
            onClick={handleCreate}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded hover:bg-slate-800 transition-colors text-sm font-medium"
          >
            <Plus size={16} />
            {isCreating ? "Creating..." : "Create Workspace"}
          </button>
        </div>
      </div>
    </div>
  );
}
