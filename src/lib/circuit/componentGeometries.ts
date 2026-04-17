/**
 * Component Model Geometry Factories
 * Creates Three.js geometry for electronic components
 */

import * as THREE from "three";

/**
 * Create an IC geometry (DIP14 style)
 */
export function createICGeometry(): THREE.Group {
  const group = new THREE.Group();

  // IC Body (Black epoxy)
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x111111,
    roughness: 0.3,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 0.8), bodyMaterial);
  group.add(body);

  // Pin 1 Notch
  const notch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.45, 16, 1, false, 0, Math.PI),
    bodyMaterial
  );
  notch.position.set(-1.1, 0, 0);
  notch.rotation.z = Math.PI / 2;
  group.add(notch);

  // Pins (7 on each side)
  const pinMaterial = new THREE.MeshStandardMaterial({
    color: 0xcccccc,
    metalness: 0.9,
    roughness: 0.1,
  });

  for (let i = 0; i < 7; i++) {
    // Top side pins
    const pinTop = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.6, 0.1), pinMaterial);
    pinTop.position.set(-0.9 + i * 0.3, -0.2, -0.45);
    group.add(pinTop);

    // Bottom side pins
    const pinBottom = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.6, 0.1), pinMaterial);
    pinBottom.position.set(-0.9 + i * 0.3, -0.2, 0.45);
    group.add(pinBottom);
  }

  return group;
}

/**
 * Create a resistor geometry with visible zigzag pattern
 */
/**
 * Create a resistor geometry with color bands
 */
/**
 * Calculate standard 4-band resistor colors
 */
function getResistorBands(resistance: number): number[] {
  const colors = [
    0x000000, // Black (0)
    0x8b4513, // Brown (1)
    0xff0000, // Red (2)
    0xffa500, // Orange (3)
    0xffff00, // Yellow (4)
    0x008000, // Green (5)
    0x0000ff, // Blue (6)
    0x800080, // Violet (7)
    0x808080, // Gray (8)
    0xffffff, // White (9)
  ];

  if (resistance <= 0) return [colors[0], colors[0], colors[0], 0xffd700];

  // Logic for 4-band: Digit 1, Digit 2, Multiplier, Tolerance
  const val = Math.floor(resistance);
  const str = val.toString();
  const firstDigit = parseInt(str[0]) || 0;
  const secondDigit = str.length > 1 ? parseInt(str[1]) : 0;
  const multiplier = Math.max(0, str.length - 2);

  return [
    colors[firstDigit],
    colors[secondDigit],
    colors[multiplier % 10], // Multiplier band
    0xffd700, // Gold tolerance (Fixed 5%)
  ];
}

/**
 * Create a resistor geometry with dynamic color bands
 */
export function createResistorGeometry(params: any = {}): THREE.Group {
  const group = new THREE.Group();
  const resistance = params.resistance || 1000;
  
  // Resistor body
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0xd2b48c, // Tan/Beige body
    roughness: 0.6,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.8, 16), bodyMaterial);
  body.rotation.z = Math.PI / 2;
  group.add(body);

  // Dynamic Color bands
  const bands = getResistorBands(resistance);
  bands.forEach((col, i) => {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.05, 16),
      new THREE.MeshStandardMaterial({ color: col })
    );
    band.position.x = -0.3 + i * 0.2;
    band.rotation.z = Math.PI / 2;
    group.add(band);
  });

  return group;
}

/**
 * Create a capacitor geometry (two parallel plates)
 */
/**
 * Create a capacitor geometry (Ceramic Disk style)
 */
export function createCapacitorGeometry(): THREE.Group {
  const group = new THREE.Group();

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0xffa500, // Orange ceramic
    roughness: 0.5,
  });

  const disk = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.6, 0.2), // Rounded disk approximation
    bodyMaterial
  );
  group.add(disk);

  return group;
}

/**
 * Create an inductor coil geometry
 */
export function createInductorGeometry(): THREE.Group {
  const group = new THREE.Group();

  const coilMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    metalness: 0.7,
    roughness: 0.3,
  });

  // Create coil using cylinders
  for (let i = 0; i < 4; i++) {
    const coil = new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.05, 8, 32),
      coilMaterial
    );
    coil.position.x = i * 0.3 - 0.45;
    coil.rotation.y = Math.PI / 2;
    group.add(coil);
  }

  return group;
}

/**
 * Create a diode geometry
 */
/**
 * Create a diode geometry (1N4007 style)
 */
export function createDiodeGeometry(): THREE.Group {
  const group = new THREE.Group();

  // Cylindrical body
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.7, 32),
    new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.3, metalness: 0.2 })
  );
  body.rotation.z = Math.PI / 2;
  group.add(body);

  // Cathode band (Silver/Gray)
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.1, 32),
    new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.8 })
  );
  band.position.x = 0.25;
  band.rotation.z = Math.PI / 2;
  group.add(band);

  return group;
}

/**
 * Create a BJT transistor geometry
 */
export function createBJTGeometry(): THREE.Group {
  const group = new THREE.Group();

  const baseMaterial = new THREE.MeshStandardMaterial({
    color: 0xff9500,
    metalness: 0.8,
    roughness: 0.2,
  });

  // Base (horizontal line)
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.4, 0.1),
    baseMaterial
  );
  group.add(base);

  // Collector (line from top)
  const collector = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.5, 16),
    baseMaterial
  );
  collector.position.y = 0.3;
  group.add(collector);

  // Emitter (line from bottom with arrow)
  const emitter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.5, 16),
    baseMaterial
  );
  emitter.position.y = -0.3;
  group.add(emitter);

  return group;
}

