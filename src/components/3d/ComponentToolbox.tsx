"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Zap, 
  Activity, 
  Cpu, 
  Battery, 
  Minus,
  ChevronRight,
  ChevronDown
} from "lucide-react";
import { ComponentType } from "@/lib/circuit/types";

interface ComponentEntry {
  type: ComponentType;
  label: string;
  icon: any;
}

const CATEGORIES = [
  {
    id: "passive",
    label: "Passive",
    icon: <Activity size={18} />,
    items: [
      { type: ComponentType.RESISTOR, label: "Resistor", icon: <Minus size={16} /> },
      { type: ComponentType.CAPACITOR, label: "Capacitor", icon: <Minus size={16} /> },
      { type: ComponentType.INDUCTOR, label: "Inductor", icon: <Minus size={16} /> },
    ]
  },
  {
    id: "active",
    label: "Active / Semi",
    icon: <Cpu size={18} />,
    items: [
      { type: ComponentType.DIODE, label: "Diode", icon: <Plus size={16} /> },
      { type: ComponentType.BJT, label: "Transistor (BJT)", icon: <Plus size={16} /> },
      { type: ComponentType.MOSFET, label: "MOSFET", icon: <Plus size={16} /> },
      { type: ComponentType.OPAMP, label: "Op-Amp", icon: <Plus size={16} /> },
    ]
  },
  {
    id: "power",
    label: "Power & Signal",
    icon: <Battery size={18} />,
    items: [
      { type: ComponentType.VOLTAGE_SOURCE, label: "DC Source", icon: <Battery size={16} /> },
      { type: ComponentType.CLOCK, label: "Signal Gen", icon: <Zap size={16} /> },
      { type: ComponentType.GROUND, label: "Ground", icon: <Minus size={16} /> },
    ]
  },
  {
    id: "digital",
    label: "Digital Logic",
    icon: <Cpu size={18} />,
    items: [
      { type: ComponentType.AND_GATE, label: "AND Gate", icon: <Plus size={16} /> },
      { type: ComponentType.OR_GATE, label: "OR Gate", icon: <Plus size={16} /> },
      { type: ComponentType.NOT_GATE, label: "NOT Gate", icon: <Plus size={16} /> },
    ]
  }
];

interface ComponentToolboxProps {
  onSelectItem: (type: ComponentType) => void;
  activeType: ComponentType | null;
}

export function ComponentToolbox({ onSelectItem, activeType }: ComponentToolboxProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["passive"]));

  const toggleCategory = (id: string) => {
    const next = new Set(expanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpanded(next);
  };

  return (
    <motion.div 
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      className="fixed left-4 top-20 bottom-24 w-64 bg-slate-900/80 backdrop-blur-xl border border-purple-500/20 rounded-2xl overflow-hidden flex flex-col z-40 shadow-2xl"
    >
      <div className="p-4 border-b border-purple-500/10 flex items-center justify-between">
        <h2 className="text-white font-bold flex items-center gap-2">
          <Plus size={18} className="text-cyan-400" />
          Toolbox
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <div key={cat.id} className="space-y-1">
            <button
              onClick={() => toggleCategory(cat.id)}
              className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-purple-500/10 text-gray-400 hover:text-white transition-colors"
            >
              <div className="flex items-center gap-2 text-sm font-semibold">
                {cat.icon}
                {cat.label}
              </div>
              {expanded.has(cat.id) ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>

            <AnimatePresence>
              {expanded.has(cat.id) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden space-y-1 ml-4"
                >
                  {cat.items.map((item) => (
                    <button
                      key={item.type}
                      onClick={() => onSelectItem(item.type)}
                      className={`w-full flex items-center gap-3 p-2 rounded-lg text-sm transition-all ${
                        activeType === item.type 
                          ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" 
                          : "text-gray-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <div className={`p-1 rounded ${activeType === item.type ? "bg-cyan-500/20" : "bg-slate-800"}`}>
                        {item.icon}
                      </div>
                      {item.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      <div className="p-4 bg-slate-950/50 border-t border-purple-500/10">
        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
          Editor Mode Active
        </p>
      </div>
    </motion.div>
  );
}
