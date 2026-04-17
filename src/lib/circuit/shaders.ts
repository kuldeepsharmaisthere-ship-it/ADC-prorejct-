/**
 * GLSL Shaders for current flow visualization
 */

export const currentFlowParticleVertexShader = `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uSpeed;
  
  attribute float aLength;
  attribute float aDelay;
  
  varying vec3 vColor;
  varying float vOpacity;
  
  void main() {
    // Create wave-like motion
    float time = uTime * uSpeed + aDelay;
    float position = mod(time, aLength) / aLength;
    
    // Calculate particle size based on intensity
    float size = uIntensity * 2.0 + 1.0;
    
    // Oscillate opacity
    float opacity = sin(position * 3.14159) * uIntensity;
    
    // Color gradient - blue to cyan to yellow
    if (position < 0.33) {
      vColor = vec3(0.0, mix(0.0, 1.0, position * 3.0), 1.0);
    } else if (position < 0.66) {
      vColor = vec3(0.0, 1.0, mix(1.0, 0.0, (position - 0.33) * 3.0));
    } else {
      vColor = vec3(mix(0.0, 1.0, (position - 0.66) * 3.0), 1.0, 0.0);
    }
    
    vOpacity = opacity;
    gl_PointSize = size;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 0.0, 0.0, 1.0);
  }
`;

export const currentFlowParticleFragmentShader = `
  varying vec3 vColor;
  varying float vOpacity;
  
  void main() {
    // Create circular particle with soft edges
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    
    if (dist > 0.5) {
      discard;
    }
    
    // Smooth edge falloff
    float opacity = (1.0 - dist * 2.0) * vOpacity;
    
    // Add glow effect
    vec3 color = vColor * (1.0 + dist * 0.5);
    
    gl_FragColor = vec4(color, opacity);
  }
`;

export const wireGlowVertexShader = `
  uniform float uTime;
  uniform float uCurrent;
  
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vCurrent;
  
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = vec3(modelViewMatrix * vec4(position, 1.0));
    vCurrent = uCurrent;
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const wireGlowFragmentShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vCurrent;
  
  void main() {
    // Calculate fresnel effect for glow
    vec3 viewDir = normalize(-vPosition);
    float fresnel = pow(1.0 - dot(vNormal, viewDir), 3.0);
    
    // Create glow based on current
    float glow = fresnel * vCurrent + 0.2;
    
    // Color gradient based on current intensity
    vec3 color = vec3(0.0, 0.5 + 0.5 * sin(vCurrent * 3.14159), 1.0);
    color = mix(color, vec3(0.0, 1.0, 1.0), vCurrent);
    
    gl_FragColor = vec4(color * glow, 0.8);
  }
`;

export const fieldVisualizationVertexShader = `
  varying vec3 vPosition;
  varying vec3 vNormal;
  
  void main() {
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const fieldVisualizationFragmentShader = `
  uniform float uTime;
  uniform vec3 uFieldCenter;
  uniform float uFieldStrength;
  
  varying vec3 vPosition;
  varying vec3 vNormal;
  
  void main() {
    // Calculate distance from field center
    float dist = distance(vPosition, uFieldCenter);
    
    // Create field pattern
    float fieldStrength = uFieldStrength / (dist + 1.0);
    float fieldPattern = sin(dist * 5.0 - uTime * 2.0) * 0.5 + 0.5;
    
    // Combine field effects
    float effect = fieldStrength * fieldPattern;
    
    // Color based on direction
    vec3 direction = normalize(vPosition - uFieldCenter);
    vec3 color = direction * 0.5 + 0.5;
    
    // Add transparency
    float alpha = effect * 0.5;
    
    gl_FragColor = vec4(color, alpha);
  }
`;

export const capacitorPlateVertexShader = `
  uniform float uCharge;
  uniform float uTime;
  
  varying float vCharge;
  varying float vGlow;
  
  void main() {
    // Oscillate based on charge
    float offset = sin(uTime * 2.0) * uCharge * 0.1;
    vec3 newPosition = position + normal * offset;
    
    vCharge = uCharge;
    vGlow = abs(sin(uTime + uCharge));
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }
`;

export const capacitorPlateFragmentShader = `
  varying float vCharge;
  varying float vGlow;
  
  void main() {
    // Create charging animation
    vec3 color = mix(
      vec3(0.0, 0.2, 1.0),  // Blue (discharged)
      vec3(1.0, 0.5, 0.0),  // Orange (charged)
      vCharge
    );
    
    // Add glow
    color += vec3(0.5, 0.5, 1.0) * vGlow * vCharge;
    
    gl_FragColor = vec4(color, 0.8 + 0.2 * vGlow);
  }
`;

export const magneticFieldVertexShader = `
  uniform float uTime;
  uniform float uCurrent;
  uniform sampler2D uNoiseTexture;
  
  varying vec3 vPosition;
  varying float vFieldStrength;
  
  void main() {
    // Create spiral motion for magnetic field
    float angle = atan(position.y, position.x);
    float radius = length(position.xy);
    
    // Animate spiral
    float spiralAngle = angle + uTime * uCurrent * 2.0 + radius * 5.0;
    
    vec3 newPosition = position;
    newPosition.z += sin(spiralAngle) * uCurrent * 0.1;
    
    vPosition = position;
    vFieldStrength = uCurrent;
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }
`;

export const magneticFieldFragmentShader = `
  varying vec3 vPosition;
  varying float vFieldStrength;
  
  void main() {
    // Create concentric circle field visualization
    float distance = length(vPosition.xy);
    float rings = fract(distance * 4.0);
    float ringStrength = smoothstep(0.0, 0.2, rings) * smoothstep(0.3, 0.1, rings);
    
    vec3 color = vec3(1.0, 0.5, 0.0) * ringStrength * vFieldStrength;
    
    gl_FragColor = vec4(color, ringStrength * vFieldStrength * 0.6);
  }
`;

export const diodeLEDVertexShader = `
  uniform float uIsForwardBiased;
  uniform float uTime;
  
  varying float vLightIntensity;
  
  void main() {
    // Pulse light intensity
    vLightIntensity = 0.5 + 0.5 * sin(uTime * 5.0);
    vLightIntensity = mix(0.0, vLightIntensity, uIsForwardBiased);
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const diodeLEDFragmentShader = `
  varying float vLightIntensity;
  
  void main() {
    // Red LED color
    vec3 color = vec3(1.0, 0.2, 0.1);
    float alpha = vLightIntensity;
    
    // Add emission
    color += color * vLightIntensity * 0.5;
    
    gl_FragColor = vec4(color, alpha);
  }
`;
