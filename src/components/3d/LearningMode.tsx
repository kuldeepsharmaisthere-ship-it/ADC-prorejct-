"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, X } from "lucide-react";

interface FormularReference {
  [key: string]: {
    formulas: Array<{
      name: string;
      equation: string;
      description: string;
    }>;
    explanation: string;
  };
}

const formulaReferences: FormularReference = {
  resistor: {
    formulas: [
      {
        name: "Ohm's Law",
        equation: "V = IR",
        description: "Voltage equals current times resistance",
      },
      {
        name: "Power Dissipation",
        equation: "P = I²R = VI = V²/R",
        description: "Power dissipated as heat",
      },
      {
        name: "Resistors in Series",
        equation: "R_total = R₁ + R₂ + ... + Rₙ",
        description: "Total resistance increases",
      },
      {
        name: "Resistors in Parallel",
        equation: "1/R_total = 1/R₁ + 1/R₂ + ... + 1/Rₙ",
        description: "Total resistance decreases",
      },
    ],
    explanation:
      "A resistor opposes the flow of current. The resistance is constant regardless of voltage or current. Resistors dissipate electrical energy as heat.",
  },
  capacitor: {
    formulas: [
      {
        name: "Capacitance",
        equation: "Q = CV",
        description: "Charge stored equals capacitance times voltage",
      },
      {
        name: "Charge Current",
        equation: "i = C(dV/dt)",
        description: "Current through capacitor proportional to rate of voltage change",
      },
      {
        name: "RC Time Constant",
        equation: "τ = RC",
        description: "Time for voltage to reach 63.2% of final value",
      },
      {
        name: "Charging Curve",
        equation: "V(t) = V₀(1 - e^(-t/τ))",
        description: "Exponential charging profile",
      },
    ],
    explanation:
      "A capacitor stores electrical energy in an electric field between two plates. Current flows during charging and discharging, but no DC current flows through a fully charged capacitor.",
  },
  inductor: {
    formulas: [
      {
        name: "Inductance",
        equation: "V = L(di/dt)",
        description: "Voltage across inductor proportional to rate of current change",
      },
      {
        name: "Magnetic Energy",
        equation: "E = ½LI²",
        description: "Energy stored in magnetic field",
      },
      {
        name: "RL Time Constant",
        equation: "τ = L/R",
        description: "Time for current to reach 63.2% of final value",
      },
      {
        name: "Current Change",
        equation: "di/dt = V/L",
        description: "Rate of current change",
      },
    ],
    explanation:
      "An inductor stores electrical energy in a magnetic field. It opposes changes in current flow. Current through an inductor cannot change instantaneously.",
  },
  diode: {
    formulas: [
      {
        name: "Shockley Equation",
        equation: "I = I₀(e^(V/nVT) - 1)",
        description: "Diode current-voltage relationship",
      },
      {
        name: "Forward Bias",
        equation: "V_f ≈ 0.6-0.7V",
        description: "Typical forward voltage drop for silicon diode",
      },
      {
        name: "Reverse Bias",
        equation: "I_r ≈ I₀ (leakage current)",
        description: "Very small reverse saturation current",
      },
    ],
    explanation:
      "A diode is a two-terminal semiconductor that allows current to flow primarily in one direction. It blocks current in the reverse direction (above breakdown voltage).",
  },
  bjt: {
    formulas: [
      {
        name: "Current Gain",
        equation: "β = I_c / I_b",
        description: "Collector current divided by base current",
      },
      {
        name: "Transistor Equation",
        equation: "I_c = β × I_b",
        description: "Collector current equals gain times base current",
      },
      {
        name: "V_BE (Base-Emitter)",
        equation: "V_BE ≈ 0.7V (silicon)",
        description: "Forward voltage drop between base and emitter",
      },
    ],
    explanation:
      "BJT is a three-terminal device for amplification and switching. It has three regions: cutoff (off), active (amplification), and saturation (fully on).",
  },
  mosfet: {
    formulas: [
      {
        name: "Transconductance",
        equation: "g_m = 2I_D / (V_GS - V_T)",
        description: "Measure of how much the gate voltage controls drain current",
      },
      {
        name: "Saturation Current",
        equation: "I_D = ½μC_ox(W/L)(V_GS - V_T)²",
        description: "Drain current in saturation region",
      },
      {
        name: "Threshold Voltage",
        equation: "V_T (typically 0.4-2.0V)",
        description: "Gate voltage needed to turn on the transistor",
      },
    ],
    explanation:
      "MOSFET is a voltage-controlled semiconductor switch. The gate voltage controls the channel conductance. Modern MOSFETs are used in digital logic and power switching.",
  },
  opamp: {
    formulas: [
      {
        name: "Ideal Op-Amp Gain",
        equation: "A_v = -R_f / R_in",
        description: "Voltage gain for inverting amplifier",
      },
      {
        name: "Non-Inverting Gain",
        equation: "A_v = 1 + R_f / R_in",
        description: "Voltage gain for non-inverting amplifier",
      },
      {
        name: "Op-Amp Bandwidth",
        equation: "GBW = A_v × BW",
        description: "Gain-bandwidth product (constant for op-amp)",
      },
    ],
    explanation:
      "Op-Amp (operational amplifier) is a high-gain voltage amplifier. It amplifies the difference between two input voltages. Feedback resistors set the gain and behavior.",
  },
  voltage_source: {
    formulas: [
      {
        name: "Voltage Source",
        equation: "V_source = constant",
        description: "Provides fixed voltage regardless of load",
      },
      {
        name: "Power Source",
        equation: "P = V × I",
        description: "Power supplied by the source",
      },
    ],
    explanation:
      "An ideal voltage source maintains constant voltage across its terminals regardless of the current drawn. Real sources have internal resistance.",
  },
};

