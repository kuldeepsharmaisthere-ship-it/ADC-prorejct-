"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  Zap,
  Info,
  ChevronDown,
  ChevronUp,
  Settings,
  Check,
  Trash2,
} from "lucide-react";
import { ComponentType } from "@/lib/circuit/types";

interface ControlPanelProps {
  isRunning: boolean;
  timeScale: number;
  simulationMode: "continuous" | "step" | "analysis";
  selectedComponentId?: string;
  selectedComponent?: any;
  onPlayPause: () => void;
  onReset: () => void;
  onTimeScaleChange: (scale: number) => void;
  onModeChange: (mode: "continuous" | "step" | "analysis") => void;
  onTypeChange: (id: string, type: ComponentType) => void;
  onParameterChange: (parameter: string, value: number) => void;
  onVisualizationChange?: (setting: string, value: boolean) => void;
  onRemoveComponent: (id: string) => void;
}

export function ControlPanel({
  isRunning,
  timeScale,
  simulationMode,
  selectedComponentId,
  selectedComponent,
  onPlayPause,
  onReset,
  onTimeScaleChange,
  onModeChange,
  onTypeChange,
  onParameterChange,
  onVisualizationChange,
  onRemoveComponent,
}: ControlPanelProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["simulation", "visualization"])
  );

  const toggleSection = (section: string) => {
    const newSections = new Set(expandedSections);
    if (newSections.has(section)) {
      newSections.delete(section);
    } else {
      newSections.add(section);
    }
    setExpandedSections(newSections);
  };

  return (
    <motion.div
      initial={{ x: 400 }}
      animate={{ x: 0 }}
      exit={{ x: 400 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className="fixed right-0 top-16 h-[calc(100vh-6rem)] w-80 glass-panel overflow-y-auto m-4 scrollbar-thin scrollbar-thumb-purple-600 scrollbar-track-slate-900 border-l-0 shadow-[0_0_30px_rgba(147,51,234,0.1)]"
    >
      <div className="p-6 space-y-6">
        {/* Simulation Controls */}
        <Section
          title="Simulation"
          section="simulation"
          expanded={expandedSections.has("simulation")}
          onToggle={toggleSection}
        >
          <div className="space-y-4">
            {/* Play/Pause */}
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(59, 130, 246, 0.4)" }}
                whileTap={{ scale: 0.95 }}
                onClick={onPlayPause}
                className="flex-1 bg-gradient-to-r from-blue-600/80 to-blue-700/80 hover:from-blue-500 hover:to-blue-600 text-white py-2 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all border border-blue-400/30"
              >
                {isRunning ? <Pause size={20} /> : <Play size={20} />}
                {isRunning ? "Pause" : "Play"}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(239, 68, 68, 0.4)" }}
                whileTap={{ scale: 0.95 }}
                onClick={onReset}
                className="flex-1 bg-gradient-to-r from-red-600/80 to-red-700/80 hover:from-red-500 hover:to-red-600 text-white py-2 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all border border-red-400/30"
              >
                <RotateCcw size={20} />
                Reset
              </motion.button>
            </div>

            {/* Time Scale */}
            <div>
              <label className="text-sm font-semibold text-purple-200 block mb-2">
                Time Scale: {timeScale.toFixed(1)}x
              </label>
              <input
                type="range"
                min="0.1"
                max="5"
                step="0.1"
                value={timeScale}
                onChange={(e) => onTimeScaleChange(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>0.1x</span>
                <span>5x</span>
              </div>
            </div>

            {/* Mode Selection */}
            <div>
              <label className="text-sm font-semibold text-purple-200 block mb-2">
                Mode
              </label>
              <select 
                value={simulationMode}
                onChange={(e) => onModeChange(e.target.value as any)}
                className="w-full bg-slate-800 border border-purple-500/30 rounded-lg py-2 px-3 text-white text-sm focus:outline-none focus:border-purple-400"
              >
                <option value="continuous">Continuous</option>
                <option value="step">Step-by-Step</option>
                <option value="analysis">Analysis</option>
              </select>
            </div>
          </div>
        </Section>

        {/* Component Info */}
        {selectedComponentId && selectedComponent && selectedComponent.state && (
          <Section
            title={`${selectedComponent.metadata?.name || 'Component'} Info`}
            section="component"
            expanded={expandedSections.has("component")}
            onToggle={toggleSection}
          >
            <div className="space-y-4">
              {/* Live Parameters Edit */}
              {selectedComponent.parameters && (
                <div className="space-y-3 pb-3 border-b border-purple-500/20">
                  <h4 className="text-xs font-semibold text-purple-300 uppercase tracking-wider">Parameters</h4>
                  
                  {selectedComponent.parameters.resistance !== undefined && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300">Resistance</span>
                        <span className="text-cyan-400 font-mono">{selectedComponent.parameters.resistance} Omega</span>
                      </div>
                      <input
                        type="range"
                        min={10} max={10000} step={10}
                        value={selectedComponent.parameters.resistance}
                        onChange={(e) => onParameterChange("resistance", parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                  )}

                  {selectedComponent.parameters.capacitance !== undefined && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300">Capacitance</span>
                        <span className="text-cyan-400 font-mono">{(selectedComponent.parameters.capacitance * 1000000).toFixed(1)} uF</span>
                      </div>
                      <input
                        type="range"
                        min={0.1} max={100} step={0.1}
                        value={selectedComponent.parameters.capacitance * 1000000}
                        onChange={(e) => onParameterChange("capacitance", parseFloat(e.target.value) / 1000000)}
                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                  )}

                  {selectedComponent.parameters.voltage !== undefined && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300">Voltage</span>
                        <span className="text-cyan-400 font-mono">{selectedComponent.parameters.voltage} V</span>
                      </div>
                      <input
                        type="range"
                        min={-24} max={24} step={0.5}
                        value={selectedComponent.parameters.voltage}
                        onChange={(e) => onParameterChange("voltage", parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                  )}

                  {selectedComponent.parameters.inductance !== undefined && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300">Inductance</span>
                        <span className="text-cyan-400 font-mono">{(selectedComponent.parameters.inductance * 1000).toFixed(1)} mH</span>
                      </div>
                      <input
                        type="range"
                        min={0.1} max={100} step={0.1}
                        value={selectedComponent.parameters.inductance * 1000}
                        onChange={(e) => onParameterChange("inductance", parseFloat(e.target.value) / 1000)}
                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                  )}

                  {selectedComponent.parameters.frequency !== undefined && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300">Frequency</span>
                        <span className="text-cyan-400 font-mono">{selectedComponent.parameters.frequency.toFixed(1)} Hz</span>
                      </div>
                      <input
                        type="range"
                        min={0.1} max={100} step={0.1}
                        value={selectedComponent.parameters.frequency}
                        onChange={(e) => onParameterChange("frequency", parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                  )}

                  {selectedComponent.parameters.amplitude !== undefined && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300">Amplitude</span>
                        <span className="text-cyan-400 font-mono">{selectedComponent.parameters.amplitude.toFixed(1)} V</span>
                      </div>
                      <input
                        type="range"
                        min={0.1} max={12} step={0.1}
                        value={selectedComponent.parameters.amplitude}
                        onChange={(e) => onParameterChange("amplitude", parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                  )}

                  {selectedComponent.parameters.gain !== undefined && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300">Gain (A)</span>
                        <span className="text-cyan-400 font-mono">{selectedComponent.parameters.gain.toLocaleString()}</span>
                      </div>
                      <input
                        type="range"
                        min={100} max={1000000} step={100}
                        value={selectedComponent.parameters.gain}
                        onChange={(e) => onParameterChange("gain", parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                  )}

                  {selectedComponent.parameters.beta !== undefined && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300">Beta (hFE)</span>
                        <span className="text-cyan-400 font-mono">{selectedComponent.parameters.beta}</span>
                      </div>
                      <input
                        type="range"
                        min={10} max={500} step={1}
                        value={selectedComponent.parameters.beta}
                        onChange={(e) => onParameterChange("beta", parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                  )}

                  {selectedComponent.parameters.threshold !== undefined && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300">Threshold (Vth)</span>
                        <span className="text-cyan-400 font-mono">{selectedComponent.parameters.threshold.toFixed(2)} V</span>
                      </div>
                      <input
                        type="range"
                        min={0.5} max={5} step={0.1}
                        value={selectedComponent.parameters.threshold}
                        onChange={(e) => onParameterChange("threshold", parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                  )}
                </div>
              )}

               {/* State Fields */}
              <div className="space-y-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-purple-300 font-semibold">Component Type</span>
                  <select
                    value={selectedComponent.type}
                    onChange={(e) => onTypeChange(selectedComponent.id, e.target.value as ComponentType)}
                    className="w-full bg-slate-800 border border-purple-500/30 rounded-lg py-1.5 px-3 text-white text-xs focus:outline-none focus:border-purple-400"
                  >
                    <option value={ComponentType.RESISTOR}>Resistor</option>
                    <option value={ComponentType.CAPACITOR}>Capacitor</option>
                    <option value={ComponentType.INDUCTOR}>Inductor</option>
                    <option value={ComponentType.DIODE}>Diode</option>
                    <option value={ComponentType.BJT}>Transistor (BJT)</option>
                    <option value={ComponentType.MOSFET}>MOSFET</option>
                    <option value={ComponentType.OPAMP}>Op-Amp</option>
                    <option value={ComponentType.VOLTAGE_SOURCE}>DC Source</option>
                    <option value={ComponentType.CLOCK}>Signal Gen</option>
                  </select>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onRemoveComponent(selectedComponent.id)}
                  className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 hover:border-red-500/50 text-red-400 rounded-lg text-xs font-bold transition-all mt-4"
                >
                  <Trash2 size={14} />
                  Remove Component
                </motion.button>
                <div className="h-[1px] bg-purple-500/20 my-4" />
                <div className="space-y-2">
                  <InfoItem
                    label="Voltage"
                    value={`${selectedComponent.state.voltage?.toFixed(3) || 0} V`}
                  />
                  <InfoItem
                    label="Current"
                    value={`${selectedComponent.state.current?.toFixed(6) || 0} A`}
                  />
                  <InfoItem
                    label="Power"
                    value={`${selectedComponent.state.power?.toFixed(6) || 0} W`}
                  />
                </div>
              </div>
            </div>
          </Section>
        )}

        {/* Visualization Settings */}
        <Section
          title="Visualization"
          section="visualization"
          expanded={expandedSections.has("visualization")}
          onToggle={toggleSection}
        >
          <div className="space-y-3">
            <CheckboxItem
              label="Show Current Flow"
              defaultChecked={true}
              onChange={(checked) =>
                onVisualizationChange?.("showCurrentFlow", checked)
              }
            />
            <CheckboxItem
              label="Show Voltage"
              defaultChecked={true}
              onChange={(checked) =>
                onVisualizationChange?.("showVoltage", checked)
              }
            />
            <CheckboxItem
              label="Show Power"
              defaultChecked={false}
              onChange={(checked) =>
                onVisualizationChange?.("showPower", checked)
              }
            />
            <CheckboxItem
              label="Show Formulas"
              defaultChecked={false}
              onChange={(checked) =>
                onVisualizationChange?.("showFormulas", checked)
              }
            />
            <CheckboxItem
              label="Show Fields"
              defaultChecked={false}
              onChange={(checked) =>
                onVisualizationChange?.("showElectricField", checked)
              }
            />
          </div>
        </Section>

        {/* Learning Mode */}
        <Section
          title="Learning Mode"
          section="learning"
          expanded={expandedSections.has("learning")}
          onToggle={toggleSection}
        >
          <div className="space-y-3">
            <CheckboxItem
              label="Formula Hints"
              defaultChecked={true}
              onChange={(checked) => {}}
            />
            <CheckboxItem
              label="Explanations"
              defaultChecked={true}
              onChange={(checked) => {}}
            />
            <CheckboxItem
              label="Highlight Active Paths"
              defaultChecked={true}
              onChange={(checked) => {}}
            />
            <CheckboxItem
              label="Step-by-Step Mode"
              defaultChecked={false}
              onChange={(checked) => {}}
            />
          </div>
        </Section>

        {/* Quick Reference */}
        <Section
          title="Quick Reference"
          section="reference"
          expanded={expandedSections.has("reference")}
          onToggle={toggleSection}
        >
          <div className="bg-slate-800/50 rounded-lg p-3 space-y-2 text-sm">
            <FormulaBox
              name="Ohm's Law"
              formula="V = IR"
              description="Voltage equals current times resistance"
            />
            <FormulaBox
              name="Power"
              formula="P = VI"
              description="Power equals voltage times current"
            />
            <FormulaBox
              name="RC Time Constant"
              formula="tau = RC"
              description="Time constant in RC circuits"
            />
          </div>
        </Section>
      </div>
    </motion.div>
  );
}

interface SectionProps {
  title: string;
  section: string;
  expanded: boolean;
  onToggle: (section: string) => void;
  children: React.ReactNode;
}

function Section({
  title,
  section,
  expanded,
  onToggle,
  children,
}: SectionProps) {
  return (
    <div className="border border-purple-500/20 rounded-lg overflow-hidden">
      <motion.button
        onClick={() => onToggle(section)}
        className="w-full bg-purple-900/30 hover:bg-purple-800/40 px-4 py-3 flex items-center justify-between transition-colors"
      >
        <span className="font-semibold text-purple-200">{title}</span>
        <motion.div
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
        >
          {expanded ? (
            <ChevronUp size={20} className="text-purple-400" />
          ) : (
            <ChevronDown size={20} className="text-purple-400" />
          )}
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-slate-900/50 px-4 py-3 border-t border-purple-500/10"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface InfoItemProps {
  label: string;
  value: string;
}

function InfoItem({ label, value }: InfoItemProps) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-gray-400 text-sm">{label}</span>
      <span className="text-cyan-400 font-mono text-sm">{value}</span>
    </div>
  );
}

interface CheckboxItemProps {
  label: string;
  defaultChecked: boolean;
  onChange: (checked: boolean) => void;
}

function CheckboxItem({ label, defaultChecked, onChange }: CheckboxItemProps) {
  const [checked, setChecked] = useState(defaultChecked);

  return (
    <label className="flex items-center gap-3 cursor-pointer group">
      <div className="relative">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => {
            setChecked(e.target.checked);
            onChange(e.target.checked);
          }}
          className="sr-only"
        />
        <div
          className={`w-4 h-4 rounded border transition-all ${
            checked
              ? "bg-gradient-to-r from-blue-500 to-purple-500 border-blue-400"
              : "bg-slate-700 border-slate-500 group-hover:border-purple-400"
          }`}
        />
        {checked && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute inset-0 flex items-center justify-center text-white"
          >
            <Check size={10} />
          </motion.div>
        )}
      </div>
      <span className="text-sm text-gray-300">{label}</span>
    </label>
  );
}

interface FormulaBoxProps {
  name: string;
  formula: string;
  description: string;
}

function FormulaBox({ name, formula, description }: FormulaBoxProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-slate-800/30 border border-purple-500/20 rounded p-2"
    >
      <div className="font-semibold text-purple-300 text-xs">{name}</div>
      <div className="text-cyan-300 font-mono text-sm my-1">{formula}</div>
      <div className="text-gray-400 text-xs">{description}</div>
    </motion.div>
  );
}
