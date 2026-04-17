"use client";

import React, { useRef, useMemo, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  PerspectiveCamera,
  Grid,
  Float,
  Stars,
  Bounds,
  Center,
  Html,
} from "@react-three/drei";
import * as THREE from "three";
import { Component, ComponentType, Wire } from "@/lib/circuit/types";
import {
  getComponentColor,
  getCurrentFlowIntensity,
  getVoltageColor,
  use3DStore,
} from "@/lib/circuit/store";
import { componentGeometryFactory } from "@/lib/circuit/componentGeometries";

/**
 * Field Animation for Inductors (Magnetic Loops)
 */
function MagneticField({ active, intensity }: { active: boolean; intensity: number }) {
  const group = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (!group.current || !active) return;
    const time = state.clock.getElapsedTime();
    group.current.children.forEach((child, i) => {
      const scale = 1 + ((time * 0.5 + i * 0.3) % 1.5) * intensity;
      child.scale.set(scale, scale, scale);
      const mesh = child as THREE.Mesh;
      if (mesh.material && !Array.isArray(mesh.material)) {
        (mesh.material as THREE.MeshBasicMaterial).opacity = (1 - (scale - 1) / 1.5) * 0.3 * intensity;
      }
    });
  });

  return (
    <group ref={group} visible={active && intensity > 0.01}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.5, 0.02, 8, 32]} />
          <meshBasicMaterial color="#FFD700" transparent opacity={0.2} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Field Animation for Capacitors (Electric Field)
 */
function ElectricField({ active, intensity }: { active: boolean; intensity: number }) {
  const mesh = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!mesh.current || !active) return;
    const material = mesh.current.material as THREE.MeshBasicMaterial;
    if (material) {
      material.opacity = (0.1 + Math.sin(state.clock.getElapsedTime() * 10) * 0.1) * intensity;
    }
  });

  return (
    <mesh ref={mesh} visible={active && intensity > 0.01}>
      <boxGeometry args={[0.6, 1, 0.2]} />
      <meshBasicMaterial color="#00D4FF" transparent opacity={0.1} />
    </mesh>
  );
}

/**
 * 3D Component Renderer
 */
interface ComponentRendererProps {
  component: Component;
  isSelected: boolean;
  isHovered: boolean;
  onHover?: (hovering: boolean) => void;
  onClick?: () => void;
}

