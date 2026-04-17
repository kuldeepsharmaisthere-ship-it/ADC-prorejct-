/**
 * Core types and interfaces for circuit simulation and visualization
 */

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface ComponentState {
  voltage: number;
  current: number;
  power: number;
  temperature?: number;
  isActive?: boolean;
}

export enum ComponentType {
  // Analog components
  RESISTOR = "resistor",
  CAPACITOR = "capacitor",
  INDUCTOR = "inductor",
  DIODE = "diode",
  BJT = "bjt",
  MOSFET = "mosfet",
  OPAMP = "opamp",
  INDUCTOR_COIL = "inductor_coil",

  // Digital components
  AND_GATE = "and_gate",
  OR_GATE = "or_gate",
  NOT_GATE = "not_gate",
  NAND_GATE = "nand_gate",
  NOR_GATE = "nor_gate",
  XOR_GATE = "xor_gate",
  FLIP_FLOP = "flip_flop",
  COUNTER = "counter",

  // Basic components
  WIRE = "wire",
  GROUND = "ground",
  VOLTAGE_SOURCE = "voltage_source",
  CURRENT_SOURCE = "current_source",
  SWITCH = "switch",
  CLOCK = "clock",

  // Control systems
  BLOCK = "block",
  SUMMING_JUNCTION = "summing_junction",

  // Communication components
  AM_MODULATOR = "am_modulator",
  FM_MODULATOR = "fm_modulator",
  FFT_ANALYZER = "fft_analyzer",
}

export interface Component {
  id: string;
  type: ComponentType;
  position: Vector3;
  rotation: Vector3;
  scale: Vector3;
  parameters: Record<string, number>;
  state: ComponentState;
  connections: {
    input: string[];
    output: string[];
  };
  metadata?: {
    name: string;
    description: string;
    formula?: string;
    unit?: string;
  };
}

export interface Wire {
  id: string;
  from: { componentId: string; pin: string };
  to: { componentId: string; pin: string };
  path: Vector3[];
  current: number;
  voltage: number;
  animate?: boolean;
}

export interface Circuit {
  id: string;
  name: string;
  description: string;
  components: Component[];
  wires: Wire[];
  parameters: {
    voltage?: number;
    frequency?: number;
    timeStep?: number;
  };
  metadata?: {
    category: "analog" | "digital" | "control";
    difficulty: "beginner" | "intermediate" | "advanced";
    learningObjectives: string[];
  };
}

export interface SimulationState {
  time: number;
  isRunning: boolean;
  timeScale: number;
  history: {
    time: number[];
    components: Record<string, ComponentState[]>;
  };
}

export interface InteractionState {
  selectedComponent?: string;
  hoveredComponent?: string;
  focusedComponent?: string;
  activeParameters: Record<string, number>;
}

export interface CameraState {
  position: Vector3;
  target: Vector3;
  zoom: number;
  fov: number;
}

export interface VisualizationOptions {
  showCurrentFlow: boolean;
  showVoltage: boolean;
  showPower: boolean;
  showFormulas: boolean;
  showElectricField: boolean;
  showMagneticField: boolean;
  currentFlowStyle: "particles" | "lines" | "gradient";
  theme: "dark" | "light" | "neon";
}

export interface LearningMode {
  enabled: boolean;
  showFormulas: boolean;
  showExplanations: boolean;
  highlightActivePath: boolean;
  stepByStep: boolean;
  currentStep?: number;
}

export enum SimulationMode {
  CONTINUOUS = "continuous",
  STEP_BY_STEP = "step_by_step",
  ANALYSIS = "analysis",
}

export interface ElectronicsFormulas {
  OhmsLaw: {
    V: string;
    I: string;
    R: string;
  };
  KVL: string;
  KCL: string;
  PowerDissipation: string;
  RCTransient: {
    charging: string;
    discharging: string;
  };
  RLTransient: {
    charging: string;
    discharging: string;
  };
  RLCResonance: string;
}
