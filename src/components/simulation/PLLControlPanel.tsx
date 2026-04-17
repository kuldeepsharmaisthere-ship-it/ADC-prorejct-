'use client';

import React from 'react';
import { Settings2, Activity, Zap, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

interface ControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (val: number) => void;
}

function Slider({ label, value, min, max, step, unit, onChange }: ControlProps) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-[11px] font-medium uppercase tracking-wider text-gray-400">
        <span>{label}</span>
        <span className="text-blue-400">{value.toFixed(step >= 1 ? 0 : 2)}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400 transition-all"
      />
    </div>
  );
}

export function PLLControlPanel({
  params,
  setParams,
  isLocked,
  isPaused,
  onTogglePause,
  onReset,
  onApplyPreset
}: any) {
  return (
    <div className="w-80 h-full flex flex-col bg-white/40 backdrop-blur-3xl border-r border-black/5 p-6 overflow-y-auto overflow-x-hidden transition-all duration-500">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
          <Settings2 className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="font-bold text-gray-800 tracking-tight">System Settings</h2>
          <p className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">Real-time Parameters</p>
        </div>
      </div>

      <div className="space-y-8 flex-1">
        <section className="space-y-6">
          <Slider
            label="Input Frequency"
            value={params.inputFreq}
            min={1}
            max={20}
            step={0.1}
            unit=" Hz"
            onChange={(v) => setParams({ ...params, inputFreq: v })}
          />
          <Slider
            label="VCO Free-running"
            value={params.vcoFreeFreq}
            min={1}
            max={20}
            step={0.1}
            unit=" Hz"
            onChange={(v) => setParams({ ...params, vcoFreeFreq: v })}
          />
          <Slider
            label="Loop Gain (K)"
            value={params.loopGain}
            min={0}
            max={5}
            step={0.05}
            onChange={(v) => setParams({ ...params, loopGain: v })}
          />
          <Slider
            label="Noise Level"
            value={params.noiseLevel}
            min={0}
            max={1}
            step={0.01}
            onChange={(v) => setParams({ ...params, noiseLevel: v })}
          />
        </section>

        <section className="pt-6 border-t border-black/5 space-y-4">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Presets</h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'fast', label: 'Fast Lock', icon: Zap },
              { id: 'unstable', label: 'Unstable', icon: Activity },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => onApplyPreset(p.id)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/5 hover:bg-black/10 text-[11px] font-bold text-gray-700 transition-all border border-transparent hover:border-black/5"
              >
                <p.icon className="w-3 h-3 text-blue-500" />
                {p.label}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div className={clsx(
            "p-4 rounded-2xl flex items-center gap-3 border transition-all duration-700 shadow-sm",
            isLocked 
              ? "bg-emerald-50 border-emerald-200/50 text-emerald-800" 
              : "bg-amber-50 border-amber-200/50 text-amber-800"
          )}>
            <div className={clsx(
              "w-2 h-2 rounded-full animate-pulse",
              isLocked ? "bg-emerald-500" : "bg-amber-500"
            )} />
            <div className="flex-1">
              <span className="text-[11px] font-bold uppercase tracking-wider">Status</span>
              <p className="text-sm font-black italic">{isLocked ? 'SYSTEM LOCKED' : 'UNSYNCHRONIZED'}</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/50 border border-black/5 shadow-inner">
             <div className="flex items-center gap-2 mb-2 text-gray-500">
                <AlertCircle className="w-3 h-3 text-blue-500" />
                <span className="text-[10px] font-bold uppercase tracking-[0.05em]">System Intelligence</span>
             </div>
             <p className="text-xs text-gray-600 leading-relaxed leading-snug">
               {isLocked 
                 ? "System is in the **Hold-in Range**. The VCO phase is now precisely following the input signal with a constant phase error." 
                 : "System is in the **Acquisition Phase**. The multiplier is producing a beat frequency used by the LPF to generate a corrective control voltage."}
             </p>
          </div>
        </section>
      </div>

      <div className="pt-6 flex gap-2">
        <button
          onClick={onTogglePause}
          className={clsx(
            "flex-1 py-3 rounded-2xl font-bold text-xs tracking-wide transition-all",
            isPaused ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30" : "bg-black/5 text-gray-700 hover:bg-black/10"
          )}
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
        <button
          onClick={onReset}
          className="px-6 py-3 rounded-2xl bg-black/5 text-gray-700 font-bold text-xs hover:bg-red-50 hover:text-red-600 transition-all group"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