function Component3D({
  component,
  isSelected,
  isHovered,
  onHover,
  onClick,
}: ComponentRendererProps) {
  const ref = useRef<THREE.Group>(null);
  const showFields = use3DStore((state) => state.visualization.showElectricField);
  const showVoltage = use3DStore((state) => state.visualization.showVoltage);
  
  
  // Get geometry from factory
  const geometryElement = useMemo(() => {
    let result;
    const factory = (componentGeometryFactory as any)[component.type.toLowerCase()];
    if (factory) {
      result = factory(component.parameters);
    } else {
      result = new THREE.BoxGeometry(1.2, 1.2, 1.2);
    }
    
    // If the factory returned a raw BufferGeometry, wrap it in a Mesh
    if (result.isBufferGeometry) {
      const mesh = new THREE.Mesh(result, new THREE.MeshStandardMaterial());
      return mesh;
    }
    return result;
  }, [component.type, JSON.stringify(component.parameters)]);

  const isActive = component.state.isActive || false;
  const color = getComponentColor(component.type, isActive, isSelected, isHovered);

  useFrame((state) => {
    if (ref.current) {
      // Pulse effect for active or selected
      if (isSelected) {
        const scale = 1 + Math.sin(state.clock.getElapsedTime() * 5) * 0.05;
        ref.current.scale.set(scale, scale, scale);
      }
    }
  });

  return (
    <group
      position={[component.position.x, component.position.y, component.position.z]}
      rotation={[component.rotation.x, component.rotation.y, component.rotation.z]}
    >
      <Float speed={isActive ? 2 : 0} rotationIntensity={isActive ? 0.2 : 0} floatIntensity={isActive ? 0.5 : 0}>
        <group
          ref={ref}
          onPointerOver={(e) => { e.stopPropagation(); onHover?.(true); }}
          onPointerOut={(e) => { e.stopPropagation(); onHover?.(false); }}
          onClick={(e) => { e.stopPropagation(); onClick?.(); }}
        >
          {/* Main Mesh */}
          <primitive object={geometryElement} />

          {/* Realistic Leads (Legs) */}
          <group>
            {/* Left/Standard Lead */}
            <mesh position={[-0.4, -0.4, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.8, 8]} />
              <meshStandardMaterial color="#c0c0c0" metalness={0.9} roughness={0.1} />
            </mesh>
            {/* Right/Second Lead */}
            <mesh position={[0.4, -0.4, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.8, 8]} />
              <meshStandardMaterial color="#c0c0c0" metalness={0.9} roughness={0.1} />
            </mesh>
          </group>
          
          {/* Overwrite materials for selection/hover/active */}
          {geometryElement.traverse && geometryElement.traverse((child: any) => {
            if (child.isMesh) {
              child.material = new THREE.MeshStandardMaterial({
                color: color,
                emissive: isSelected || isHovered ? color : (isActive ? color : "#000000"),
                emissiveIntensity: isSelected ? 1 : isHovered ? 0.5 : (isActive ? 0.3 : 0),
                metalness: 0.8,
                roughness: 0.2,
              });
            }
          })}

          {/* Special Fields */}
          {component.type === ComponentType.INDUCTOR && (
            <MagneticField active={showFields} intensity={isActive ? 1 : 0} />
          )}
          {component.type === ComponentType.CAPACITOR && (
            <ElectricField active={showFields} intensity={Math.abs(component.state.voltage) / 5} />
          )}
        </group>
      </Float>

      {/* Tooltip Badge */}
      {showVoltage && (
        <Html position={[0, 2.2, 0]} center zIndexRange={[100, 0]}>
          <div className={`
            px-3 py-1.5 rounded-md text-[11px] font-mono font-bold whitespace-nowrap shadow-2xl border
            ${isSelected ? "bg-cyan-500 text-black border-cyan-400 ring-2 ring-cyan-500/50" : "bg-zinc-900 text-zinc-100 border-zinc-800"}
            transition-all duration-300 transform ${isHovered || isSelected ? 'scale-110' : 'scale-100 opacity-90'}
          `}>
            <div className="flex flex-col items-center pointer-events-none">
              <span className={`text-[8px] uppercase tracking-widest mb-0.5 ${isSelected ? 'text-black/60' : 'text-zinc-500'}`}>
                {component.metadata?.name || component.type}
              </span>
              <div className="flex gap-2 items-center">
                <span className={isSelected ? 'text-black' : 'text-cyan-400'}>
                  {component.state.voltage.toFixed(2)}V
                </span>
                <div className={`w-[1px] h-2 ${isSelected ? 'bg-black/20' : 'bg-zinc-700'}`} />
                <span className={isSelected ? 'text-black' : 'text-emerald-400'}>
                  {component.state.current.toFixed(4)}A
                </span>
              </div>
            </div>
            
            {/* Tooltip Pointer */}
            <div className={`
              absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 border-r border-b
              ${isSelected ? "bg-cyan-500 border-cyan-400" : "bg-zinc-900 border-zinc-800"}
            `} />
          </div>
        </Html>
      )}
    </group>
  );
}

/**
 * Wire Renderer with Curved Jumper Paths
 */
