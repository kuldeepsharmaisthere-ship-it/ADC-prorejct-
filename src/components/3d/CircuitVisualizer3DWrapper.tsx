'use client';

import dynamic from 'next/dynamic';
import { Component, Wire } from '@/lib/circuit/types';

const CircuitVisualizer3DComponent = dynamic(
  () => import('./CircuitVisualizer3D').then(mod => mod.CircuitVisualizer3D),
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-black/40">
        <div className="text-white text-center">
          <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2" />
          <p>Loading 3D Circuit Visualizer...</p>
        </div>
      </div>
    ),
  }
);

interface CircuitVisualizer3DWrapperProps {
  components: Component[];
  wires: Wire[];
  selectedComponentId: string | null;
  hoveredComponentId: string | null;
  activeTool?: "select" | "wire" | "place";
  placingType?: any;
  onComponentSelected?: (id: string) => void;
  onComponentHovered?: (id: string | null) => void;
  onAddComponent?: (type: any, pos: any) => void;
  onUpdateComponentPosition?: (id: string, pos: any) => void;
  onAddWire?: (from: string, to: string) => void;
  onRemoveComponent?: (id: string) => void;
}

export function CircuitVisualizer3DWrapper({
  components,
  wires,
  selectedComponentId,
  hoveredComponentId,
  activeTool,
  placingType,
  onComponentSelected,
  onComponentHovered,
  onAddComponent,
  onUpdateComponentPosition,
  onAddWire,
  onRemoveComponent,
}: CircuitVisualizer3DWrapperProps) {
  return (
    <CircuitVisualizer3DComponent
      components={components}
      wires={wires}
      selectedComponentId={selectedComponentId}
      hoveredComponentId={hoveredComponentId}
      activeTool={activeTool}
      placingType={placingType}
      onComponentSelected={onComponentSelected}
      onComponentHovered={onComponentHovered}
      onAddComponent={onAddComponent}
      onUpdateComponentPosition={onUpdateComponentPosition}
      onAddWire={onAddWire}
      onRemoveComponent={onRemoveComponent}
    />
  );
}
