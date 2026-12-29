"use client";

import React from "react";
import { motion } from "framer-motion";
import { LogoutButton } from "@/components/layout/logout-button";
import { useAuthStore } from "@/stores/auth-store";

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);
  if (!user) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-[#2B3674]">Settings</h1>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 24, delay: 0.1 }}
        className="bg-white rounded-[32px] p-6 sm:p-8 shadow-sm border border-[#E9EDF7]"
      >
        <h2 className="text-xl font-bold text-[#2B3674] mb-6">Account</h2>
        <dl className="space-y-4">
          {[
            { label: "Name", value: user.name },
            { label: "Email", value: user.email },
            { label: "Role", value: user.role.charAt(0).toUpperCase() + user.role.slice(1) },
          ].map((field) => (
            <div key={field.label} className="grid gap-1 sm:grid-cols-[8rem_1fr]">
              <dt className="text-sm text-slate-500">{field.label}</dt>
              <dd className="min-w-0 break-words text-sm font-semibold text-[#2B3674]">{field.value}</dd>
            </div>
          ))}
        </dl>
        <LogoutButton className="mt-8 rounded-2xl border border-[#E9EDF7] px-4" />
      </motion.div>
    </motion.div>
  );
}
