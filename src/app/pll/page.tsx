'use client';

import React from 'react';
import * as motion from "framer-motion/client";
import { Cpu, Activity, Info } from 'lucide-react';
import PLLSimulator from '@/components/simulation/PLLSimulator';

export default function PLLPage() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center border border-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
            <Cpu className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Phase-Locked Loop Lab</h1>
            <p className="text-gray-400 text-sm">Advanced Synchronization & Frequency Synthesis Engine</p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 rounded-full border border-emerald-500/20">
          <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold">Real-time Simulation Active</span>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <PLLSimulator />
      </div>

      <div className="mt-6 flex gap-4">
        <div className="flex-1 p-4 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-400 mt-0.5" />
          <p className="text-xs text-gray-400 leading-relaxed">
            <span className="text-white font-bold tracking-wide uppercase mr-2 text-[10px]">What is a PLL?</span>
            A Phase-Locked Loop is a control system that generates an output signal whose phase is related to the phase of an input signal. It's the "heart" of modern electronics—used in radio receivers, frequency synthesizers, and clock recovery in high-speed digital data.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
