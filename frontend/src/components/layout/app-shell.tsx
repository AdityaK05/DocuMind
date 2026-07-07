"use client";

import React from "react";
import { Sidebar } from "./sidebar";
import { RightSidebar } from "./right-sidebar";
import { useWorkspaceStore } from "@/stores/workspace-store";
import { getBootstrap } from "@/services/api";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const setWorkspaces = useWorkspaceStore((state) => state.setWorkspaces);
  const pathname = usePathname();

  React.useEffect(() => {
    let active = true;
    getBootstrap()
      .then((payload) => {
        if (active) setWorkspaces(payload.workspaces);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [setWorkspaces]);

  return (
    <div className="min-h-screen bg-[#F4F7FE] text-[#2B3674] font-sans">
      <Sidebar />
      <main className="transition-all duration-300 ease-in-out pt-8 pb-12 ml-[240px] mr-[300px] px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="w-full max-w-[1200px] mx-auto"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
      <RightSidebar />
    </div>
  );
}
