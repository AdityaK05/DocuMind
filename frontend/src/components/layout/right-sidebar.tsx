"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Database, FileText, CheckCircle2 } from "lucide-react";
import { motion, type Variants } from "framer-motion";
import { LogoutButton } from "./logout-button";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { useApi } from "@/hooks/use-api";
import { getDashboard } from "@/services/api";
import { useAuthStore } from "@/stores/auth-store";
import { formatNumber, getInitials } from "@/lib/utils";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.2 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

const formatDate = (value: string) =>
  new Date(value).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });

export function RightSidebar() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const { data, error, isLoading, reload } = useApi(getDashboard, pathname);

  if (!user) return null;

  return (
    <aside
      aria-label="Account and recent activity"
      className="hidden xl:flex fixed inset-y-0 right-0 z-40 w-[300px] bg-white border-l border-[#E9EDF7] flex-col pt-8 pb-6 px-6 overflow-y-auto"
    >
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
        className="mb-6"
      >
        <LogoutButton className="w-full" />
      </motion.div>

      {/* Profile */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", bounce: 0.4 }}
        className="flex flex-col items-center mb-10"
      >
        <div aria-hidden="true" className="mb-4 w-20 h-20 rounded-full border-4 border-[#F4F7FE] flex items-center justify-center bg-[#E9EDF7] text-2xl font-bold text-[#4318FF] shadow-sm">
          {getInitials(user.name)}
        </div>
        <h2 className="max-w-full break-words text-center text-lg font-bold text-[#2B3674]">{user.name}</h2>
        <span className="text-sm font-medium capitalize text-[#4318FF] bg-[#F4F7FE] px-3 py-0.5 rounded-full mt-1">{user.role}</span>
      </motion.div>

      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="flex-1 space-y-10">
        
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : isLoading || !data ? (
          <LoadingState label="Loading recent activity" />
        ) : (
          <>
            <motion.dl variants={itemVariants} className="space-y-4">
              {[
                { label: "Documents", value: data.metrics.totalDocuments, icon: FileText, color: "bg-[#F4F7FE] text-[#4318FF]" },
                { label: "Indexed chunks", value: data.metrics.vectorChunks, icon: Database, color: "bg-[#FFF2F0] text-[#EE5D50]" },
              ].map((metric) => (
                <div key={metric.label} className="flex items-center gap-3">
                  <dt className="flex flex-1 items-center gap-3 text-sm font-bold text-[#2B3674]">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center ${metric.color}`}>
                      <metric.icon size={16} aria-hidden="true" />
                    </span>
                    {metric.label}
                  </dt>
                  <dd className="text-sm font-bold text-[#2B3674]">{formatNumber(metric.value)}</dd>
                </div>
              ))}
            </motion.dl>

            <motion.section variants={itemVariants}>
              <h2 className="mb-6 font-bold text-[#2B3674]">Recent Activity</h2>
              {data.activityLog.length === 0 ? (
                <p className="text-sm text-slate-600">No activity yet.</p>
              ) : (
                <ul className="space-y-4">
                  {data.activityLog.slice(0, 5).map((entry) => (
                    <li key={entry.id} className="flex gap-4 items-start">
                      <span className="w-8 h-8 shrink-0 rounded-xl flex items-center justify-center bg-[#F4F7FE] text-[#4318FF] shadow-sm">
                        <CheckCircle2 size={16} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 break-words">
                        <div className="text-[13px] font-bold text-[#2B3674]">{entry.details || entry.action.replace(/_/g, " ")}</div>
                        <time dateTime={entry.createdAt} className="text-[11px] text-slate-500">{formatDate(entry.createdAt)}</time>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </motion.section>
          </>
        )}
      </motion.div>
    </aside>
  );
}
