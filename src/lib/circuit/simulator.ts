/**
 * Circuit simulation engine - handles real-time calculations
 */

import { Component, Wire, Circuit, SimulationState, ComponentState, ComponentType } from "./types";
import { MNASolver, SolverResult } from "./mna/solver";
import { fft, getMagnitude } from "./mna/fft";

export class CircuitSimulator {
  private circuit: Circuit;
  private state: SimulationState;
  private mna: MNASolver;

  constructor(circuit: Circuit) {
    this.circuit = circuit;
    this.mna = new MNASolver(circuit);
    this.state = {
      time: 0,
      isRunning: false,
      timeScale: 1,
      history: {
        time: [],
        components: {},
      },
    };
  }

  /**
   * Initialize all components with their initial states
   */
  initialize(): void {
    this.circuit.components.forEach((comp) => {
      comp.state = {
        voltage: 0,
        current: 0,
        power: 0,
        temperature: 25,
        isActive: false,
      };
      
      if (comp.type === ComponentType.CLOCK) {
        (comp as any).currentTime = 0;
      }
    });

    // Record initial frame
    this.recordHistory();
  }

  /**
   * Run one simulation step
   */
  step(deltaTime: number): void {
    if (!this.state.isRunning) return;

    // Fixed timestep for numerical stability in real-time
    const dt = (this.circuit.parameters.timeStep || 0.001) * this.state.timeScale;
    this.state.time += dt;

    // Update internal time for clocks
    this.circuit.components.forEach(comp => {
      if (comp.type === ComponentType.CLOCK) {
        (comp as any).currentTime = ((comp as any).currentTime || 0) + dt;
      }
    });

    // Solve the circuit equations using MNA
    try {
      const result = this.mna.solve(dt);
      this.applySolverResult(result, dt);
    } catch (e) {
      console.error("Simulation error:", e);
    }

    // Digital gates are partially event-driven
    this.updateDigitalComponents();

    // Record history for graphs
    this.recordHistory();

    // Update visual wires
    this.updateWireCurrents();
  }

  /**
   * Map solver results back to component states
   */
  private applySolverResult(result: SolverResult, dt: number): void {
    this.circuit.components.forEach((comp) => {
      // Primary node for the component
      const v1 = result.nodes[comp.id] || 0;
      
      switch (comp.type) {
        case ComponentType.RESISTOR:
          comp.state.voltage = v1;
          comp.state.current = v1 / (comp.parameters.resistance || 1000);
          break;
        case ComponentType.CAPACITOR:
          const C = comp.parameters.capacitance || 1e-6;
          comp.state.current = C * (v1 - comp.state.voltage) / dt;
          comp.state.voltage = v1;
          break;
        case ComponentType.INDUCTOR:
          const L = comp.parameters.inductance || 1e-3;
          comp.state.voltage = v1;
          comp.state.current += (v1 * dt / L);
          break;
        case ComponentType.VOLTAGE_SOURCE:
        case ComponentType.CLOCK:
        case ComponentType.AM_MODULATOR:
        case ComponentType.FM_MODULATOR:
          comp.state.voltage = v1;
          comp.state.current = result.branchCurrents[comp.id] || 0;
          break;
      }

      // Special handling for FFT_ANALYZER
      if (comp.type === ComponentType.FFT_ANALYZER) {
        this.updateFFTAnalyzer(comp);
      }

      comp.state.power = Math.abs(comp.state.voltage * comp.state.current);
      comp.state.isActive = Math.abs(comp.state.current) > 1e-6;
    });
  }

  private updateDigitalComponents(): void {
    const gates = [
      ComponentType.AND_GATE, ComponentType.OR_GATE, ComponentType.NOT_GATE,
      ComponentType.NAND_GATE, ComponentType.NOR_GATE, ComponentType.XOR_GATE
    ];
    
    this.circuit.components.forEach(comp => {
      if (gates.includes(comp.type)) {
        this.updateDigitalGate(comp);
      }
    });
  }

  private updateDigitalGate(comp: Component): void {
    const inputs = comp.connections.input.map(id => {
      const source = this.circuit.components.find(c => c.id === id);
      return (source?.state.voltage || 0) > 2.5 ? 1 : 0;
    });

    if (inputs.length === 0) return;

    let result = 0;
    switch (comp.type) {
      case ComponentType.AND_GATE: result = inputs.every(i => i === 1) ? 1 : 0; break;
      case ComponentType.OR_GATE: result = inputs.some(i => i === 1) ? 1 : 0; break;
      case ComponentType.NOT_GATE: result = inputs[0] === 1 ? 0 : 1; break;
      case ComponentType.NAND_GATE: result = inputs.every(i => i === 1) ? 0 : 1; break;
      case ComponentType.NOR_GATE: result = inputs.some(i => i === 1) ? 0 : 1; break;
      case ComponentType.XOR_GATE: result = inputs.filter(i => i === 1).length % 2 === 1 ? 1 : 0; break;
    }

    comp.state.voltage = result * 5;
    comp.state.isActive = result === 1;
  }

  private updateFFTAnalyzer(comp: Component): void {
    const inputId = comp.connections.input[0];
    if (!inputId) return;

    const inputHistory = this.state.history.components[inputId];
    if (!inputHistory || inputHistory.length < 256) return;

    const counter = (comp as any).fftCounter || 0;
    if (counter % 50 !== 0) {
      (comp as any).fftCounter = counter + 1;
      return;
    }
    (comp as any).fftCounter = counter + 1;

    const samples = inputHistory.slice(-256).map(s => s.voltage);
    const spectrum = fft(samples);
    const magnitudes = getMagnitude(spectrum);

    (comp.state as any).spectrum = magnitudes;
  }

  private updateWireCurrents(): void {
    this.circuit.wires.forEach((wire) => {
      const fromComp = this.circuit.components.find((c) => c.id === wire.from.componentId);
      const toComp = this.circuit.components.find((c) => c.id === wire.to.componentId);

      if (fromComp && toComp) {
        wire.current = Math.abs(fromComp.state.current);
        wire.voltage = Math.abs(fromComp.state.voltage - toComp.state.voltage);
      }
    });
  }

  private recordHistory(): void {
    const maxHistoryLength = 5000;
    this.state.history.time.push(this.state.time);

    this.circuit.components.forEach((comp) => {
      if (!this.state.history.components[comp.id]) {
        this.state.history.components[comp.id] = [];
      }
      this.state.history.components[comp.id].push({ ...comp.state });
      
      if (this.state.history.components[comp.id].length > maxHistoryLength) {
        this.state.history.components[comp.id].shift();
      }
    });

    if (this.state.history.time.length > maxHistoryLength) {
      this.state.history.time.shift();
    }
  }

  start(): void { this.state.isRunning = true; }
  stop(): void { this.state.isRunning = false; }
  reset(): void {
    this.stop();
    this.state.time = 0;
    this.state.history = { time: [], components: {} };
    this.initialize();
  }

  getState(): SimulationState { return this.state; }
  setTimeScale(scale: number): void { this.state.timeScale = scale; }

  updateComponentParameter(id: string, param: string, value: number): void {
    const comp = this.circuit.components.find((c) => c.id === id);
    if (comp) {
      comp.parameters[param] = value;
      this.mna = new MNASolver(this.circuit); // Re-stamp matrix
    }
  }
}
