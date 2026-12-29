"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, FileText, FolderOpen, Search, Settings, ShieldQuestion, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, type Variants } from "framer-motion";
import { useUIStore } from "@/stores/ui-store";
import { LogoutButton } from "./logout-button";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Documents", href: "/documents", icon: FileText },
  { label: "Workspaces", href: "/workspaces", icon: FolderOpen },
  { label: "Search", href: "/search", icon: Search },
  { label: "Q&A", href: "/qa", icon: ShieldQuestion },
  { label: "Settings", href: "/settings", icon: Settings },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

export function Sidebar() {
  const pathname = usePathname();
  const open = useUIStore((state) => state.sidebarMobileOpen);
  const setOpen = useUIStore((state) => state.setSidebarMobileOpen);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (open) closeButtonRef.current?.focus();
  }, [open]);

  return (
    <aside
      id="primary-sidebar"
      className={cn(
        "fixed inset-y-0 left-0 z-50 w-[240px] overflow-y-auto bg-white border-r border-[#E9EDF7] flex-col pt-8 pb-6 px-4",
        open ? "flex" : "hidden lg:flex",
      )}
    >
      {/* Logo */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="flex items-center justify-between px-2 mb-12"
      >
        <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-lg">
          <span aria-hidden="true" className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#4318FF] text-white font-bold text-lg">
            D
          </span>
          <span className="font-bold text-xl text-[#2B3674]">DocuMind</span>
        </Link>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close navigation menu"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-[#2B3674] hover:bg-[#F4F7FE] lg:hidden"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </motion.div>

      {/* Nav */}
      <motion.nav 
        aria-label="Primary"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex-1 space-y-2"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
          return (
            <motion.div key={item.href} variants={itemVariants}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-4 px-4 py-3 rounded-xl transition-colors duration-200 relative group",
                  isActive 
                    ? "bg-white text-[#4318FF] font-semibold" 
                    : "text-muted-foreground hover:bg-[#F4F7FE] hover:text-[#2B3674]"
                )}
              >
                {isActive && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute left-0 w-1.5 h-8 bg-[#4318FF] rounded-r-full" 
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <motion.div whileHover={{ scale: 1.1, rotate: 5 }} whileTap={{ scale: 0.9 }}>
                  <item.icon size={20} className={isActive ? "text-[#4318FF]" : "group-hover:text-[#4318FF] transition-colors"} />
                </motion.div>
                <span className="text-[15px] z-10">{item.label}</span>
              </Link>
            </motion.div>
          );
        })}
      </motion.nav>

      <LogoutButton className="mt-4 w-full px-4 xl:hidden" />
    </aside>
  );
}
