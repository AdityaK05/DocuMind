"use client";

import React, { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Search, ArrowRight, Laptop, FileText, Activity, UploadCloud, Loader2 } from "lucide-react";
import { motion, type Variants } from "framer-motion";
import toast from "react-hot-toast";
import { UPLOAD_ACCEPT, validateUpload } from "@/components/documents/upload-rules";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/states";
import { useApi } from "@/hooks/use-api";
import { cn, getStatusColor } from "@/lib/utils";
import { getDashboard, getMe, getWorkspaces, uploadDocument, type DashboardData } from "@/services/api";
import type { Workspace } from "@/types";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.1 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 200, damping: 20 },
  },
};

const subscribeToNothing = () => () => {};
const formatToday = () =>
  new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", weekday: "long" });

const moreLinkClass = "text-sm font-semibold text-muted-foreground flex items-center gap-1 hover:text-[#4318FF]";

function QuickUpload({ workspaces, onUploaded }: { workspaces?: Workspace[]; onUploaded: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [choice, setChoice] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const workspaceId = workspaces?.find((w) => w.id === choice)?.id ?? workspaces?.[0]?.id;
  const buttonClass =
    "flex items-center gap-2 h-10 px-5 rounded-2xl bg-destructive text-white shadow-sm font-semibold hover:bg-[#B23227] transition-colors disabled:opacity-70";

  if (workspaces?.length === 0) {
    return (
      <Link href="/workspaces" className={buttonClass}>
        <UploadCloud size={18} /> Create a workspace to upload
      </Link>
    );
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !workspaceId) return;
    const invalid = validateUpload(file);
    if (invalid) {
      toast.error(`${file.name}: ${invalid}`);
      return;
    }

    setIsUploading(true);
    try {
      await uploadDocument(file, workspaceId);
      toast.success(`${file.name} uploaded`);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setIsUploading(false);
      onUploaded();
    }
  }

  return (
    <>
      {workspaces && workspaces.length > 1 && (
        <select
          aria-label="Workspace for quick upload"
          value={workspaceId}
          onChange={(e) => setChoice(e.target.value)}
          disabled={isUploading}
          className="h-10 max-w-48 rounded-2xl border border-[#E9EDF7] bg-white px-3 text-sm font-semibold text-[#2B3674]"
        >
          {workspaces.map((workspace) => (
            <option key={workspace.id} value={workspace.id}>
              {workspace.name}
            </option>
          ))}
        </select>
      )}
      <input ref={inputRef} type="file" accept={UPLOAD_ACCEPT} className="hidden" onChange={handleFileChange} />
      <motion.button
        type="button"
        disabled={isUploading || !workspaceId}
        onClick={() => inputRef.current?.click()}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={buttonClass}
      >
        {isUploading ? <Loader2 size={18} className="animate-spin" /> : <UploadCloud size={18} />}
        {isUploading ? "Uploading..." : "Quick Upload"}
      </motion.button>
    </>
  );
}

function formatDay(date: string, options: Intl.DateTimeFormatOptions) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
}