/**
 * Create a MOSFET transistor geometry
 */
export function createMOSFETGeometry(): THREE.Group {
  const group = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color: 0x9d4edd,
    metalness: 0.8,
    roughness: 0.2,
  });

  // Gate
  const gate = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.6, 0.1), material);
  gate.position.x = -0.2;
  group.add(gate);

  // Channel (represented as thin box)
  const channel = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.08, 0.08),
    material
  );
  group.add(channel);

  // Drain
  const drain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.4, 16),
    material
  );
  drain.position.y = 0.25;
  group.add(drain);

  // Source
  const source = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.4, 16),
    material
  );
  source.position.y = -0.25;
  group.add(source);

  return group;
}

/**
 * Create an op-amp geometry (triangular)
 */
export function createOpAmpGeometry(): THREE.Group {
  const group = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color: 0x3a86ff,
    metalness: 0.8,
    roughness: 0.2,
  });

  // Create a triangular prism
  const vertices = new Float32Array([
    // Front face (triangle)
    0.6, 0, 0, -0.6, 0.4, 0, -0.6, -0.4, 0,
    // Back face (triangle)
    0.6, 0, 0.3, -0.6, 0.4, 0.3, -0.6, -0.4, 0.3,
  ]);

  const indices = new Uint32Array([
    // Front
    0, 1, 2,
    // Back
    3, 5, 4,
    // Bottom
    0, 2, 5,
    2, 5, 3,
    // Left
    1, 0, 3,
    1, 3, 4,
    // Right
    0, 2, 3,
    0, 3, 4,
  ]);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeVertexNormals();

  const opamp = new THREE.Mesh(geometry, material);
  group.add(opamp);

  return group;
}

/**
 * Create AND gate geometry
 */
export function createAndGateGeometry(): THREE.Group {
  const group = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color: 0x00ff41,
    metalness: 0.7,
    roughness: 0.3,
  });

  // Main body - flat box
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1, 0.8, 0.2),
    material
  );
  group.add(body);

  // Add label "AND"
  // (In a real implementation, use canvas texture)

  return group;
}

/**
 * Create a switch geometry
 */
export function createSwitchGeometry(): THREE.Group {
  const group = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    metalness: 0.8,
    roughness: 0.2,
  });

  // Base
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.2, 0.2),
    material
  );
  group.add(base);

  // Toggle arm (will rotate based on state)
  const arm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.4, 16),
    material
  );
  arm.rotation.z = Math.PI / 4;
  arm.position.y = 0.2;
  group.add(arm);

  return group;
}

/**
 * Create a ground symbol geometry
 */
export function createGroundGeometry(): THREE.Group {
  const group = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color: 0xffaa00,
    metalness: 0.7,
    roughness: 0.3,
  });

  // Top line
  const line1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.05, 0.05),
    material
  );
  line1.position.y = 0.1;
  group.add(line1);

  // Middle line
  const line2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.05, 0.05),
    material
  );
  line2.position.y = -0.05;
  group.add(line2);

  // Bottom line
  const line3 = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.05, 0.05),
    material
  );
  line3.position.y = -0.2;
  group.add(line3);

  return group;
}

/**
 * Create a Modulator geometry (AM/FM)
 */
export function createModulatorGeometry(): THREE.Group {
  const group = new THREE.Group();

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x9333ea, // Purple
    metalness: 0.8,
    roughness: 0.2,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.4), bodyMaterial);
  group.add(body);

  // Symbol Mixer (X)
  const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const line1 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.01), lineMaterial);
  line1.rotation.z = Math.PI / 4;
  line1.position.z = 0.21;
  group.add(line1);

  const line2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.01), lineMaterial);
  line2.rotation.z = -Math.PI / 4;
  line2.position.z = 0.21;
  group.add(line2);

  return group;
}

/**
 * Create an FFT Analyzer geometry
 */
export function createFFTAnalyzerGeometry(): THREE.Group {
  const group = new THREE.Group();

  const caseMaterial = new THREE.MeshStandardMaterial({
    color: 0x27272a, // Zinc
    roughness: 0.5,
  });
  const screenMaterial = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0x0ea5e9, // Blue glow
    emissiveIntensity: 0.5,
  });

  const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 0.3), caseMaterial);
  group.add(box);

  const screen = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.6, 0.05), screenMaterial);
  screen.position.z = 0.16;
  group.add(screen);

  return group;
}

export const componentGeometryFactory = {
  resistor: createResistorGeometry,
  capacitor: createCapacitorGeometry,
  inductor: createInductorGeometry,
  diode: createDiodeGeometry,
  bjt: createBJTGeometry,
  mosfet: createMOSFETGeometry,
  opamp: createICGeometry,
  and_gate: createICGeometry,
  or_gate: createICGeometry,
  not_gate: createICGeometry,
  nand_gate: createICGeometry,
  nor_gate: createICGeometry,
  xor_gate: createICGeometry,
  flip_flop: createICGeometry,
  counter: createICGeometry,
  switch: createSwitchGeometry,
  ground: createGroundGeometry,
  am_modulator: createModulatorGeometry,
  fm_modulator: createModulatorGeometry,
  fft_analyzer: createFFTAnalyzerGeometry,
};
