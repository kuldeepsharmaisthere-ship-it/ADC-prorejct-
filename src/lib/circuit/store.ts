/**
 * Core 3D rendering engine using Three.js and React Three Fiber
 */

import { create } from "zustand";
import {
  Circuit,
  Component,
  ComponentType,
  VisualizationOptions,
  CameraState,
  SimulationState,
} from "./types";

interface Store3D {
  circuit: Circuit | null;
  simulation: SimulationState | null;
  visualization: VisualizationOptions;
  camera: CameraState;
  selectedComponent: string | null;
  hoveredComponent: string | null;

  setCircuit: (circuit: Circuit) => void;
  setSimulation: (simulation: SimulationState) => void;
  updateVisualization: (options: Partial<VisualizationOptions>) => void;
  updateCamera: (state: Partial<CameraState>) => void;
  selectComponent: (id: string | null) => void;
  hoverComponent: (id: string | null) => void;
}

export const use3DStore = create<Store3D>((set) => ({
  circuit: null,
  simulation: null,
  visualization: {
    showCurrentFlow: true,
    showVoltage: true,
    showPower: false,
    showFormulas: false,
    showElectricField: false,
    showMagneticField: false,
    currentFlowStyle: "particles",
    theme: "neon",
  },
  camera: {
    position: { x: 0, y: 0, z: 10 },
    target: { x: 0, y: 0, z: 0 },
    zoom: 1,
    fov: 45,
  },
  selectedComponent: null,
  hoveredComponent: null,

  setCircuit: (circuit) => set({ circuit }),
  setSimulation: (simulation) => set({ simulation }),
  updateVisualization: (options) =>
    set((state) => ({
      visualization: { ...state.visualization, ...options },
    })),
  updateCamera: (state) =>
    set((stateStore) => ({
      camera: { ...stateStore.camera, ...state },
    })),
  selectComponent: (id) => set({ selectedComponent: id }),
  hoverComponent: (id) => set({ hoveredComponent: id }),
}));

/**
 * Generate 3D geometry for components
 */
export function getComponentGeometry(
  type: ComponentType
): {
  geometry: string;
  scale: [number, number, number];
  color: string;
} {
  const geometries: Record<
    ComponentType,
    { geometry: string; scale: [number, number, number]; color: string }
  > = {
    [ComponentType.RESISTOR]: {
      geometry: "box",
      scale: [1.5, 0.3, 0.3],
      color: "#FF6B9D",
    },
    [ComponentType.CAPACITOR]: {
      geometry: "capacitor",
      scale: [0.8, 1.2, 0.3],
      color: "#00D4FF",
    },
    [ComponentType.INDUCTOR]: {
      geometry: "inductor",
      scale: [1, 0.5, 0.5],
      color: "#FFD700",
    },
    [ComponentType.DIODE]: {
      geometry: "diode",
      scale: [0.8, 0.4, 0.4],
      color: "#FF4444",
    },
    [ComponentType.BJT]: {
      geometry: "bjt",
      scale: [0.8, 1.2, 0.8],
      color: "#FF9500",
    },
    [ComponentType.MOSFET]: {
      geometry: "mosfet",
      scale: [0.8, 1.4, 0.8],
      color: "#9D4EDD",
    },
    [ComponentType.OPAMP]: {
      geometry: "opamp",
      scale: [1, 1.2, 0.8],
      color: "#3A86FF",
    },
    [ComponentType.INDUCTOR_COIL]: {
      geometry: "coil",
      scale: [1.2, 0.6, 0.6],
      color: "#FFD700",
    },
    [ComponentType.AND_GATE]: {
      geometry: "and_gate",
      scale: [1, 0.8, 0.4],
      color: "#00FF41",
    },
    [ComponentType.OR_GATE]: {
      geometry: "or_gate",
      scale: [1, 0.8, 0.4],
      color: "#00FF41",
    },
    [ComponentType.NOT_GATE]: {
      geometry: "box",
      scale: [0.6, 0.6, 0.4],
      color: "#00FF41",
    },
    [ComponentType.NAND_GATE]: {
      geometry: "nand_gate",
      scale: [1, 0.8, 0.4],
      color: "#00FF41",
    },
    [ComponentType.NOR_GATE]: {
      geometry: "nor_gate",
      scale: [1, 0.8, 0.4],
      color: "#00FF41",
    },
    [ComponentType.XOR_GATE]: {
      geometry: "xor_gate",
      scale: [1.2, 0.8, 0.4],
      color: "#00FF41",
    },
    [ComponentType.FLIP_FLOP]: {
      geometry: "flip_flop",
      scale: [1.2, 1.2, 0.5],
      color: "#00FF41",
    },
    [ComponentType.COUNTER]: {
      geometry: "counter",
      scale: [1.4, 1.2, 0.5],
      color: "#00FF41",
    },
    [ComponentType.WIRE]: {
      geometry: "cylinder",
      scale: [0.1, 1, 0.1],
      color: "#FFFFFF",
    },
    [ComponentType.GROUND]: {
      geometry: "ground",
      scale: [0.5, 0.5, 0.3],
      color: "#FFAA00",
    },
    [ComponentType.VOLTAGE_SOURCE]: {
      geometry: "sphere",
      scale: [0.6, 0.6, 0.6],
      color: "#FF5733",
    },
    [ComponentType.CURRENT_SOURCE]: {
      geometry: "sphere",
      scale: [0.6, 0.6, 0.6],
      color: "#FF9733",
    },
    [ComponentType.SWITCH]: {
      geometry: "switch",
      scale: [0.8, 0.4, 0.4],
      color: "#FFD700",
    },
    [ComponentType.CLOCK]: {
      geometry: "sphere",
      scale: [0.5, 0.5, 0.5],
      color: "#00FFFF",
    },
    [ComponentType.BLOCK]: {
      geometry: "box",
      scale: [1.2, 0.8, 0.6],
      color: "#8B00FF",
    },
    [ComponentType.SUMMING_JUNCTION]: {
      geometry: "sphere",
      scale: [0.6, 0.6, 0.6],
      color: "#FFFF00",
    },
    [ComponentType.AM_MODULATOR]: {
      geometry: "box",
      scale: [1, 1, 0.6],
      color: "#9333EA",
    },
    [ComponentType.FM_MODULATOR]: {
      geometry: "box",
      scale: [1, 1, 0.6],
      color: "#9333EA",
    },
    [ComponentType.FFT_ANALYZER]: {
      geometry: "box",
      scale: [1.2, 0.8, 0.5],
      color: "#0EA5E9",
    },
  };

  return geometries[type] || { geometry: "box", scale: [1, 1, 1], color: "#CCCCCC" };
}