function ActivityChart({ days }: { days: DashboardData["queryActivity"] }) {
  const peak = Math.max(0, ...days.flatMap((day) => [day.uploads, day.queries]));
  if (peak === 0) {
    return (
      <p className="h-48 flex items-center justify-center text-center text-sm text-slate-600">
        No uploads or queries in the last 7 days.
      </p>
    );
  }
  // A multiple of 4 keeps every tick a whole number.
  const top = Math.ceil(peak / 4) * 4;
  const steps = [4, 3, 2, 1, 0];

  return (
    <>
      <div aria-hidden="true" className="flex gap-3 pt-2">
        <div className="flex h-40 flex-col justify-between text-right text-[11px] font-semibold text-muted-foreground tabular-nums">
          {steps.map((step) => (
            <span key={step} className="h-0 leading-[0]">
              {(top / 4) * step}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          <div className="absolute inset-x-0 top-0 flex h-40 flex-col justify-between">
            {steps.map((step) => (
              <div key={step} className="h-0 border-t border-[#E9EDF7]" />
            ))}
          </div>
          <div className="relative flex justify-between gap-2">
            {days.map((day, i) => (
              <div
                key={day.date}
                title={`${formatDay(day.date, { day: "numeric", month: "short" })}: ${day.queries} queries, ${day.uploads} uploads`}
                className="flex flex-1 flex-col items-center gap-3"
              >
                <div className="flex h-40 items-end gap-1">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(day.queries / top) * 100}%` }}
                    transition={{ duration: 0.8, delay: 0.5 + i * 0.05 }}
                    className="w-2.5 rounded-t-full bg-[#4318FF]"
                  />
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(day.uploads / top) * 100}%` }}
                    transition={{ duration: 0.8, delay: 0.7 + i * 0.05 }}
                    className="w-2.5 rounded-t-full bg-[#EE5D50]"
                  />
                </div>
                <span className="text-[11px] font-semibold text-muted-foreground">
                  {formatDay(day.date, { weekday: "short" })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="sr-only">
        <table>
          <caption>Uploads and your queries per day, last 7 days (UTC)</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Queries</th>
              <th scope="col">Uploads</th>
            </tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <tr key={day.date}>
                <th scope="row">{formatDay(day.date, { weekday: "long", day: "numeric", month: "long" })}</th>
                <td>{day.queries}</td>
                <td>{day.uploads}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center gap-6 mt-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <span className="w-2 h-2 rounded-full bg-[#EE5D50]" /> Uploads
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <span className="w-2 h-2 rounded-full bg-[#4318FF]" /> Queries
        </div>
      </div>
    </>
  );
}

export default function DashboardPage() {
  const dashboard = useApi(getDashboard);
  const workspaces = useApi(getWorkspaces);
  const me = useApi(getMe);
  const today = useSyncExternalStore(subscribeToNothing, formatToday, () => "");

  const data = dashboard.data;
  const recentDocs = data?.documents.slice(0, 4) ?? [];
  const failedCount = data?.documents.filter((d) => d.status === "failed").length ?? 0;
  const name = me.data?.user.name;

  function reload() {
    dashboard.reload();
    workspaces.reload();
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8">
      {/* Top Header */}
      <motion.div variants={cardVariants} className="flex flex-wrap justify-between items-center gap-4">
        <h1 className="text-2xl font-bold text-[#2B3674]">Dashboard</h1>
        <div className="flex flex-wrap items-center gap-4 text-muted-foreground text-sm font-medium">
          <span>{today}</span>
          <QuickUpload workspaces={workspaces.data} onUploaded={reload} />
          <motion.div whileHover={{ scale: 1.1, rotate: 10 }} whileTap={{ scale: 0.9 }}>
            <Link
              href="/search"
              aria-label="Search documents"
              className="w-10 h-10 rounded-2xl bg-[#F4F7FE] flex items-center justify-center text-[#4318FF] shadow-sm"
            >
              <Search size={18} />
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Welcome Banner */}
      <motion.div
        variants={cardVariants}
        whileHover={{ scale: 1.01 }}
        className="bg-[#FFF2F0] rounded-[32px] p-8 lg:p-10 flex justify-between items-center relative overflow-hidden shadow-sm min-h-40"
      >
        <div className="max-w-md z-10">
          <motion.h2
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            className="text-[28px] font-bold text-[#EE5D50] mb-3"
          >
            {name ? `Welcome back, ${name}!` : "Welcome back!"}
          </motion.h2>
          {data && (
            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
              className="text-[#2B3674] font-medium leading-relaxed"
            >
              {data.metrics.totalDocuments === 0 ? (
                "You have no documents yet. Upload one to start building your knowledge base."
              ) : (
                <>
                  <span className="font-bold">{data.metrics.processedDocuments}</span> of{" "}
                  <span className="font-bold">{data.metrics.totalDocuments}</span> documents indexed.
                  {data.metrics.pendingProcessing > 0 && ` ${data.metrics.pendingProcessing} still processing.`}
                  {failedCount > 0 && ` ${failedCount} failed.`}
                </>
              )}
            </motion.p>
          )}
        </div>
        <div aria-hidden="true" className="hidden md:flex absolute right-10 bottom-0 z-0">
          <motion.div
            initial={{ y: 100 }} animate={{ y: 0 }} transition={{ type: "spring", bounce: 0.5, delay: 0.2 }}
            className="w-64 h-48 bg-[#FFE4E1] rounded-t-full flex items-end justify-center relative shadow-inner"
          >
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}>
              <Laptop size={120} className="text-[#EE5D50] mb-4 z-10" />
            </motion.div>
            {data && data.metrics.processedDocuments > 0 && (
              <motion.div
                initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: -5 }} transition={{ delay: 0.8, type: "spring" }}
                className="absolute top-10 -left-10 bg-white p-3 rounded-2xl shadow-[0_8px_20px_rgba(0,0,0,0.05)] text-xs font-bold text-[#4318FF]"
              >
                Indexed! ✨
              </motion.div>
            )}
          </motion.div>
        </div>
      </motion.div>

      {dashboard.error && <ErrorState message={dashboard.error} onRetry={dashboard.reload} />}
      {!data && !dashboard.error && <LoadingState label="Loading dashboard" />}

      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Documents */}
          <div className="min-w-0 bg-white rounded-[32px] p-8 shadow-sm border border-[#E9EDF7]">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-lg font-bold text-[#2B3674] flex items-center gap-2">
                <FileText size={20} className="text-[#4318FF]" /> Recent Documents
              </h3>
              <Link href="/documents" aria-label="More documents" className={moreLinkClass}>
                More <ArrowRight size={14} />
              </Link>
            </div>

            {recentDocs.length === 0 ? (
              <EmptyState title="No documents yet">
                <Link href="/documents/upload" className="font-semibold text-[#4318FF] underline">
                  Upload a document
                </Link>
              </EmptyState>
            ) : (
              <ul className="space-y-4">
                {recentDocs.map((doc, i) => (
                  <motion.li
                    key={doc.id}
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                    whileHover={{ x: 6 }}
                  >
                    <Link href={`/documents/${doc.id}`} className="flex items-center justify-between gap-4 py-1">
                      <span className="min-w-0 truncate text-sm font-bold text-[#2B3674]">{doc.name}</span>
                      <span
                        className={cn(
                          "shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                          getStatusColor(doc.status)
                        )}
                      >
                        {doc.status}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            )}
          </div>

          {/* Activity Chart */}
          <div className="min-w-0 bg-white rounded-[32px] p-8 shadow-sm border border-[#E9EDF7]">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-[#2B3674] flex items-center gap-2">
                <Activity size={20} className="text-[#EE5D50]" /> Query Activity
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-600">
                Uploads and your queries per day, last 7 days (UTC)
              </p>
            </div>
            <ActivityChart days={data.queryActivity} />
          </div>
        </div>
      )}

      {/* Workspaces */}
      <motion.div variants={cardVariants}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-[#2B3674]">Your Workspaces</h3>
          <Link href="/workspaces" aria-label="More workspaces" className={moreLinkClass}>
            More <ArrowRight size={14} />
          </Link>
        </div>

        {workspaces.error && <ErrorState message={workspaces.error} onRetry={workspaces.reload} />}
        {!workspaces.data && !workspaces.error && <LoadingState label="Loading workspaces" rows={1} />}
        {workspaces.data?.length === 0 && (
          <EmptyState title="No workspaces yet">
            <Link href="/workspaces" className="font-semibold text-[#4318FF] underline">
              Create a workspace
            </Link>
          </EmptyState>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {workspaces.data?.slice(0, 3).map((ws, i) => {
            const bgs = ["bg-[#4318FF]", "bg-[#5B68C9]", "bg-destructive"];
            return (
              <motion.div
                key={ws.id}
                whileHover={{ scale: 1.05, y: -10, boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="min-w-0 rounded-[32px]"
              >
                <Link
                  href={`/workspaces/${ws.id}`}
                  className={`${bgs[i % bgs.length]} block h-full rounded-[32px] p-6 text-white relative overflow-hidden shadow-sm`}
                >
                  <div className="flex justify-between items-start mb-6">
                    <div aria-hidden="true" className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center font-bold text-lg backdrop-blur-sm">
                      {ws.name.charAt(0)}
                    </div>
                    <ArrowRight size={16} className="opacity-70" />
                  </div>
                  <div className="text-sm font-medium mb-1">
                    {ws.documentCount} {ws.documentCount === 1 ? "Document" : "Documents"}
                  </div>
                  <div className="text-xl font-bold break-words">{ws.name}</div>

                  {/* Decorative element */}
                  <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-white/10 rounded-full blur-xl" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
