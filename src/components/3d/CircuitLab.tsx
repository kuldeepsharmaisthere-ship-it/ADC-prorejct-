"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Grid3x3, Settings, Book, Zap } from "lucide-react";
import { CircuitVisualizer3DWrapper } from "@/components/3d/CircuitVisualizer3DWrapper";
import { ControlPanel } from "@/components/3d/ControlPanel";
import { MultiGraphDisplay } from "@/components/3d/VisualizationGraphs";
import { CircuitSelector } from "@/components/3d/CircuitSelector";
import { simpleResistorCircuit } from "@/lib/circuit/scenarios";
import { Component, ComponentType, Circuit, Vector3, SimulationState } from "@/lib/circuit/types";
import { use3DStore } from "@/lib/circuit/store";
import { ComponentToolbox } from "@/components/3d/ComponentToolbox";

export function CircuitLabPage() {
  const [circuit, setCircuit] = useState<Circuit>(simpleResistorCircuit);
  const [simulatorState, setSimulatorState] = useState<SimulationState | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [timeScale, setTimeScale] = useState(1);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [hoveredComponentId, setHoveredComponentId] = useState<string | null>(null);
  const [showGraphs, setShowGraphs] = useState(false);
  const [showSelector, setShowSelector] = useState(false);
  const [activeTool, setActiveTool] = useState<"select" | "wire" | "place">("select");
  const [placingType, setPlacingType] = useState<ComponentType | null>(null);
  
  const workerRef = useRef<Worker | null>(null);

  // Initialize Worker
  useEffect(() => {
    const worker = new Worker(new URL("../../lib/circuit/simulation.worker.ts", import.meta.url));
    workerRef.current = worker;

    worker.onmessage = (e) => {
      const { type, payload } = e.data;
      if (type === "STATE_UPDATE") {
        setSimulatorState(payload);
        
        // Update circuit state for visualization
        setCircuit(prev => {
          const updatedComponents = prev.components.map(comp => {
            const hist = payload.history.components[comp.id];
            const state = hist && hist.length > 0 ? hist[hist.length - 1] : comp.state;
            return { ...comp, state };
          });
          return { ...prev, components: updatedComponents };
        });
      }
    };

    worker.postMessage({ type: "INIT", payload: circuit });

    return () => worker.terminate();
  }, []);

  // Sync isRunning and timeScale to worker
  useEffect(() => {
    workerRef.current?.postMessage({ type: isRunning ? "START" : "STOP" });
  }, [isRunning]);

  useEffect(() => {
    workerRef.current?.postMessage({ type: "SET_TIME_SCALE", payload: timeScale });
  }, [timeScale]);

  const handlePlayPause = () => setIsRunning(!isRunning);

  const handleReset = () => {
    workerRef.current?.postMessage({ type: "RESET" });
    setIsRunning(false);
    setSelectedComponentId(null);
  };

  const handleTimeScaleChange = (scale: number) => setTimeScale(scale);

  const handleCircuitSelect = (newCircuit: Circuit) => {
    setCircuit(newCircuit);
    workerRef.current?.postMessage({ type: "INIT", payload: newCircuit });
    setSelectedComponentId(null);
    setHoveredComponentId(null);
    setShowSelector(false);
  };

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape - Cancel current tool
      if (e.key === "Escape") {
        setActiveTool("select");
        setPlacingType(null);
      }
      
      // Delete / Backspace - Remove selected component
      if ((e.key === "Delete" || e.key === "Backspace") && selectedComponentId) {
        // Prevent accidental deletion if user is typing in an input (not currently many inputs, but safe practice)
        if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "SELECT") return;
        removeComponent(selectedComponentId);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedComponentId, activeTool]);

  const getDefaultParameters = (type: ComponentType): Record<string, number> => {
    switch (type) {
      case ComponentType.RESISTOR: return { resistance: 1000 };
      case ComponentType.CAPACITOR: return { capacitance: 1e-6 };
      case ComponentType.INDUCTOR: return { inductance: 1e-3 };
      case ComponentType.VOLTAGE_SOURCE: return { voltage: 5 };
      case ComponentType.CLOCK: return { frequency: 1, amplitude: 5 };
      case ComponentType.OPAMP: return { gain: 100000 };
      case ComponentType.BJT: return { beta: 100 };
      case ComponentType.MOSFET: return { threshold: 2, gm: 0.1 };
      case ComponentType.SWITCH: return { isOn: 0 };
      default: return {};
    }
  };

  const addComponent = (type: ComponentType, position: Vector3) => {
    const id = `${type}-${Date.now()}`;
    const newComponent: Component = {
      id,
      type,
      position,
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: getDefaultParameters(type),
      state: { voltage: 0, current: 0, power: 0, isActive: false },
      connections: { input: [], output: [] },
      metadata: { name: type.replace("_", " "), description: `New ${type}` },
    };

    setCircuit((prev) => ({
      ...prev,
      components: [...prev.components, newComponent],
    }));

    // Reset tool after placement
    setActiveTool("select");
    setPlacingType(null);
    return id;
  };

  const removeComponent = (id: string) => {
    setCircuit((prev) => ({
      ...prev,
      components: prev.components.filter((c) => c.id !== id),
      wires: prev.wires.filter((w) => w.from.componentId !== id && w.to.componentId !== id),
    }));
    if (selectedComponentId === id) setSelectedComponentId(null);
  };

  const updateComponentPosition = (id: string, position: Vector3) => {
    setCircuit((prev) => ({
      ...prev,
      components: prev.components.map((c) => 
        c.id === id ? { ...c, position: { ...position } } : c
      ),
    }));
  };

  const updateComponentType = (id: string, newType: ComponentType) => {
    setCircuit((prev) => ({
      ...prev,
      components: prev.components.map((c) => 
        c.id === id 
          ? { 
              ...c, 
              type: newType,
              metadata: { 
                ...c.metadata, 
                name: newType.replace("_", " "),
                description: c.metadata?.description || `A ${newType.replace("_", " ")} component.`
              }
            } 
          : c
      ),
    }));
  };

  const addWire = (fromCompId: string, toCompId: string) => {
    const newWire = {
      id: `wire-${Date.now()}`,
      from: { componentId: fromCompId, pin: "out" },
      to: { componentId: toCompId, pin: "in" },
      path: [],
      current: 0,
      voltage: 0,
    };

    setCircuit((prev) => ({
      ...prev,
      wires: [...prev.wires, newWire],
      components: prev.components.map(c => {
        if (c.id === fromCompId) return { ...c, connections: { ...c.connections, output: [...c.connections.output, toCompId] } };
        if (c.id === toCompId) return { ...c, connections: { ...c.connections, input: [...c.connections.input, fromCompId] } };
        return c;
      })
    }));
  };

  const handleParameterChange = (param: string, value: number) => {
    if (workerRef.current && selectedComponentId) {
      workerRef.current.postMessage({ 
        type: "UPDATE_PARAM", 
        payload: { id: selectedComponentId, param, value } 
      });
      
      // Optimistic update
      setCircuit(prev => ({
        ...prev,
        components: prev.components.map(c => 
          c.id === selectedComponentId 
            ? { ...c, parameters: { ...c.parameters, [param]: value } } 
            : c
        )
      }));
    }
  };

  const selectedComponent = circuit.components.find(
    (c) => c.id === selectedComponentId
  );

  const simulationState = simulatorState;

  return (
    <div className="relative w-full h-screen bg-[#020617] text-slate-100 overflow-hidden font-sans">
      {/* Dynamic Grid Background */}
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 via-transparent to-purple-500/5 pointer-events-none" />
      {/* Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 z-40 glass-panel h-16 flex items-center justify-between px-6 m-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Zap size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Circuit Lab</h1>
            <p className="text-xs text-gray-400">{circuit.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            onClick={() => setShowSelector(!showSelector)}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white rounded-lg font-semibold text-sm flex items-center gap-2 transition-all"
          >
            <Grid3x3 size={18} />
            Circuits
          </motion.button>

          {showGraphs ? null : (
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 0 15px rgba(147, 51, 234, 0.4)" }}
              onClick={() => setShowGraphs(!showGraphs)}
              className="px-4 py-2 bg-slate-800/50 backdrop-blur-sm hover:bg-slate-700/50 text-white rounded-lg font-semibold text-sm flex items-center gap-2 transition-all border border-purple-500/30"
            >
              <Book size={18} />
              Graphs
            </motion.button>
          )}
        </div>
      </motion.header>

      {/* Main content */}
      <div className="pt-16 w-full h-full flex overflow-hidden">
        {/* 3D Visualization */}
        <motion.div
          layout
          className={`transition-all duration-300 ${
            showGraphs ? "w-1/2" : "w-3/4"
          }`}
        >
          <CircuitVisualizer3DWrapper
            components={circuit.components}
            wires={circuit.wires}
            selectedComponentId={selectedComponentId}
            hoveredComponentId={hoveredComponentId}
            activeTool={activeTool}
            placingType={placingType}
            onComponentSelected={setSelectedComponentId}
            onComponentHovered={setHoveredComponentId}
            onAddComponent={(type, pos) => {
              addComponent(type, pos);
              setActiveTool("select");
              setPlacingType(null);
            }}
            onUpdateComponentPosition={updateComponentPosition}
            onAddWire={addWire}
            onRemoveComponent={removeComponent}
          />

          {/* Bottom info bar */}
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-900 to-transparent p-4 border-t border-purple-500/20"
          >
            <div className="flex justify-between items-center text-sm text-gray-300">
              <div className="flex gap-6">
                {selectedComponent && (
                  <>
                    <div>
                      <span className="text-gray-400">Voltage:</span>
                      <span className="text-cyan-400 font-mono ml-2">
                        {selectedComponent.state.voltage.toFixed(3)} V
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">Current:</span>
                      <span className="text-cyan-400 font-mono ml-2">
                        {selectedComponent.state.current.toFixed(6)} A
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">Power:</span>
                      <span className="text-cyan-400 font-mono ml-2">
                        {selectedComponent.state.power.toFixed(6)} W
                      </span>
                    </div>
                  </>
                )}
              </div>
              <div className="text-gray-400">
                Time: <span className="font-mono">{simulatorState?.time.toFixed(4) || "0"} s</span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Graphs View */}
        <AnimatePresence>
          {showGraphs && simulationState && (
            <motion.div
              initial={{ x: 400 }}
              animate={{ x: 0 }}
              exit={{ x: 400 }}
              className="w-1/2 overflow-y-auto bg-slate-900/50 border-l border-purple-500/20 p-6"
            >
              <h2 className="text-2xl font-bold text-white mb-6">Simulation Data</h2>
              <MultiGraphDisplay
                timeData={simulatorState.history.time}
                componentData={simulatorState.history.components}
                circuit={circuit}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <ControlPanel
          isRunning={isRunning}
          timeScale={timeScale}
          selectedComponentId={selectedComponentId}
          selectedComponent={selectedComponent}
          onPlayPause={handlePlayPause}
          onReset={handleReset}
          onTimeScaleChange={handleTimeScaleChange}
          onParameterChange={(param, value) => {
            handleParameterChange(param, value);
          }}
          onVisualizationChange={(setting, value) => {
            use3DStore.getState().updateVisualization({ [setting]: value });
          }}
          onRemoveComponent={removeComponent}
          onTypeChange={(id, type) => {
            setCircuit(prev => ({
              ...prev,
              components: prev.components.map(c => c.id === id ? { ...c, type } : c)
            }));
          }}
          onModeChange={(mode) => {
             // Handle mode change if needed
          }}
          simulationMode="continuous"
        />

        {/* Toolbox Sidebar */}
        <ComponentToolbox 
          activeType={placingType}
          onSelectItem={(type) => {
            setPlacingType(type);
            setActiveTool("place");
          }} 
        />
      </div>

      {/* Circuit Selector Modal */}
      <AnimatePresence>
        {showSelector && (
          <CircuitSelector
            onSelect={handleCircuitSelect}
            onClose={() => setShowSelector(false)}
          />
        )}
      </AnimatePresence>

      {/* Loading indicator */}
      {!simulatorState && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            <div className="inline-block">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <div className="w-16 h-16 border-4 border-purple-600 border-t-cyan-400 rounded-full" />
              </motion.div>
            </div>
            <p className="mt-4 text-white font-semibold">Initializing Circuit...</p>
          </motion.div>
        </div>
      )}
    </div>
  );
}

