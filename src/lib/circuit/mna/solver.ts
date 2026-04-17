/**
 * MNA (Modified Nodal Analysis) Solver logic
 */

import { Matrix } from "./matrix";
import { Component, ComponentType, Circuit } from "../types";

export interface SolverResult {
  nodes: Record<string, number>;
  branchCurrents: Record<string, number>;
}

export class MNASolver {
  private nodeMap: Map<string, number> = new Map();
  private voltageSources: Component[] = [];
  private numNodes: number = 0;
  private numVSources: number = 0;

  constructor(private circuit: Circuit) {
    this.mapNodes();
  }

  /**
   * Map all distinct circuit nodes to matrix indices
   */
  private mapNodes() {
    this.nodeMap.clear();
    this.voltageSources = [];
    let nodeCount = 0;

    // Ground is always index 0 (Reference)
    this.nodeMap.set("ground", 0);

    this.circuit.components.forEach(comp => {
      // Find all connected nodes
      // In this simple model, we treat each component connection point as a node
      // Components like OpAmps have multiple pins
      const nodes = this.getComponentNodes(comp);
      nodes.forEach(n => {
        if (!this.nodeMap.has(n)) {
          this.nodeMap.set(n, ++nodeCount);
        }
      });

      if (
        comp.type === ComponentType.VOLTAGE_SOURCE || 
        comp.type === ComponentType.CLOCK ||
        comp.type === ComponentType.AM_MODULATOR ||
        comp.type === ComponentType.FM_MODULATOR
      ) {
        this.voltageSources.push(comp);
      }
    });

    this.numNodes = nodeCount;
    this.numVSources = this.voltageSources.length;
  }

  private getComponentNodes(comp: Component): string[] {
    // For simplicity, we use the component ID as a node name if it's connected
    // A better approach would be to trace wires, but for this lab, 
    // components are linked via connections.input/output
    // We'll treat the connection between A and B as a single node named "wire_A_B"
    
    const nodes: string[] = [];
    if (comp.type === ComponentType.GROUND) return ["ground"];
    
    // Add component's own pins as potential nodes
    nodes.push(comp.id); 
    
    // Check connections
    comp.connections.input.forEach(srcId => nodes.push(`${srcId}_to_${comp.id}`));
    comp.connections.output.forEach(dstId => nodes.push(`${comp.id}_to_${dstId}`));
    
    return nodes;
  }

  solve(dt: number): SolverResult {
    this.mapNodes(); // Re-map in case of topology changes

    const dim = this.numNodes + this.numVSources;
    if (dim === 0) return { nodes: {}, branchCurrents: {} };

    const A = new Matrix(dim, dim);
    const B = new Array(dim).fill(0);

    // Stamp components
    this.circuit.components.forEach(comp => {
      this.stampComponent(comp, A, B, dt);
    });

    // Solve
    const x = Matrix.solve(A, B);

    // Map back to result
    const result: SolverResult = {
      nodes: {},
      branchCurrents: {}
    };

    this.nodeMap.forEach((idx, name) => {
      if (idx > 0) {
        result.nodes[name] = x[idx - 1];
      } else {
        result.nodes[name] = 0;
      }
    });

    this.voltageSources.forEach((vSource, i) => {
      result.branchCurrents[vSource.id] = x[this.numNodes + i];
    });

    return result;
  }