function Wire3D({ wire, components }: { wire: Wire; components: Component[] }) {
  const pointsRef = useRef<THREE.Points>(null);
  const showCurrentFlow = use3DStore((state) => state.visualization.showCurrentFlow);
  const fromComp = components.find(c => c.id === wire.from.componentId);
  const toComp = components.find(c => c.id === wire.to.componentId);

  if (!fromComp || !toComp) return null;

  const start = new THREE.Vector3(fromComp.position.x, 0, fromComp.position.z);
  const end = new THREE.Vector3(toComp.position.x, 0, toComp.position.z);
  
  // Create Curved Path for Jumper Wire
  const curve = useMemo(() => {
    const mid = new THREE.Vector3().lerpVectors(start, end, 0.5);
    const dist = start.distanceTo(end);
    const height = Math.min(Math.max(dist * 0.5, 2), 6); // Arched height based on distance
    
    return new THREE.CatmullRomCurve3([
      start,
      new THREE.Vector3(start.x, height, start.z),
      new THREE.Vector3(end.x, height, end.z),
      end
    ]);
  }, [start, end]);

  const flowIntensity = getCurrentFlowIntensity(wire.current);
  const voltageColor = getVoltageColor(wire.voltage);

  // Particles
  const particleCount = 20;
  const positions = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const p = curve.getPoint(i / particleCount);
      pos[i * 3] = p.x;
      pos[i * 3 + 1] = p.y;
      pos[i * 3 + 2] = p.z;
    }
    return pos;
  }, [curve]);

  useFrame((state) => {
    if (pointsRef.current && flowIntensity > 0.01) {
      const time = state.clock.getElapsedTime();
      const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const speed = 1.5 * flowIntensity;
        const t = (i / particleCount + time * speed) % 1.0;
        const p = curve.getPoint(t);
        posAttr.setXYZ(i, p.x, p.y, p.z);
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* 3D Curved Wire Tube */}
      <mesh castShadow>
        <tubeGeometry args={[curve, 32, 0.06, 8, false]} />
        <meshStandardMaterial 
          color={voltageColor} 
          roughness={0.7} // PVC Matte Look
          metalness={0.1}
          transparent 
          opacity={0.9} 
          emissive={voltageColor} 
          emissiveIntensity={0.1} 
        />
      </mesh>

      {/* Particles following the curve */}
      <points ref={pointsRef} visible={showCurrentFlow && flowIntensity > 0.01}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.15 * (1 + flowIntensity)}
          color="#00FF88"
          transparent
          opacity={0.9 * flowIntensity}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

/**
 * Breadboard Mesh Component
 */
const HOLE_PITCH = 0.5;
const BOARD_WIDTH = 30;
const BOARD_HEIGHT = 10;

function Breadboard3D() {
  const holes = useMemo(() => {
    const pts = [];
    // Two main grids (5 holes each) separated by a valley
    for (let x = -BOARD_WIDTH/2 + 1; x <= BOARD_WIDTH/2 - 1; x += HOLE_PITCH) {
      // Top grid (5 columns: A, B, C, D, E)
      for (let z = -4; z <= -1; z += HOLE_PITCH) {
        pts.push(new THREE.Vector3(x, 0.201, z));
      }
      // Bottom grid (5 columns: F, G, H, I, J)
      for (let z = 1; z <= 4; z += HOLE_PITCH) {
        pts.push(new THREE.Vector3(x, 0.201, z));
      }
    }
    return pts;
  }, []);

  return (
    <group position={[0, -0.6, 0]}>
      {/* Main Board Base with rounded edges logic */}
      <mesh receiveShadow castShadow>
        <boxGeometry args={[BOARD_WIDTH, 0.4, BOARD_HEIGHT]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} metalness={0.1} />
      </mesh>
      
      {/* Center Valley */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[BOARD_WIDTH - 0.5, 0.2, 0.8]} />
        <meshStandardMaterial color="#f0f0f0" roughness={0.8} />
      </mesh>
      
      {/* Holes Grid - Enhanced visibility */}
      {holes.map((pos, i) => (
        <mesh key={i} position={pos} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.09, 12]} />
          <meshBasicMaterial 
            color="#000000" 
            transparent 
            opacity={0.8} 
          />
        </mesh>
      ))}

      {/* Decorative hole rims for realism */}
      {holes.map((pos, i) => (
        <mesh key={`rim-${i}`} position={[pos.x, pos.y - 0.001, pos.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.091, 0.11, 12]} />
          <meshBasicMaterial color="#e2e8f0" />
        </mesh>
      ))}

      {/* Row/Column Markings */}
      <Html position={[-BOARD_WIDTH/2 + 0.5, 0.22, -4.5]} center zIndexRange={[10, 0]}>
        <div className="text-[7px] font-mono font-bold text-zinc-400 select-none opacity-80 uppercase tracking-tighter">A B C D E</div>
      </Html>
      <Html position={[-BOARD_WIDTH/2 + 0.5, 0.22, 4.5]} center zIndexRange={[10, 0]}>
        <div className="text-[7px] font-mono font-bold text-zinc-400 select-none opacity-80 uppercase tracking-tighter">F G H I J</div>
      </Html>
    </group>
  );
}

