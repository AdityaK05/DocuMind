"use client";

import React from "react";
import { motion } from "framer-motion";
import { Settings as SettingsIcon } from "lucide-react";

export default function SettingsPage() {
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
        className="bg-white rounded-[32px] p-8 shadow-sm border border-[#E9EDF7] min-h-[400px] flex flex-col items-center justify-center text-center"
      >
        <div className="w-16 h-16 bg-[#F4F7FE] rounded-2xl flex items-center justify-center mb-4 text-[#4318FF]">
          <SettingsIcon size={32} />
        </div>
        <h2 className="text-xl font-bold text-[#2B3674] mb-2">Settings Hub</h2>
        <p className="text-[#A3AED0] max-w-sm">
          Configure your workspace preferences, manage API keys, and adjust your AI agent settings here. (Coming soon)
        </p>
      </motion.div>
    </motion.div>
  );
}