  private stampComponent(comp: Component, A: Matrix, B: number[], dt: number) {
    const nodes = this.getComponentNodes(comp);
    const n1 = nodes[0] ? this.nodeMap.get(nodes[0])! : 0;
    const n2 = nodes[1] ? this.nodeMap.get(nodes[1])! : 0;

    switch (comp.type) {
      case ComponentType.RESISTOR:
        const g = 1 / (comp.parameters.resistance || 1000);
        this.stampConductance(A, n1, n2, g);
        break;

      case ComponentType.CAPACITOR:
        // Companion model for capacitor: Req = dt/C, Ieq = C * Vprev / dt
        const C = comp.parameters.capacitance || 1e-6;
        const gC = C / dt;
        const Ieq = (comp.state.voltage || 0) * gC;
        this.stampConductance(A, n1, n2, gC);
        this.stampCurrentSource(B, n1, n2, Ieq);
        break;

      case ComponentType.INDUCTOR:
        // Companion model for inductor: Req = L/dt, Ieq = Iprev
        const L = comp.parameters.inductance || 1e-3;
        const gL = dt / L;
        const IeqL = comp.state.current || 0;
        this.stampConductance(A, n1, n2, gL);
        this.stampCurrentSource(B, n1, n2, -IeqL);
        break;

      case ComponentType.VOLTAGE_SOURCE:
      case ComponentType.CLOCK:
      case ComponentType.AM_MODULATOR:
      case ComponentType.FM_MODULATOR:
        const vIdx = this.voltageSources.indexOf(comp);
        let v = 0;
        if (comp.type === ComponentType.CLOCK) {
          v = this.getClockVoltage(comp, dt);
        } else if (comp.type === ComponentType.AM_MODULATOR) {
          v = this.getAMVoltage(comp, dt);
        } else if (comp.type === ComponentType.FM_MODULATOR) {
          v = this.getFMVoltage(comp, dt);
        } else {
          v = comp.parameters.voltage || 5;
        }
        this.stampVoltageSource(A, B, n1, n2, v, this.numNodes + vIdx);
        break;

      // Add more stamps for diode, OpAmp, etc.
    }
  }

  private stampConductance(A: Matrix, n1: number, n2: number, g: number) {
    if (n1 > 0) A.add(n1 - 1, n1 - 1, g);
    if (n2 > 0) A.add(n2 - 1, n2 - 1, g);
    if (n1 > 0 && n2 > 0) {
      A.add(n1 - 1, n2 - 1, -g);
      A.add(n2 - 1, n1 - 1, -g);
    }
  }

  private stampCurrentSource(B: number[], n1: number, n2: number, i: number) {
    if (n1 > 0) B[n1 - 1] -= i;
    if (n2 > 0) B[n2 - 1] += i;
  }

  private stampVoltageSource(A: Matrix, B: number[], n1: number, n2: number, v: number, vIdx: number) {
    if (n1 > 0) A.set(vIdx, n1 - 1, 1);
    if (n2 > 0) A.set(vIdx, n2 - 1, -1);
    
    if (n1 > 0) A.set(n1 - 1, vIdx, 1);
    if (n2 > 0) A.set(n2 - 1, vIdx, -1);
    
    B[vIdx] = v;
  }

  private getClockVoltage(comp: Component, dt: number): number {
    const freq = comp.parameters.frequency || 1;
    const amp = comp.parameters.amplitude || 5;
    const time = (comp as any).currentTime || 0;
    return amp * Math.sin(2 * Math.PI * freq * time);
  }

  private getAMVoltage(comp: Component, dt: number): number {
    const fc = comp.parameters.carrierFreq || 10;
    const fm = comp.parameters.modFreq || 1;
    const Ac = comp.parameters.carrierAmp || 5;
    const m = comp.parameters.modIndex || 0.5;
    const time = (comp as any).currentTime || 0;
    
    // AM = Ac * [1 + m * sin(2*pi*fm*t)] * sin(2*pi*fc*t)
    return Ac * (1 + m * Math.sin(2 * Math.PI * fm * time)) * Math.sin(2 * Math.PI * fc * time);
  }

  private getFMVoltage(comp: Component, dt: number): number {
    const fc = comp.parameters.carrierFreq || 10;
    const fm = comp.parameters.modFreq || 1;
    const Ac = comp.parameters.carrierAmp || 5;
    const kf = comp.parameters.freqDev || 5; // Frequency deviation
    const time = (comp as any).currentTime || 0;
    
    // FM = Ac * sin(2*pi*fc*t + kf/fm * sin(2*pi*fm*t))
    // Integral of modulated signal sin(2*pi*fm*t) is -cos(2*pi*fm*t)/(2*pi*fm)
    return Ac * Math.sin(2 * Math.PI * fc * time + (kf / fm) * Math.sin(2 * Math.PI * fm * time));
  }
}