interface LearningPanelProps {
  componentType: string;
  componentName: string;
  onClose: () => void;
}

export function LearningPanel({
  componentType,
  componentName,
  onClose,
}: LearningPanelProps) {
  const [activeTab, setActiveTab] = useState<"formulas" | "explanation">(
    "formulas"
  );

  const ref = formulaReferences[componentType] || {
    formulas: [],
    explanation: "No reference available for this component.",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-6 right-6 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 border border-purple-500/30 rounded-xl shadow-2xl max-w-md w-full z-50"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-purple-500/20">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-purple-400" />
          <div>
            <h3 className="font-semibold text-white">{componentName}</h3>
            <p className="text-xs text-gray-400">Learning Reference</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-slate-800 rounded-lg transition-colors"
        >
          <X className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-purple-500/20 px-4 pt-3">
        <button
          onClick={() => setActiveTab("formulas")}
          className={`px-4 py-2 font-semibold text-sm transition-colors whitespace-nowrap border-b-2 ${
            activeTab === "formulas"
              ? "text-purple-400 border-purple-400"
              : "text-gray-400 border-transparent hover:text-gray-300"
          }`}
        >
          Formulas
        </button>
        <button
          onClick={() => setActiveTab("explanation")}
          className={`px-4 py-2 font-semibold text-sm transition-colors whitespace-nowrap border-b-2 ${
            activeTab === "explanation"
              ? "text-purple-400 border-purple-400"
              : "text-gray-400 border-transparent hover:text-gray-300"
          }`}
        >
          Explanation
        </button>
      </div>

      {/* Content */}
      <div className="p-4 max-h-96 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === "formulas" ? (
            <motion.div
              key="formulas"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {ref.formulas.map((formula, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-slate-800/50 border border-purple-500/20 rounded-lg p-3"
                >
                  <h4 className="font-semibold text-cyan-400 text-sm mb-1">
                    {formula.name}
                  </h4>
                  <div className="bg-slate-900/80 rounded p-2 mb-2 font-mono text-sm text-purple-300">
                    {formula.equation}
                  </div>
                  <p className="text-xs text-gray-400">{formula.description}</p>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="explanation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-sm text-gray-300 leading-relaxed"
            >
              {ref.explanation}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="border-t border-purple-500/20 px-4 py-3 bg-slate-900/50">
        <p className="text-xs text-gray-500 text-center">
          Click on a component in the circuit to learn more
        </p>
      </div>
    </motion.div>
  );
}

/**
 * Learning Mode Tooltip
 */
interface TooltipProps {
  content: string;
  children: React.ReactNode;
}

export function LearningTooltip({ content, children }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}

      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute left-0 bottom-full mb-2 bg-gradient-to-r from-purple-900 to-blue-900 border border-purple-500/50 rounded-lg px-3 py-2 text-sm text-white whitespace-nowrap shadow-lg"
          >
            {content}
            <div className="absolute top-full left-4 w-2 h-2 bg-purple-900 transform rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
