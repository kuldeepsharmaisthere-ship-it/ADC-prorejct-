'use client';

import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { SignalCanvas } from './SignalCanvas';

interface GraphProps {
  data: any[];
  historyRef: React.RefObject<any[]>;
  isLocked: boolean;
}

export function PLLGraphDisplay({ data, historyRef, isLocked }: GraphProps) {
  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-gray-50/50">
      
      {/* Waveform Visualization */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-black/5">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Time Domain Visualization (Oscilloscope)</h3>
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
              <span className="text-[10px] font-bold text-gray-500 uppercase">Input</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
              <span className="text-[10px] font-bold text-gray-500 uppercase">VCO</span>
            </div>
          </div>
        </div>
        <div className="h-72 w-full">
          <SignalCanvas 
            dataRef={historyRef}
            keys={[
              { key: 'input', color: '#3B82F6', width: 3 },
              { key: 'vco', color: '#F59E0B', width: 3 }
            ]}
            domain={[-1.5, 1.5]}
            persistence={0.7}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Vector Scope (Phase Relationship) */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-black/5 flex flex-col items-center">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 mb-6 self-start">Phase Vector Scope</h3>
          <div className="relative w-40 h-40">
            {/* Background Circle */}
            <div className="absolute inset-0 border-2 border-dashed border-gray-100 rounded-full" />
            <div className="absolute inset-[15%] border border-gray-50 rounded-full" />
            
            {/* Input Vector */}
            <div 
              className="absolute top-1/2 left-1/2 w-1/2 h-0.5 bg-blue-500 origin-left"
              style={{ transform: `rotate(${-(data[data.length-1]?.phi_in || 0) * (180/Math.PI)}deg)` }}
            >
              <div className="absolute right-0 -top-1 w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
            </div>

            {/* VCO Vector */}
            <div 
              className="absolute top-1/2 left-1/2 w-[45%] h-1 bg-amber-500 origin-left"
              style={{ transform: `rotate(${-(data[data.length-1]?.phi_vco || 0) * (180/Math.PI)}deg)` }}
            >
              <div className="absolute right-0 -top-1 w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.8)]" />
            </div>

            {/* Center Hub */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-gray-900 border-2 border-white shadow-xl" />
          </div>
          <div className="mt-6 text-center">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Vector Alignment</p>
            <p className={isLocked ? "text-emerald-500 font-bold text-xs" : "text-amber-500 font-bold text-xs"}>
              {isLocked ? "COHERENT PHASE" : "ACQUIRING..."}
            </p>
          </div>
        </div>

        {/* Phase Error Trend */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-black/5">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 mb-6">Phase Error ($v_d$)</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorError" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isLocked ? "#10B981" : "#EF4444"} stopOpacity={0.1}/>
                    <stop offset="95%" stopColor={isLocked ? "#10B981" : "#EF4444"} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis hide />
                <YAxis domain={[-1.2, 1.2]} hide />
                <Area 
                  type="monotone" 
                  dataKey="error" 
                  stroke={isLocked ? "#10B981" : "#EF4444"} 
                  fillOpacity={1} 
                  fill="url(#colorError)" 
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Control Voltage Trend */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-black/5">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 mb-6">Control Voltage ($v_c$)</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis hide />
                <YAxis domain={['auto', 'auto']} hide />
                <Line 
                  type="monotone" 
                  dataKey="control" 
                  stroke="#8B5CF6" 
                  strokeWidth={2} 
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
        <p className="text-[10px] text-blue-600 font-medium leading-relaxed">
          <span className="font-bold">Pro Tip:</span> In a locked state, the control voltage stabilizes and the VCO phase tracks the input phase. Increase Loop Gain (K) to speed up locking, but beware—excessive gain can lead to frequency oscillations and potential instability.
        </p>
      </div>
    </div>
  );
}
