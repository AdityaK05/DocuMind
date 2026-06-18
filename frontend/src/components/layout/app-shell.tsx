"use client";

import React from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { useUIStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { sidebarCollapsed } = useUIStore();

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Sidebar />
      <Header />
      <main
        className={cn(
          "transition-all duration-200 pt-4 pb-12 px-6",
          sidebarCollapsed ? "ml-[68px]" : "ml-[260px]"
        )}
      >
        <div className="max-w-[1400px] mx-auto animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
}