/**
 * Get standard color for component based on state
 */
export function getComponentColor(
  type: ComponentType,
  isActive: boolean,
  isSelected: boolean,
  isHovered: boolean
): string {
  const baseColor = getComponentGeometry(type).color;

  if (isSelected) return "#00FF00"; // Bright green for selection
  if (isHovered) return "#FFFF00"; // Yellow for hover
  if (isActive && type !== ComponentType.WIRE) return "#FF00FF"; // Magenta for active

  return baseColor;
}

/**
 * Calculate current flow particle density based on current
 */
export function getCurrentFlowIntensity(current: number): number {
  return Math.min(1, current / 1);
}

/**
 * Get color based on voltage
 */
export function getVoltageColor(voltage: number, maxVoltage: number = 12): string {
  const normalized = Math.min(1, Math.abs(voltage) / maxVoltage);

  // Blue -> Cyan -> Green -> Yellow -> Red
  if (normalized < 0.25) {
    const t = normalized * 4;
    return `rgb(0, ${Math.floor(255 * t)}, 255)`;
  } else if (normalized < 0.5) {
    const t = (normalized - 0.25) * 4;
    return `rgb(0, 255, ${Math.floor(255 * (1 - t))})`;
  } else if (normalized < 0.75) {
    const t = (normalized - 0.5) * 4;
    return `rgb(${Math.floor(255 * t)}, 255, 0)`;
  } else {
    const t = (normalized - 0.75) * 4;
    return `rgb(255, ${Math.floor(255 * (1 - t))}, 0)`;
  }
}

/**
 * Compute optimal camera position to view circuit
 */
export function computeOptimalCameraPosition(
  components: Component[]
): { position: [number, number, number]; target: [number, number, number] } {
  if (components.length === 0) {
    return {
      position: [0, 0, 10],
      target: [0, 0, 0],
    };
  }

  // Calculate bounding box
  let minX = Infinity,
    maxX = -Infinity;
  let minY = Infinity,
    maxY = -Infinity;
  let minZ = Infinity,
    maxZ = -Infinity;

  components.forEach((comp) => {
    const { x, y, z } = comp.position;
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  });

  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const centerZ = (minZ + maxZ) / 2;

  const width = maxX - minX;
  const height = maxY - minY;
  const depth = maxZ - minZ;

  const maxDim = Math.max(width, height, depth);
  const distance = maxDim * 1.5;

  return {
    position: [centerX, centerY + 2, centerZ + distance],
    target: [centerX, centerY, centerZ],
  };
}
