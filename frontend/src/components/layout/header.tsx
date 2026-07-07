"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Search, Bell, ChevronRight } from "lucide-react";
import { useUIStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

const routeTitles: Record<string, string> = {
  "/": "Dashboard",
  "/documents": "Documents",
  "/documents/upload": "Upload Documents",
  "/search": "Search",
  "/qa": "Question & Answer",
  "/knowledge-graph": "Knowledge Graph",
  "/compare": "Document Comparison",
  "/workspaces": "Workspaces",
  "/reports": "Reports",
  "/admin": "Admin Panel",
  "/observability": "RAG Observability",
};

function getBreadcrumbs(pathname: string) {
  if (pathname === "/") return [{ label: "Dashboard", href: "/" }];

  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs = [{ label: "Dashboard", href: "/" }];

  let currentPath = "";
  for (const segment of segments) {
    currentPath += `/${segment}`;
    const title = routeTitles[currentPath] || segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ");
    breadcrumbs.push({ label: title, href: currentPath });
  }

  return breadcrumbs;
}

export function Header() {
  const pathname = usePathname();
  const { sidebarCollapsed, setCommandPaletteOpen } = useUIStore();
  const breadcrumbs = getBreadcrumbs(pathname);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 h-16 bg-white/70 backdrop-blur-xl border-b border-white/70 shadow-[0_1px_0_rgba(15,23,42,0.04)] flex items-center justify-between px-4 sm:px-6 transition-all duration-200",
        sidebarCollapsed ? "ml-[68px]" : "ml-[260px]"
      )}
    >
      <nav className="flex items-center gap-2 text-[13px] overflow-hidden">
        {breadcrumbs.map((crumb, index) => (
          <React.Fragment key={crumb.href}>
            {index > 0 && (
              <ChevronRight
                size={12}
                className="text-slate-300 flex-shrink-0"
                strokeWidth={2}
              />
            )}
            <span
              className={cn(
                "transition-colors truncate",
                index === breadcrumbs.length - 1
                  ? "font-medium text-slate-900"
                  : "text-slate-400 hover:text-slate-600 cursor-pointer"
              )}
            >
              {crumb.label}
            </span>
          </React.Fragment>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="flex items-center gap-2 h-9 px-3.5 rounded-full border border-slate-200/80 bg-white text-slate-500 text-[12.5px] hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
        >
          <Search size={13} strokeWidth={2} />
          <span>Search</span>
          <kbd className="hidden sm:inline-flex h-5 items-center gap-0.5 rounded border border-slate-200 bg-white px-1.5 font-mono text-[10px] text-slate-400">
            ⌘K
          </kbd>
        </button>

        <button className="relative w-9 h-9 rounded-full border border-slate-200/80 bg-white flex items-center justify-center text-slate-400 hover:text-slate-600 hover:shadow-sm transition-all">
          <Bell size={16} strokeWidth={1.8} />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-sky-500 ring-2 ring-white" />
        </button>
      </div>
    </header>
  );
}
