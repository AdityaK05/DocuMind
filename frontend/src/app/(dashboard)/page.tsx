"use client";

import React, { useRef, useState } from "react";
import { Search, ArrowRight, Laptop, FileText, Activity, UploadCloud, Loader2 } from "lucide-react";
import { useBootstrapData } from "@/hooks/use-bootstrap-data";
import { motion } from "framer-motion";
import { uploadDocument } from "@/services/api";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1, 
    transition: { type: "spring", stiffness: 200, damping: 20 } 
  },
};

export default function DashboardPage() {
  const { dashboardMetrics, workspaces, documents } = useBootstrapData();
  const recentDocs = documents.slice(0, 4);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Default to the first workspace or prompt if needed
    const defaultWorkspaceId = workspaces[0]?.id || "ws_01";

    setIsUploading(true);
    try {
      await uploadDocument(file, defaultWorkspaceId);
      window.location.reload(); // Refresh to see the new document
    } catch (err) {
      console.error("Upload failed", err);
      alert("Upload failed. Ensure backend is running and Pinecone keys are valid.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      <input 
        type="file" 
        accept="application/pdf"
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
      />
      
      {/* Top Header */}
      <motion.div variants={cardVariants} className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-[#2B3674]">Dashboard</h1>
        <div className="flex items-center gap-4 text-[#A3AED0] text-sm font-medium">
          <span>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', weekday: 'long' })}</span>
          
          <motion.button 
            disabled={isUploading}
            onClick={handleUploadClick}
            whileHover={{ scale: 1.05 }} 
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 h-10 px-5 rounded-2xl bg-[#EE5D50] text-white shadow-sm font-semibold hover:bg-[#d94f43] transition-colors disabled:opacity-70"
          >
            {isUploading ? <Loader2 size={18} className="animate-spin" /> : <UploadCloud size={18} />}
            {isUploading ? "Uploading..." : "Quick Upload"}
          </motion.button>
          
          <motion.button 
            whileHover={{ scale: 1.1, rotate: 10 }} 
            whileTap={{ scale: 0.9 }}
            className="w-10 h-10 rounded-2xl bg-[#F4F7FE] flex items-center justify-center text-[#4318FF] shadow-sm"
          >
            <Search size={18} />
          </motion.button>
        </div>
      </motion.div>

      {/* Welcome Banner */}
      <motion.div 
        variants={cardVariants}
        whileHover={{ scale: 1.01 }}
        className="bg-[#FFF2F0] rounded-[32px] p-8 lg:p-10 flex justify-between items-center relative overflow-hidden shadow-sm"
      >
        <div className="max-w-md z-10">
          <motion.h2 
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            className="text-[28px] font-bold text-[#EE5D50] mb-3"
          >
            Welcome back, Aditya!
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            className="text-[#2B3674] font-medium leading-relaxed"
          >
            You've successfully indexed <span className="font-bold">{dashboardMetrics.processedDocuments || 14}</span> documents this week! <br/>
            Keep it up and improve your AI's knowledge base!
          </motion.p>
        </div>
        <div className="hidden md:flex absolute right-10 bottom-0 z-0">
          <motion.div 
            initial={{ y: 100 }} animate={{ y: 0 }} transition={{ type: "spring", bounce: 0.5, delay: 0.2 }}
            className="w-64 h-48 bg-[#FFE4E1] rounded-t-full flex items-end justify-center relative shadow-inner"
          >
             <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}>
               <Laptop size={120} className="text-[#EE5D50] mb-4 z-10" />
             </motion.div>
             <motion.div 
               initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: -5 }} transition={{ delay: 0.8, type: "spring" }}
               className="absolute top-10 -left-10 bg-white p-3 rounded-2xl shadow-[0_8px_20px_rgba(0,0,0,0.05)] text-xs font-bold text-[#4318FF]"
             >
               Indexed! ✨
             </motion.div>
          </motion.div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Documents */}
        <motion.div variants={cardVariants} className="bg-white rounded-[32px] p-8 shadow-sm border border-[#E9EDF7]">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-bold text-[#2B3674] flex items-center gap-2"><FileText size={20} className="text-[#4318FF]"/> Recent Documents</h3>
            <motion.button whileHover={{ x: 5 }} className="text-sm font-semibold text-[#A3AED0] flex items-center gap-1 hover:text-[#4318FF]">
              More <ArrowRight size={14} />
            </motion.button>
          </div>
          
          <div className="space-y-6">
            {recentDocs.map((doc, i) => {
              const progress = doc.status === 'indexed' ? 100 : (doc.status === 'processing' ? 40 : 15);
              const colors = ['bg-[#EE5D50]', 'bg-[#4318FF]', 'bg-[#4318FF]', 'bg-[#EE5D50]'];
              const color = colors[i % colors.length];
              
              return (
                <motion.div 
                  key={doc.id} 
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + (i * 0.1) }}
                  whileHover={{ scale: 1.02, x: 10 }}
                  className="flex items-center gap-4 cursor-pointer"
                >
                  <div className="w-32 text-sm font-bold text-[#2B3674] truncate">{doc.name.substring(0, 15)}...</div>
                  <div className="flex-1 h-1.5 bg-[#F4F7FE] rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1, delay: 0.6 + (i * 0.1) }}
                      className={`h-full ${color} rounded-full`} 
                    />
                  </div>
                  <div className="w-10 text-right text-sm font-bold text-[#A3AED0]">{progress}%</div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Activity Chart */}
        <motion.div variants={cardVariants} className="bg-white rounded-[32px] p-8 shadow-sm border border-[#E9EDF7]">
           <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-bold text-[#2B3674] flex items-center gap-2"><Activity size={20} className="text-[#EE5D50]"/> Query Activity</h3>
            <select className="text-sm font-semibold text-[#A3AED0] bg-transparent border-none outline-none cursor-pointer">
              <option>Last week</option>
            </select>
          </div>
          
          <div className="h-48 flex items-end justify-between gap-2 px-2 mt-4">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
              const h1 = Math.random() * 60 + 20;
              const h2 = Math.random() * 30 + 10;
              return (
                <div key={day} className="flex flex-col items-center gap-4 flex-1">
                  <motion.div 
                    whileHover={{ scaleY: 1.1 }}
                    className="w-full flex justify-center h-32 relative items-end origin-bottom cursor-pointer"
                  >
                    <motion.div 
                      initial={{ height: 0 }} animate={{ height: `${h1}%` }} transition={{ duration: 0.8, delay: 0.5 + (i * 0.05) }}
                      className="w-2.5 bg-[#4318FF] rounded-t-full absolute bottom-0" 
                    />
                    <motion.div 
                      initial={{ height: 0 }} animate={{ height: `${h2}%` }} transition={{ duration: 0.8, delay: 0.7 + (i * 0.05) }}
                      className="w-2.5 bg-[#EE5D50] rounded-b-full absolute top-0" 
                    />
                  </motion.div>
                  <span className="text-[11px] font-semibold text-[#A3AED0]">{day}</span>
                </div>
              );
            })}
          </div>
          
          <div className="flex justify-center gap-6 mt-6">
             <motion.div whileHover={{ scale: 1.1 }} className="flex items-center gap-2 text-xs font-semibold text-[#A3AED0]"><span className="w-2 h-2 rounded-full bg-[#EE5D50]"></span> Uploads</motion.div>
             <motion.div whileHover={{ scale: 1.1 }} className="flex items-center gap-2 text-xs font-semibold text-[#A3AED0]"><span className="w-2 h-2 rounded-full bg-[#4318FF]"></span> Queries</motion.div>
          </div>
        </motion.div>
      </div>

      {/* Workspaces */}
      <motion.div variants={cardVariants}>
         <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-[#2B3674]">Your Workspaces</h3>
            <motion.button whileHover={{ x: 5 }} className="text-sm font-semibold text-[#A3AED0] flex items-center gap-1 hover:text-[#4318FF]">
              More <ArrowRight size={14} />
            </motion.button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             {workspaces.slice(0,3).map((ws, i) => {
               const bgs = ['bg-[#4318FF]', 'bg-[#8997F4]', 'bg-[#EE5D50]'];
               return (
                 <motion.div 
                   key={ws.id} 
                   whileHover={{ scale: 1.05, y: -10, boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }}
                   whileTap={{ scale: 0.95 }}
                   transition={{ type: "spring", stiffness: 300 }}
                   className={`${bgs[i % bgs.length]} rounded-[32px] p-6 text-white relative overflow-hidden cursor-pointer shadow-sm`}
                 >
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center font-bold text-lg backdrop-blur-sm">{ws.name.charAt(0)}</div>
                      <ArrowRight size={16} className="opacity-70" />
                    </div>
                    <div className="text-sm font-medium opacity-80 mb-1">{ws.documentCount || 0} Documents</div>
                    <div className="text-xl font-bold">{ws.name}</div>
                    
                    {/* Decorative element */}
                    <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-white/10 rounded-full blur-xl" />
                 </motion.div>
               )
             })}
          </div>
      </motion.div>
    </motion.div>
  );
}
