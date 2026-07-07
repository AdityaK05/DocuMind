"use client";

import React from "react";
import { LogOut, Bell, Database, HardDrive, CheckCircle2, Zap } from "lucide-react";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.2 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

export function RightSidebar() {
  return (
    <aside className="fixed inset-y-0 right-0 z-40 w-[300px] bg-white border-l border-[#E9EDF7] flex flex-col pt-8 pb-6 px-6 overflow-y-auto">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
        className="flex justify-between items-center mb-10"
      >
        <span className="text-sm font-semibold text-[#2B3674]">Logout</span>
        <motion.button whileHover={{ scale: 1.1, rotate: 10 }} whileTap={{ scale: 0.9 }} className="text-[#A3AED0] hover:text-[#EE5D50] transition-colors">
          <LogOut size={18} />
        </motion.button>
      </motion.div>

      {/* Profile */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", bounce: 0.4 }}
        className="flex flex-col items-center mb-10"
      >
        <div className="relative mb-4">
          <motion.div whileHover={{ scale: 1.05 }} className="w-20 h-20 rounded-full border-4 border-[#F4F7FE] overflow-hidden flex items-center justify-center bg-[#E9EDF7] shadow-sm">
            <img src="/profile.png" alt="Aditya Kaushik" className="w-full h-full object-cover" />
          </motion.div>
          <motion.div 
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5, type: "spring" }}
            className="absolute bottom-0 right-0 w-6 h-6 bg-[#4318FF] text-white rounded-full flex items-center justify-center border-2 border-white text-lg font-bold"
          >
            +
          </motion.div>
        </div>
        <h3 className="text-lg font-bold text-[#2B3674]">Aditya Kaushik</h3>
        <span className="text-sm font-medium text-[#4318FF] bg-[#F4F7FE] px-3 py-0.5 rounded-full mt-1">Workspace Admin</span>
      </motion.div>

      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="flex-1 space-y-10">
        
        {/* System Metrics */}
        <div className="space-y-6">
          <motion.div variants={itemVariants}>
            <div className="flex justify-between items-end mb-2">
              <div className="flex gap-3 items-center">
                <span className="w-8 h-8 rounded-full bg-[#F4F7FE] flex items-center justify-center text-[#4318FF]">
                  <Database size={16} />
                </span>
                <div>
                  <div className="text-sm font-bold text-[#2B3674]">Vector Storage</div>
                  <div className="text-[11px] text-[#A3AED0]">Pinecone Free Tier</div>
                </div>
              </div>
              <span className="text-xs font-bold text-[#2B3674]">80%</span>
            </div>
            <div className="h-1.5 w-full bg-[#F4F7FE] rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }} animate={{ width: "80%" }} transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
                className="h-full bg-[#4318FF] rounded-full" 
              />
            </div>
          </motion.div>
          
          <motion.div variants={itemVariants}>
            <div className="flex justify-between items-end mb-2">
              <div className="flex gap-3 items-center">
                <span className="w-8 h-8 rounded-full bg-[#FFF2F0] flex items-center justify-center text-[#EE5D50]">
                  <HardDrive size={16} />
                </span>
                <div>
                  <div className="text-sm font-bold text-[#2B3674]">Local Disk</div>
                  <div className="text-[11px] text-[#A3AED0]">PDF Uploads</div>
                </div>
              </div>
              <span className="text-xs font-bold text-[#2B3674]">60%</span>
            </div>
            <div className="h-1.5 w-full bg-[#F4F7FE] rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }} animate={{ width: "60%" }} transition={{ duration: 1.5, ease: "easeOut", delay: 0.7 }}
                className="h-full bg-[#EE5D50] rounded-full" 
              />
            </div>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <motion.div variants={itemVariants}>
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-bold text-[#2B3674]">Recent Activity</h4>
            <div className="relative">
              <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ repeat: Infinity, duration: 2, repeatDelay: 5 }}>
                <Bell size={16} className="text-[#A3AED0]" />
              </motion.div>
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-[#EE5D50] rounded-full border-2 border-white" />
            </div>
          </div>

          <motion.div variants={containerVariants} className="space-y-4">
            {[
              { icon: <CheckCircle2 size={16}/>, title: "Document Indexed", date: "24 Sep 2023, Friday", color: "bg-[#F4F7FE] text-[#4318FF]" },
              { icon: <Zap size={16}/>, title: "LLM Query Executed", date: "29 Sep 2023, Wednesday", color: "bg-[#FFF2F0] text-[#EE5D50]" },
              { icon: <CheckCircle2 size={16}/>, title: "Pipeline Completed", date: "05 Oct 2023, Monday", color: "bg-[#F4F7FE] text-[#4318FF]" },
            ].map((item, i) => (
              <motion.div 
                key={i} 
                variants={itemVariants}
                whileHover={{ scale: 1.02, x: 5 }}
                className="flex gap-4 items-start cursor-pointer"
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm ${item.color} shadow-sm`}>
                  {item.icon}
                </div>
                <div>
                  <div className="text-[13px] font-bold text-[#2B3674]">{item.title}</div>
                  <div className="text-[11px] text-[#A3AED0]">{item.date}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>
    </aside>
  );
}
