"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Zap, Code, Cpu } from "lucide-react";
import { Circuit } from "@/lib/circuit/types";
import {
  allCircuits,
  getCircuitsByCategory,
} from "@/lib/circuit/scenarios";

interface CircuitSelectorProps {
  onSelect: (circuit: Circuit) => void;
  onClose: () => void;
}

export function CircuitSelector({ onSelect, onClose }: CircuitSelectorProps) {
  const [activeCategory, setActiveCategory] = useState<"analog" | "digital" | "control">(
    "analog"
  );

  const circuits = getCircuitsByCategory(activeCategory);

  const categoryIcons = {
    analog: <Zap className="w-5 h-5" />,
    digital: <Code className="w-5 h-5" />,
    control: <Cpu className="w-5 h-5" />,
  };

  const categoryLabels = {
    analog: "Analog Circuits",
    digital: "Digital Logic",
    control: "Control Systems",
  };

  const difficultyColors = {
    beginner: "from-green-500 to-green-600",
    intermediate: "from-yellow-500 to-yellow-600",
    advanced: "from-red-500 to-red-600",
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-panel max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col border border-white/10 shadow-2xl shadow-purple-950/20"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-purple-500/20">
          <div>
            <h2 className="text-2xl font-bold text-white">Circuit Gallery</h2>
            <p className="text-gray-400 text-sm mt-1">Select a circuit to begin learning</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-400" />
          </motion.button>
        </div>

        {/* Category Tabs */}
        <div className="px-6 pt-4 flex gap-3 border-b border-purple-500/20 pb-4">
          {(["analog", "digital", "control"] as const).map((category) => (
            <motion.button
              key={category}
              onClick={() => setActiveCategory(category)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
                activeCategory === category
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                  : "bg-slate-800 text-gray-300 hover:bg-slate-700"
              }`}
            >
              {categoryIcons[category]}
              {categoryLabels[category]}
            </motion.button>
          ))}
        </div>

        {/* Circuit Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="wait">
              {circuits.map((circuit, index) => (
                <motion.div
                  key={circuit.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => onSelect(circuit)}
                  className="group cursor-pointer"
                >
                  <motion.div
                    whileHover={{ scale: 1.02, y: -4, boxShadow: "0 0 20px rgba(147, 51, 234, 0.2)" }}
                    whileTap={{ scale: 0.98 }}
                    className="h-full glass-card hover:bg-white/5 border border-white/10 hover:border-purple-500/40 rounded-xl p-4 transition-all"
                  >
                    {/* Icon */}
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mb-3 group-hover:from-blue-500 group-hover:to-purple-500 transition-all">
                      {categoryIcons[circuit.metadata?.category || "analog"]}
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold text-white mb-2">
                      {circuit.name}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                      {circuit.description}
                    </p>

                    {/* Metadata */}
                    <div className="flex items-center justify-between">
                      {/* Difficulty */}
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        className={`px-3 py-1 rounded-full text-xs font-semibold text-white bg-gradient-to-r ${
                          difficultyColors[
                            circuit.metadata?.difficulty || "beginner"
                          ]
                        }`}
                      >
                        {(circuit.metadata?.difficulty || "beginner").charAt(0).toUpperCase() +
                          (circuit.metadata?.difficulty || "beginner").slice(1)}
                      </motion.div>

                      {/* Component count */}
                      <div className="text-xs text-gray-400">
                        {circuit.components.length} components
                      </div>
                    </div>

                    {/* Learning objectives */}
                    {circuit.metadata?.learningObjectives && (
                      <div className="mt-3 pt-3 border-t border-purple-500/10">
                        <p className="text-xs text-purple-300 font-semibold mb-1">
                          Learning Objectives:
                        </p>
                        <ul className="text-xs text-gray-500 space-y-1">
                          {circuit.metadata.learningObjectives
                            .slice(0, 2)
                            .map((obj, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="text-purple-400 mt-0.5">•</span>
                                <span>{obj}</span>
                              </li>
                            ))}
                        </ul>
                      </div>
                    )}

                    {/* Action button */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      whileHover={{ opacity: 1, y: 0 }}
                      className="mt-4 pt-4 border-t border-purple-500/10"
                    >
                      <button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white py-2 rounded-lg font-semibold text-sm transition-all">
                        Open Circuit
                      </button>
                    </motion.div>
                  </motion.div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
