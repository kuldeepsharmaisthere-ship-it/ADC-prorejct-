'use client';

import { useState, useMemo, useEffect } from "react";
import { 
  Activity, 
  Settings2, 
  Info, 
  ChevronRight, 
  TrendingUp, 
  Zap,
  Play
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { clsx } from "clsx";
import * as motion from "framer-motion/client";
import { PRESETS, SimulationPreset } from "@/components/simulation/presets";

export default function SimulationPage() {
  const [activePreset, setActivePreset] = useState<SimulationPreset>(PRESETS[0]);
  const [params, setParams] = useState<Record<string, number>>(
    Object.fromEntries(activePreset.controls.map(c => [c.id, c.default]))
  );

  // Sync params when preset changes
  useEffect(() => {
    setParams(Object.fromEntries(activePreset.controls.map(c => [c.id, c.default])));
  }, [activePreset]);

  const data = useMemo(() => activePreset.getData(params), [activePreset, params]);

  const handleParamChange = (id: string, val: number) => {
    setParams(prev => ({ ...prev, [id]: val }));
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full flex flex-col -m-6 overflow-hidden bg-gradient-to-b from-black/20 to-black/40"
    >
      {/* Top Header & Horizontal Preset Tabs */}
      <div className="flex-shrink-0 border-b border-white/10 bg-black/40 backdrop-blur-md z-20">
        
        {/* Title Bar */}
        <div className="px-8 py-6 flex items-start justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center border border-green-500/30">
              <Zap className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono font-bold text-green-400/80 uppercase tracking-widest">
                  Simulation Lab
                </span>
                <ChevronRight className="w-3 h-3 text-gray-700" />
                <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                  {activePreset.name}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-white leading-tight">{activePreset.name}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 rounded-full border border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.1)]">
            <Activity className="w-4 h-4 text-green-400 animate-pulse" />
            <span className="text-[10px] font-mono text-green-300 uppercase tracking-tighter">Live calculation • Active</span>
          </div>
        </div>

        {/* Horizontal Presets Scroller */}
        <div className="px-8 pb-4">
          <p className="text-gray-400 text-sm max-w-4xl mb-4 leading-relaxed">{activePreset.description}</p>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none snap-x">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => setActivePreset(preset)}
                className={clsx(
                  "flex items-center gap-2.5 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all border snap-center",
                  activePreset.id === preset.id 
                    ? "bg-green-500/20 border-green-500/40 text-green-300 shadow-[0_0_15px_rgba(34,197,94,0.15)]" 
                    : "bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:text-gray-200"
                )}
              >
                <div className={clsx(
                  "w-1.5 h-1.5 rounded-full transition-shadow",
                  activePreset.id === preset.id ? "bg-green-400 shadow-[0_0_6px_rgba(34,197,94,0.8)]" : "bg-gray-600"
                )} />
                <span className="text-xs font-bold tracking-wide">{preset.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row p-8 gap-8 min-h-0 overflow-y-auto">
        
        {/* Chart Area */}
        <div className="flex-1 glass-panel border border-white/10 bg-black/40 rounded-3xl p-8 flex flex-col relative group min-h-[400px]">
          <div className="absolute top-6 left-6 flex items-center gap-2 pointer-events-none z-10">
            <TrendingUp className="w-4 h-4 text-green-400/80" />
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest bg-black/40 px-2 py-1 rounded backdrop-blur-md border border-white/5">
              {activePreset.yAxisLabel} vs {activePreset.xAxisLabel}
            </span>
          </div>

          <div className="flex-1 w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              {['sampling', 'quantization'].includes(activePreset.id) ? (
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis 
                    dataKey="x" 
                    type="number"
                    domain={['auto', 'auto']}
                    hide 
                  />
                  <YAxis 
                    stroke="rgba(255,255,255,0.2)" 
                    tick={{fill: 'rgba(255,255,255,0.4)', fontSize: 10}}
                    domain={[-1.2, 1.2]}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(0,0,0,0.85)', border: 'none', borderRadius: '12px' }}
                    itemStyle={{ fontSize: '12px' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="original" 
                    stroke="#4ade80" 
                    strokeWidth={1} 
                    dot={false}
                    strokeOpacity={0.3}
                  />
                  <Line 
                    type="stepAfter" 
                    dataKey="sampled" 
                    stroke="#4ade80" 
                    strokeWidth={2} 
                    dot={{ r: 3, fill: '#4ade80', strokeWidth: 0 }}
                  />
                </LineChart>
              ) : (
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorY" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4ade80" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#4ade80" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                  <XAxis 
                    dataKey="x" 
                    type="number"
                    domain={['auto', 'auto']}
                    hide 
                  />
                  <YAxis 
                    stroke="rgba(255,255,255,0.2)" 
                    tick={{fill: 'rgba(255,255,255,0.5)', fontSize: 10}}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(0,0,0,0.85)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ color: '#4ade80', fontSize: '12px', fontWeight: 'bold' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="y" 
                    stroke="#4ade80" 
                    strokeWidth={2.5} 
                    fillOpacity={1} 
                    fill="url(#colorY)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
          
          <div className="absolute bottom-6 right-8 opacity-40 hover:opacity-100 transition-opacity z-10 pointer-events-none">
             <div className="text-[10px] font-mono text-gray-500 bg-black/40 px-2 py-1 rounded backdrop-blur-md border border-white/5">
                REALTIME_ENGINE_V1.2
             </div>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="w-full lg:w-[360px] flex flex-col gap-6 flex-shrink-0">
          <div className="glass-panel border border-white/10 bg-white/5 rounded-3xl p-8 shadow-xl">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                 <Settings2 className="w-4 h-4 text-green-400" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Parameters</h3>
            </div>
            
            <div className="space-y-8">
              {activePreset.controls.map((control) => (
                <div key={control.id} className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <label className="text-gray-300 font-medium">{control.label}</label>
                    <span className="font-mono text-green-300 px-2.5 py-1 bg-green-500/10 border border-green-500/20 rounded-md tracking-wider">
                      {params[control.id]}
                    </span>
                  </div>
                  <div className="relative group/slider">
                    <input 
                      type="range"
                      min={control.min}
                      max={control.max}
                      step={control.step}
                      value={params[control.id]}
                      onChange={(e) => handleParamChange(control.id, parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-green-400 focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel border border-brand-green/20 bg-gradient-to-br from-green-500/10 to-transparent rounded-3xl p-8 flex-1 relative overflow-hidden group shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
            <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center border border-green-500/30">
                 <Info className="w-4 h-4 text-green-400" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Engine Insights</h3>
            </div>
            <div className="space-y-5 relative z-10">
               <div className="p-5 rounded-2xl bg-black/40 border border-white/10 text-[13px] text-gray-300 leading-relaxed italic shadow-inner">
                 "The interaction between frequency components determines the spectral efficiency and noise immunity of the system."
               </div>
               <div className="text-[13px] text-gray-400 leading-relaxed font-medium">
                 Adjust the sliders to see how the mathematical model reacts in real-time. This engine utilizes discrete-time calculation arrays for high-fidelity signal rendering.
               </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