/**
 * Realistic Workbench Surface
 */
function Workbench() {
  return (
    <group position={[0, -0.85, 0]}>
      {/* Wooden Table Top */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial 
          color="#2d1d0d" // Dark Walnut
          roughness={0.6}
          metalness={0.1}
        />
      </mesh>
      
      {/* Anti-static Mat (Optional visual flavor) */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 20]} />
        <meshStandardMaterial 
          color="#1e293b" // Slate blue mat
          roughness={0.4}
        />
      </mesh>
    </group>
  );
}

/**
 * Utility to snap world coords to breadboard grid
 */
function snapToGrid(coord: number) {
  return Math.round(coord / HOLE_PITCH) * HOLE_PITCH;
}

/**
 * Sub-component for 3D interactions (must be inside Canvas)
 */
function SceneInteraction({
  activeTool,
  placingType,
  hoveredComponentId,
  selectedComponentId,
  onAddComponent,
  onUpdateComponentPosition,
  onAddWire,
  onComponentSelected,
  components
}: any) {
  const { raycaster } = useThree();
  const [ghostPos, setGhostPos] = useState<THREE.Vector3 | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [wireStartId, setWireStartId] = useState<string | null>(null);

  const gridPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.6), []);

  const getHoleAtPointer = () => {
    const planeIntersect = new THREE.Vector3();
    raycaster.ray.intersectPlane(gridPlane, planeIntersect);
    
    let x = snapToGrid(planeIntersect.x);
    let z = snapToGrid(planeIntersect.z);

    // IC Valley Awareness: If it's an IC, bridge the gap
    const isIC = placingType && [
      ComponentType.AND_GATE, ComponentType.OR_GATE, ComponentType.NOT_GATE,
      ComponentType.NAND_GATE, ComponentType.NOR_GATE, ComponentType.XOR_GATE,
      ComponentType.OPAMP
    ].includes(placingType as any);

    if (isIC) {
      // Snap Z specifically to the valley center (-0.5 or 0.5)
      z = z > 0 ? 0.5 : -0.5;
    }

    return new THREE.Vector3(x, 0, z);
  };

  return (
    <>
      {/* Interaction Plane - Must be visible=true to catch pointer events */}
      <mesh 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, -0.4, 0]} 
        onPointerMove={() => {
          if (activeTool === "place") setGhostPos(getHoleAtPointer());
          if (isDragging && draggedId) {
            const pos = getHoleAtPointer();
            onUpdateComponentPosition?.(draggedId, { x: pos.x, y: 0, z: pos.z });
          }
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          if (activeTool === "place" && placingType && ghostPos) {
            onAddComponent?.(placingType as any, { x: ghostPos.x, y: 0, z: ghostPos.z });
          } else if (activeTool === "wire") {
            if (hoveredComponentId) {
              if (!wireStartId) setWireStartId(hoveredComponentId);
              else if (wireStartId !== hoveredComponentId) {
                onAddWire?.(wireStartId, hoveredComponentId);
                setWireStartId(null);
              }
            } else setWireStartId(null);
          } else if (activeTool === "select" && hoveredComponentId) {
            setIsDragging(true);
            setDraggedId(hoveredComponentId);
          } else {
            onComponentSelected?.(null);
          }
        }}
        onPointerUp={() => {
          setIsDragging(false);
          setDraggedId(null);
        }}
      >
        <planeGeometry args={[100, 100]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Ghost Component - Visual feedback for placement */}
      {activeTool === "place" && placingType && ghostPos && (
        <group position={[ghostPos.x, 0, ghostPos.z]}>
          <Component3D 
            component={{ 
              id: 'ghost', type: placingType as any, 
              position: {x:0, y:0, z:0}, rotation: {x:0, y:0, z:0},
              state: {voltage:0, current:0, power:0, isActive: false}, 
              parameters: {},
              connections: {input:[], output:[]}, scale: {x:1, y:1, z:1}
            }} 
            isSelected={false} isHovered={true}
          />
          {/* Snap Indicator */}
          <mesh position={[0, 0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.3, 0.35, 16]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.5} />
          </mesh>

          {/* Floating Hint */}
          <Html position={[0, 1.5, 0]} center>
            <div className="px-3 py-1.5 bg-cyan-500/90 backdrop-blur-md rounded-full border border-cyan-400/50 shadow-xl shadow-cyan-500/20 pointer-events-none whitespace-nowrap">
              <span className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                Click to place on breadboard
              </span>
            </div>
          </Html>
        </group>
      )}

      {activeTool === "wire" && wireStartId && (
        <Wire3D 
          wire={{
            id: 'preview', from: { componentId: wireStartId, pin: 'out' },
            to: { componentId: 'ghost', pin: 'in' }, path: [], current: 0, voltage: 0
          }}
          components={[...components, { id: 'ghost', position: getHoleAtPointer(), type: ComponentType.WIRE }]}
        />
      )}

      <OrbitControls makeDefault dampingFactor={0.1} enableRotate={!isDragging} enablePan={!isDragging} />
    </>
  );
}


