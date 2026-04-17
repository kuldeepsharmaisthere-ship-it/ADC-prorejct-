/**
 * Predefined circuit scenarios for learning
 */

import { Circuit, ComponentType } from "@/lib/circuit/types";

/**
 * ANALOG CIRCUITS
 */

export const simpleResistorCircuit: Circuit = {
  id: "simple-resistor",
  name: "Simple Resistor Circuit",
  description:
    "Basic circuit demonstrating Ohm's Law (V = IR) with a voltage source and resistor",
  components: [
    {
      id: "vs1",
      type: ComponentType.VOLTAGE_SOURCE,
      position: { x: -5, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { voltage: 5 },
      state: { voltage: 5, current: 0, power: 0, isActive: true },
      connections: { input: [], output: ["r1"] },
      metadata: {
        name: "Voltage Source",
        description: "5V DC source",
        unit: "V",
      },
    },
    {
      id: "r1",
      type: ComponentType.RESISTOR,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { resistance: 1000 },
      state: { voltage: 5, current: 0.005, power: 0.025, isActive: true },
      connections: { input: ["vs1"], output: ["gnd1"] },
      metadata: {
        name: "Resistor",
        description: "1kΩ resistor",
        formula: "V = IR",
        unit: "Ω",
      },
    },
    {
      id: "gnd1",
      type: ComponentType.GROUND,
      position: { x: 5, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 0, current: 0, power: 0 },
      connections: { input: ["r1"], output: [] },
      metadata: { name: "Ground", description: "Reference (0V)" },
    },
  ],
  wires: [
    {
      id: "w1",
      from: { componentId: "vs1", pin: "positive" },
      to: { componentId: "r1", pin: "in" },
      path: [
        { x: -5, y: 0, z: 0 },
        { x: 0, y: 0, z: 0 },
      ],
      current: 0.005,
      voltage: 5,
    },
    {
      id: "w2",
      from: { componentId: "r1", pin: "out" },
      to: { componentId: "gnd1", pin: "pin" },
      path: [
        { x: 0, y: 0, z: 0 },
        { x: 5, y: 0, z: 0 },
      ],
      current: 0.005,
      voltage: 0,
    },
  ],
  parameters: {
    voltage: 5,
    frequency: 0,
    timeStep: 0.001,
  },
  metadata: {
    category: "analog",
    difficulty: "beginner",
    learningObjectives: [
      "Understand Ohm's Law",
      "Calculate voltage drop across resistor",
      "Current flow direction",
    ],
  },
};

export const seriesParallelCircuit: Circuit = {
  id: "series-parallel",
  name: "Series & Parallel Resistors",
  description: "Complex resistor network demonstrating equivalent resistance and KCL/KVL",
  components: [
    {
      id: "vs1",
      type: ComponentType.VOLTAGE_SOURCE,
      position: { x: -8, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { voltage: 12 },
      state: { voltage: 12, current: 0, power: 0, isActive: true },
      connections: { input: [], output: ["r1"] },
      metadata: { name: "12V Source" },
    },
    {
      id: "r1",
      type: ComponentType.RESISTOR,
      position: { x: -4, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { resistance: 200 },
      state: { voltage: 12, current: 0.02, power: 0.24, isActive: true },
      connections: { input: ["vs1"], output: ["r2", "r3"] },
      metadata: { name: "R1 (Series)", description: "200Ω" },
    },
    {
      id: "r2",
      type: ComponentType.RESISTOR,
      position: { x: 0, y: 2, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { resistance: 400 },
      state: { voltage: 8, current: 0.02, power: 0.16, isActive: true },
      connections: { input: ["r1"], output: ["gnd1"] },
      metadata: { name: "R2 (Parallel)", description: "400Ω" },
    },
    {
      id: "r3",
      type: ComponentType.RESISTOR,
      position: { x: 0, y: -2, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { resistance: 600 },
      state: { voltage: 8, current: 0.013, power: 0.1, isActive: true },
      connections: { input: ["r1"], output: ["gnd1"] },
      metadata: { name: "R3 (Parallel)", description: "600Ω" },
    },
    {
      id: "gnd1",
      type: ComponentType.GROUND,
      position: { x: 4, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 0, current: 0, power: 0 },
      connections: { input: ["r2", "r3"], output: [] },
      metadata: { name: "Ground" },
    },
  ],
  wires: [],
  parameters: { voltage: 12, frequency: 0, timeStep: 0.001 },
  metadata: {
    category: "analog",
    difficulty: "intermediate",
    learningObjectives: ["Parallel resistance calculation", "Current branching (KCL)", "Voltage division rule (KVL)"],
  },
};

export const rcChargingCircuit: Circuit = {
  id: "rc-charging",
  name: "RC Charging Circuit",
  description:
    "Demonstrates capacitor charging/discharging and exponential transient response",
  components: [
    {
      id: "vs1",
      type: ComponentType.VOLTAGE_SOURCE,
      position: { x: -6, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { voltage: 5 },
      state: { voltage: 5, current: 0, power: 0, isActive: true },
      connections: { input: [], output: ["sw1"] },
      metadata: { name: "Voltage Source", description: "5V DC" },
    },
    {
      id: "sw1",
      type: ComponentType.SWITCH,
      position: { x: -2, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { isOn: true },
      state: { voltage: 0, current: 0, power: 0, isActive: true },
      connections: { input: ["vs1"], output: ["r1"] },
      metadata: { name: "Switch", description: "Toggle ON/OFF" },
    },
    {
      id: "r1",
      type: ComponentType.RESISTOR,
      position: { x: 2, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { resistance: 1000 },
      state: { voltage: 0, current: 0, power: 0, isActive: true },
      connections: { input: ["sw1"], output: ["c1"] },
      metadata: { name: "Resistor", description: "1kΩ" },
    },
    {
      id: "c1",
      type: ComponentType.CAPACITOR,
      position: { x: 6, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { capacitance: 1e-6 },
      state: { voltage: 0, current: 0, power: 0, isActive: true },
      connections: { input: ["r1"], output: ["gnd1"] },
      metadata: { name: "Capacitor", description: "1µF" },
    },
    {
      id: "gnd1",
      type: ComponentType.GROUND,
      position: { x: 10, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 0, current: 0, power: 0 },
      connections: { input: ["c1"], output: [] },
      metadata: { name: "Ground" },
    },
  ],
  wires: [],
  parameters: {
    voltage: 5,
    frequency: 0,
    timeStep: 0.0001,
  },
  metadata: {
    category: "analog",
    difficulty: "intermediate",
    learningObjectives: [
      "RC time constant (τ = RC)",
      "Exponential charging curve",
      "Transient response",
    ],
  },
};

export const rlTransientCircuit: Circuit = {
  id: "rl-transient",
  name: "RL Transient Circuit",
  description: "Magnetic field buildup in an inductor during a Step response",
  components: [
    {
      id: "vs1",
      type: ComponentType.VOLTAGE_SOURCE,
      position: { x: -6, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { voltage: 5 },
      state: { voltage: 5, current: 0, power: 0, isActive: true },
      connections: { input: [], output: ["r1"] },
      metadata: { name: "5V Step" },
    },
    {
      id: "r1",
      type: ComponentType.RESISTOR,
      position: { x: -2, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { resistance: 10 },
      state: { voltage: 0, current: 0.5, power: 2.5, isActive: true },
      connections: { input: ["vs1"], output: ["l1"] },
      metadata: { name: "R", description: "10Ω" },
    },
    {
      id: "l1",
      type: ComponentType.INDUCTOR,
      position: { x: 2, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { inductance: 0.1 },
      state: { voltage: 0, current: 0.5, power: 0, isActive: true },
      connections: { input: ["r1"], output: ["gnd1"] },
      metadata: { name: "Inductor", description: "100mH" },
    },
    {
      id: "gnd1",
      type: ComponentType.GROUND,
      position: { x: 6, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 0, current: 0, power: 0 },
      connections: { input: ["l1"], output: [] },
    },
  ],
  wires: [],
  parameters: { voltage: 5, frequency: 0, timeStep: 0.0001 },
  metadata: {
    category: "analog",
    difficulty: "intermediate",
    learningObjectives: ["Inductor current lag", "Time constant (L/R)", "Energy storage"],
  },
};

export const diodeBridgeRectifier: Circuit = {
  id: "diode-bridge",
  name: "Bridge Rectifier",
  description: "Full-wave rectification using 4 diodes and filter capacitor",
  components: [
    {
      id: "vs1",
      type: ComponentType.CLOCK,
      position: { x: -8, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { frequency: 50, amplitude: 10 },
      state: { voltage: 0, current: 0.1, power: 1, isActive: true },
      connections: { input: [], output: ["d1", "d3"] },
      metadata: { name: "AC Input", description: "10V @ 50Hz" },
    },
    {
      id: "d1",
      type: ComponentType.DIODE,
      position: { x: -2, y: 2, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 0.8, y: 0.8, z: 0.8 },
      parameters: {},
      state: { voltage: 0.7, current: 0.1, power: 0.07, isActive: true },
      connections: { input: ["vs1"], output: ["load"] },
    },
    {
      id: "load",
      type: ComponentType.RESISTOR,
      position: { x: 6, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 1.57 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { resistance: 1000 },
      state: { voltage: 9, current: 0.009, power: 0.08, isActive: true },
      connections: { input: ["d1", "d2"], output: ["gnd1"] },
    },
    {
      id: "gnd1",
      type: ComponentType.GROUND,
      position: { x: 0, y: -4, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
    },
  ],
  wires: [],
  parameters: { voltage: 10, frequency: 50, timeStep: 0.0001 },
  metadata: {
    category: "analog",
    difficulty: "advanced",
    learningObjectives: ["AC to DC conversion", "Rectification", "Diode conductivity"],
  },
};

export const invertingOpAmp: Circuit = {
  id: "inverting-opamp",
  name: "Inverting Amplifier",
  description: "Closed-loop Op-amp circuit with negative feedback defining gain",
  components: [
    {
      id: "vs1",
      type: ComponentType.CLOCK,
      position: { x: -10, y: 2, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { frequency: 100, amplitude: 1 },
      state: { voltage: 1, current: 0, power: 0, isActive: true },
      connections: { input: [], output: ["r1"] },
      metadata: { name: "V_in", description: "1V peak sine" },
    },
    {
      id: "r1",
      type: ComponentType.RESISTOR,
      position: { x: -4, y: 2, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { resistance: 1000 },
      state: { voltage: 1, current: 0.001, power: 0.001, isActive: true },
      connections: { input: ["vs1"], output: ["op1"] },
      metadata: { name: "R_in", description: "1kΩ" },
    },
    {
      id: "op1",
      type: ComponentType.OPAMP,
      position: { x: 2, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1.5, y: 1.5, z: 1 },
      parameters: { gain: 100000 },
      state: { voltage: -10, current: 0.01, power: 0.1, isActive: true },
      connections: { input: ["r1", "gnd1"], output: ["r2"] },
      metadata: { name: "Op-Amp", description: "Standard ideal op-amp" },
    },
    {
      id: "r2",
      type: ComponentType.RESISTOR,
      position: { x: 2, y: 4, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { resistance: 10000 },
      state: { voltage: 10, current: 0.001, power: 0.01, isActive: true },
      connections: { input: ["op1"], output: ["r1"] },
      metadata: { name: "R_feedback", description: "10kΩ (Gain = -10)" },
    },
    {
      id: "gnd1",
      type: ComponentType.GROUND,
      position: { x: -2, y: -2, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
    },
  ],
  wires: [],
  parameters: { voltage: 1, frequency: 100, timeStep: 0.0001 },
  metadata: {
    category: "analog",
    difficulty: "advanced",
    learningObjectives: ["Negative feedback", "Virtual ground", "Gain = -Rf/Ri"],
  },
};

/**
 * DIGITAL CIRCUITS
 */

export const logicGateCircuit: Circuit = {
  id: "logic-gates",
  name: "Basic Logic Gates",
  description: "Interactive demonstration of AND, OR, NOT, and XOR gates",
  components: [
    {
      id: "clk1",
      type: ComponentType.CLOCK,
      position: { x: -8, y: 3, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { frequency: 1, amplitude: 5 },
      state: { voltage: 2.5, current: 0, power: 0, isActive: true },
      connections: { input: [], output: ["and1", "or1"] },
      metadata: { name: "Clock 1", description: "Square wave: 1 Hz" },
    },
    {
      id: "clk2",
      type: ComponentType.CLOCK,
      position: { x: -8, y: -3, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { frequency: 0.5, amplitude: 5 },
      state: { voltage: 2.5, current: 0, power: 0, isActive: true },
      connections: { input: [], output: ["and1", "or1", "xor1"] },
      metadata: { name: "Clock 2", description: "Square wave: 0.5 Hz" },
    },
    {
      id: "and1",
      type: ComponentType.AND_GATE,
      position: { x: 0, y: 3, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 0, current: 0, power: 0, isActive: false },
      connections: { input: ["clk1", "clk2"], output: [] },
      metadata: { name: "AND Gate", description: "Output = A AND B" },
    },
    {
      id: "or1",
      type: ComponentType.OR_GATE,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 5, current: 0, power: 0, isActive: true },
      connections: { input: ["clk1", "clk2"], output: [] },
      metadata: { name: "OR Gate", description: "Output = A OR B" },
    },
    {
      id: "xor1",
      type: ComponentType.XOR_GATE,
      position: { x: 0, y: -3, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 5, current: 0, power: 0, isActive: true },
      connections: { input: ["clk1", "clk2"], output: [] },
      metadata: { name: "XOR Gate", description: "Output = A XOR B" },
    },
  ],
  wires: [],
  parameters: {
    voltage: 5,
    frequency: 1,
    timeStep: 0.01,
  },
  metadata: {
    category: "digital",
    difficulty: "beginner",
    learningObjectives: [
      "Logic gate truth tables",
      "Boolean algebra",
      "Digital signal pulse flow",
    ],
  },
};

export const fullAdderCircuit: Circuit = {
  id: "full-adder",
  name: "Full Adder Logic",
  description: "Digital circuit combining gates to perform binary addition of 3 bits",
  components: [
    {
      id: "sw1",
      type: ComponentType.SWITCH,
      position: { x: -10, y: 4, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { isOn: true },
      metadata: { name: "A" },
      state: { voltage: 5, current: 0, power: 0, isActive: true },
      connections: { input: [], output: ["xor1", "and1"] },
    },
    {
      id: "sw2",
      type: ComponentType.SWITCH,
      position: { x: -10, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { isOn: true },
      metadata: { name: "B" },
      state: { voltage: 5, current: 0, power: 0, isActive: true },
      connections: { input: [], output: ["xor1", "and1"] },
    },
    {
      id: "sw3",
      type: ComponentType.SWITCH,
      position: { x: -10, y: -4, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { isOn: false },
      metadata: { name: "Cin" },
      state: { voltage: 0, current: 0, power: 0, isActive: false },
      connections: { input: [], output: ["xor2", "and2"] },
    },
    {
      id: "xor1",
      type: ComponentType.XOR_GATE,
      position: { x: -4, y: 3, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 0, current: 0, power: 0, isActive: false },
      connections: { input: ["sw1", "sw2"], output: ["xor2", "and2"] },
    },
    {
      id: "xor2",
      type: ComponentType.XOR_GATE,
      position: { x: 2, y: 2, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 0, current: 0, power: 0, isActive: false },
      connections: { input: ["xor1", "sw3"], output: [] },
      metadata: { name: "Sum Output" },
    },
    {
      id: "or1",
      type: ComponentType.OR_GATE,
      position: { x: 8, y: -2, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 5, current: 0, power: 0, isActive: true },
      connections: { input: ["and1", "and2"], output: [] },
      metadata: { name: "Carry Output" },
    },
  ],
  wires: [],
  parameters: { voltage: 5, frequency: 0, timeStep: 0.1 },
  metadata: {
    category: "digital",
    difficulty: "advanced",
    learningObjectives: ["Complex combinational logic", "Arithmetic circuits", "Multi-input addition"],
  },
};

/**
 * CONTROL SYSTEMS
 */

export const blockDiagramCircuit: Circuit = {
  id: "block-diagram",
  name: "Simple Block Diagram",
  description: "Control system visualization with signal flow",
  components: [
    {
      id: "ref1",
      type: ComponentType.VOLTAGE_SOURCE,
      position: { x: -8, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { voltage: 5 },
      state: { voltage: 5, current: 0, power: 0, isActive: true },
      connections: { input: [], output: ["sum1"] },
      metadata: { name: "Reference Input", description: "Target value" },
    },
    {
      id: "sum1",
      type: ComponentType.SUMMING_JUNCTION,
      position: { x: -4, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 0, current: 0, power: 0, isActive: true },
      connections: { input: ["ref1", "feedback"], output: ["block1"] },
      metadata: { name: "Summing Junction", description: "Error calculation" },
    },
    {
      id: "block1",
      type: ComponentType.BLOCK,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1.5, y: 0.8, z: 0.6 },
      parameters: { gain: 10 },
      state: { voltage: 0, current: 0, power: 0, isActive: true },
      connections: { input: ["sum1"], output: ["block2"] },
      metadata: {
        name: "Controller",
        description: "Proportional controller, Kp=10",
      },
    },
    {
      id: "block2",
      type: ComponentType.BLOCK,
      position: { x: 4, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1.5, y: 0.8, z: 0.6 },
      parameters: { gain: 1 },
      state: { voltage: 0, current: 0, power: 0, isActive: true },
      connections: { input: ["block1"], output: ["feedback"] },
      metadata: {
        name: "Plant",
        description: "System to be controlled",
      },
    },
    {
      id: "feedback",
      
      type: ComponentType.BLOCK,
      position: { x: 4, y: -3, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1.2, y: 0.6, z: 0.5 },
      parameters: { gain: 1 },
      state: { voltage: 0, current: 0, power: 0, isActive: true },
      connections: { input: ["block2"], output: ["sum1"] },
      metadata: { name: "Feedback", description: "Sensor/measurement" },
    },
  ],
  wires: [],
  parameters: {
    voltage: 5,
    frequency: 0,
    timeStep: 0.001,
  },
  metadata: {
    category: "control",
    difficulty: "advanced",
    learningObjectives: [
      "Closed-loop control systems",
      "Feedback concept",
      "Block diagram notation",
    ],
  },
};

export const rcLowPassFilterCircuit: Circuit = {
  id: "rc-ladder-lp",
  name: "2-Stage RC Low-Pass Filter",
  description: "A cascade of two RC circuits, forming a second-order low-pass filter.",
  components: [
    {
      id: "vs1",
      type: ComponentType.CLOCK, 
      position: { x: -10, y: 0, z: -3 }, // Top row
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { voltage: 5, frequency: 100 },
      state: { voltage: 5, current: 0.002, power: 0.01, isActive: true },
      connections: { input: ["gnd1"], output: ["r1"] },
      metadata: { name: "V_in", description: "AC Input Signal" },
    },
    {
      id: "r1",
      type: ComponentType.RESISTOR,
      position: { x: -4, y: 0, z: -3 }, // Same Top row
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { resistance: 1000 },
      state: { voltage: 3, current: 0.002, power: 0.006, isActive: true },
      connections: { input: ["vs1"], output: ["c1", "r2"] },
      metadata: { name: "R1", description: "First Stage Series Resistor" },
    },
    {
      id: "c1",
      type: ComponentType.CAPACITOR,
      position: { x: -4, y: 0, z: 3 }, // Bottom row, same column as R1 output
      rotation: { x: 0, y: 0, z: 0 }, 
      scale: { x: 1, y: 1, z: 1 },
      parameters: { capacitance: 1e-6 },
      state: { voltage: 3, current: 0.001, power: 0, isActive: true },
      connections: { input: ["r1"], output: ["gnd2"] },
      metadata: { name: "C1", description: "First Stage Shunt Capacitor" },
    },
    {
      id: "r2",
      type: ComponentType.RESISTOR,
      position: { x: 2, y: 0, z: -3 }, // Top row again
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { resistance: 1000 },
      state: { voltage: 2, current: 0.001, power: 0.002, isActive: true },
      connections: { input: ["r1"], output: ["c2"] },
      metadata: { name: "R2", description: "Second Stage Series Resistor" },
    },
    {
      id: "c2",
      type: ComponentType.CAPACITOR,
      position: { x: 2, y: 0, z: 3 }, // Bottom row, same column as R2 output
      rotation: { x: 0, y: 0, z: 0 }, 
      scale: { x: 1, y: 1, z: 1 },
      parameters: { capacitance: 1e-6 },
      state: { voltage: 2, current: 0.001, power: 0, isActive: true },
      connections: { input: ["r2"], output: ["gnd3"] },
      metadata: { name: "C2 (V_out)", description: "Output Shunt Capacitor" },
    },
    {
      id: "gnd1",
      type: ComponentType.GROUND,
      position: { x: -10, y: 0, z: -4.5 }, // Power rail area
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 0, current: 0, power: 0, isActive: true },
      connections: { input: [], output: ["vs1"] },
      metadata: { name: "GND" },
    },
    {
      id: "gnd2",
      type: ComponentType.GROUND,
      position: { x: -4, y: 0, z: 4.5 }, // Power rail area
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 0, current: 0, power: 0, isActive: true },
      connections: { input: ["c1"], output: [] },
      metadata: { name: "GND" },
    },
    {
      id: "gnd3",
      type: ComponentType.GROUND,
      position: { x: 2, y: 0, z: 4.5 }, // Power rail area
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 0, current: 0, power: 0, isActive: true },
      connections: { input: ["c2"], output: [] },
      metadata: { name: "GND" },
    },
  ],
  wires: [],
  parameters: {
    voltage: 5,
    frequency: 100,
    timeStep: 0.0001,
  },
  metadata: {
    category: "analog",
    difficulty: "intermediate",
    learningObjectives: [
      "Second-order filter response",
      "Cutoff frequency tracking (-40dB/decade attenuation)",
      "Phase shift between dual RC stages",
    ],
  },
};

export const amModulationLab: Circuit = {
  id: "am-mod-lab",
  name: "AM Modulation Lab",
  description: "Amplitude Modulation with Spectral Analysis (FFT)",
  components: [
    {
      id: "carrier",
      type: ComponentType.AM_MODULATOR,
      position: { x: -5, y: 0, z: -2 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: { carrierFreq: 50, modFreq: 2, carrierAmp: 5, modIndex: 0.8 },
      state: { voltage: 0, current: 0, power: 0 },
      connections: { input: [], output: ["analyzer"] },
      metadata: { name: "AM Modulator", description: "Generates AM signal" }
    },
    {
      id: "analyzer",
      type: ComponentType.FFT_ANALYZER,
      position: { x: 5, y: 0, z: 2 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      parameters: {},
      state: { voltage: 0, current: 0, power: 0 },
      connections: { input: ["carrier"], output: [] },
      metadata: { name: "FFT Analyzer", description: "Performs Spectral Analysis" }
    }
  ],
  wires: [],
  parameters: { timeStep: 0.0005 },
  metadata: {
    category: "analog",
    difficulty: "advanced",
    learningObjectives: ["Understand AM modulation", "Observe spectral sidebands"]
  }
};

export const allCircuits = [
  simpleResistorCircuit,
  seriesParallelCircuit,
  rcChargingCircuit,
  rlTransientCircuit,
  diodeBridgeRectifier,
  invertingOpAmp,
  rcLowPassFilterCircuit,
  logicGateCircuit,
  fullAdderCircuit,
  blockDiagramCircuit,
  amModulationLab,
];

export function getCircuitById(id: string): Circuit | undefined {
  return allCircuits.find((c) => c.id === id);
}

export function getCircuitsByCategory(
  category: "analog" | "digital" | "control"
): Circuit[] {
  return allCircuits.filter((c) => c.metadata?.category === category);
}
