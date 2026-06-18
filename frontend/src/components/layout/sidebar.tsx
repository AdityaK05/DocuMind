"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Search,
  MessageSquareText,
  Network,
  GitCompareArrows,
  FolderKanban,
  FileBarChart,
  Shield,
  Activity,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { useUIStore } from "@/stores/ui-store";
import { useWorkspaceStore } from "@/stores/workspace-store";
import { cn, getInitials } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Documents", href: "/documents", icon: FileText },
  { name: "Search", href: "/search", icon: Search },
  { name: "Q&A", href: "/qa", icon: MessageSquareText },
  { name: "Knowledge Graph", href: "/knowledge-graph", icon: Network },
  { name: "Compare", href: "/compare", icon: GitCompareArrows },
  { name: "Workspaces", href: "/workspaces", icon: FolderKanban },
  { name: "Reports", href: "/reports", icon: FileBarChart },
];

const adminNavigation = [
  { name: "Admin", href: "/admin", icon: Shield },
  { name: "Observability", href: "/observability", icon: Activity },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const { workspaces, activeWorkspaceId, setActiveWorkspace } =
    useWorkspaceStore();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-white border-r border-slate-200/80 flex flex-col transition-all duration-200 ease-in-out",
        sidebarCollapsed ? "w-[68px]" : "w-[260px]"
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-14 px-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">D</span>
          </div>
          {!sidebarCollapsed && (
            <span className="font-semibold text-slate-900 text-[15px] tracking-tight truncate">
              DocuMind
            </span>
          )}
        </div>
      </div>

      {/* Workspace Selector */}
      {!sidebarCollapsed && (
        <div className="px-3 py-3 border-b border-slate-100">
          <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider px-2 mb-2">
            Workspace
          </div>
          <div className="space-y-0.5">
            {workspaces.slice(0, 3).map((ws) => (
              <button
                key={ws.id}
                onClick={() => setActiveWorkspace(ws.id)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-left text-sm transition-colors",
                  activeWorkspaceId === ws.id
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                )}
              >
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: ws.color }}
                />
                <span className="truncate">{ws.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Navigation */}
      <nav className="flex-1 px-3 py-3 overflow-y-auto">
        <div className="space-y-0.5">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                title={sidebarCollapsed ? item.name : undefined}
                className={cn(
                  "flex items-center gap-3 px-2.5 py-2 rounded-lg text-[13.5px] font-medium transition-all duration-150",
                  isActive
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                )}
              >
                <item.icon
                  className={cn(
                    "flex-shrink-0",
                    isActive ? "text-white" : "text-slate-400"
                  )}
                  size={18}
                  strokeWidth={1.8}
                />
                {!sidebarCollapsed && <span>{item.name}</span>}
              </Link>
            );
          })}
        </div>

        {/* Admin Section */}
        <div className="mt-6 pt-4 border-t border-slate-100">
          {!sidebarCollapsed && (
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider px-2.5 mb-2">
              System
            </div>
          )}
          <div className="space-y-0.5">
            {adminNavigation.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  title={sidebarCollapsed ? item.name : undefined}
                  className={cn(
                    "flex items-center gap-3 px-2.5 py-2 rounded-lg text-[13.5px] font-medium transition-all duration-150",
                    isActive
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                  )}
                >
                  <item.icon
                    className={cn(
                      "flex-shrink-0",
                      isActive ? "text-white" : "text-slate-400"
                    )}
                    size={18}
                    strokeWidth={1.8}
                  />
                  {!sidebarCollapsed && <span>{item.name}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Collapse Toggle */}
      <div className="px-3 py-3 border-t border-slate-100">
        <button
          onClick={toggleSidebar}
          className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-[13px] text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRight size={18} strokeWidth={1.8} />
          ) : (
            <>
              <ChevronLeft size={18} strokeWidth={1.8} />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>

      {/* User */}
      {!sidebarCollapsed && (
        <div className="px-3 py-3 border-t border-slate-100">
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
              <span className="text-[11px] font-semibold text-slate-600">
                {getInitials("Sarah Chen")}
              </span>
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-medium text-slate-700 truncate">
                Sarah Chen
              </div>
              <div className="text-[11px] text-slate-400 truncate">Admin</div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