export function CircuitVisualizer3D({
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
}: any) {
  const activeWires = useMemo(() => {
    if (wires && wires.length > 0) return wires;
    const generated: Wire[] = [];
    components.forEach((comp: Component) => {
      if (comp.connections?.output) {
        comp.connections.output.forEach((outId: string) => {
          generated.push({
            id: `wire-${comp.id}-${outId}`,
            from: { componentId: comp.id, pin: "out" },
            to: { componentId: outId, pin: "in" },
            path: [], current: comp.state.current || 0.5, voltage: comp.state.voltage || 5,
          });
        });
      }
    });
    return generated;
  }, [wires, components]);

  return (
    <div className="w-full h-full relative">
      <Canvas
        shadows
        camera={{ position: [20, 20, 20], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={["#f8fafc"]} />
        
        {/* Studio Lighting */}
        <ambientLight intensity={0.7} />
        <directionalLight 
          position={[10, 20, 10]} 
          intensity={1.2} 
          castShadow 
          shadow-mapSize={[2048, 2048]}
        />
        <pointLight position={[-10, 10, -10]} intensity={0.5} />
        <spotLight position={[0, 15, 0]} angle={0.3} penumbra={1} intensity={1} castShadow />

        <Breadboard3D />
        <Workbench />

        <SceneInteraction 
          activeTool={activeTool}
          placingType={placingType}
          hoveredComponentId={hoveredComponentId}
          selectedComponentId={selectedComponentId}
          onAddComponent={onAddComponent}
          onUpdateComponentPosition={onUpdateComponentPosition}
          onAddWire={onAddWire}
          onComponentSelected={onComponentSelected}
          components={components}
        />

        {/* Components & Wires grouped for Bounds fitting */}
        <Bounds fit clip observe margin={1.2}>
          <Center top>
            <group position={[0, -0.42, 0]}>
              {components.map((comp: any) => (
                <Component3D
                  key={comp.id}
                  component={{
                    ...comp,
                    position: { 
                      x: snapToGrid(comp.position.x),
                      y: 0, 
                      z: snapToGrid(comp.position.z) 
                    }
                  }}
                  isSelected={comp.id === selectedComponentId}
                  isHovered={comp.id === hoveredComponentId}
                  onHover={(h) => onComponentHovered?.(h ? comp.id : null)}
                  onClick={() => onComponentSelected?.(comp.id)}
                />
              ))}

              {activeWires.map((wire: any) => (
                <Wire3D 
                  key={wire.id} 
                  wire={wire} 
                  components={components.map(c => ({
                    ...c, 
                    position: {
                      x: snapToGrid(c.position.x),
                      y: 0,
                      z: snapToGrid(c.position.z)
                    }
                  }))} 
                />
              ))}
            </group>
          </Center>
        </Bounds>
      </Canvas>
    </div>
  );
}
