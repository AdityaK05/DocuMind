"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, FolderOpen, Search, Settings, ShieldQuestion, Database, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Workspaces", href: "/workspaces", icon: FolderOpen },
  { label: "Search", href: "/search", icon: Search },
  { label: "Q&A", href: "/qa", icon: ShieldQuestion, badge: 1 },
  { label: "Settings", href: "/settings", icon: Settings },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-[240px] bg-white border-r border-[#E9EDF7] flex flex-col pt-8 pb-6 px-4">
      {/* Logo */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="flex items-center gap-3 px-2 mb-12"
      >
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#4318FF] text-white font-bold text-lg">
          D
        </div>
        <span className="font-bold text-xl text-[#2B3674]">DocuMind</span>
      </motion.div>

      {/* Nav */}
      <motion.nav 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex-1 space-y-2"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <motion.div key={item.href} variants={itemVariants}>
              <Link
                href={item.href}
                className={cn(
                  "flex items-center gap-4 px-4 py-3 rounded-xl transition-colors duration-200 relative group",
                  isActive 
                    ? "bg-white text-[#4318FF] font-semibold" 
                    : "text-[#A3AED0] hover:bg-[#F4F7FE] hover:text-[#2B3674]"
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
                {item.badge && (
                  <motion.span 
                    initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 1 }}
                    className="absolute right-4 w-2 h-2 rounded-full bg-[#EE5D50]" 
                  />
                )}
              </Link>
            </motion.div>
          );
        })}
      </motion.nav>


    </aside>
  );
}
