'use client';

import React from 'react';

// Common utility for generating data points
export const generatePoints = (fn: (x: number) => number, range: [number, number], steps: number) => {
  const points = [];
  const stepSize = (range[1] - range[0]) / steps;
  for (let i = 0; i <= steps; i++) {
    const x = range[0] + i * stepSize;
    points.push({ x: Number(x.toFixed(3)), y: Number(fn(x).toFixed(3)) });
  }
  return points;
};

export type SimulationPreset = {
  id: string;
  name: string;
  description: string;
  controls: {
    id: string;
    label: string;
    min: number;
    max: number;
    step: number;
    default: number;
  }[];
  getData: (params: Record<string, number>) => any[];
  yAxisLabel: string;
  xAxisLabel: string;
  isSpecial?: boolean;
};

export const PRESETS: SimulationPreset[] = [
  {
    id: 'complex_exp',
    name: 'Signal Basics: Complex Exponential',
    description: 'Visualize g(t) = exp(j * omega * t). We plot the Real part (cos).',
    controls: [
      { id: 'omega', label: 'Frequency (ω)', min: 1, max: 20, step: 0.5, default: 5 }
    ],
    yAxisLabel: 'Real Part',
    xAxisLabel: 'Time (t)',
    getData: ({ omega }) => generatePoints(t => Math.cos(omega * t), [0, 5], 200)
  },
  {
    id: 'correlation',
    name: 'Auto-Correlation',
    description: 'Similarity of a sine wave with its shifted version Rxx(tau).',
    controls: [
      { id: 'freq', label: 'Signal Freq', min: 1, max: 10, step: 1, default: 2 }
    ],
    yAxisLabel: 'Correlation',
    xAxisLabel: 'Shift (τ)',
    getData: ({ freq }) => generatePoints(tau => Math.cos(2 * Math.PI * freq * tau), [-2, 2], 200)
  },
  {
    id: 'fourier_series',
    name: 'Fourier Series Synthesis',
    description: 'Building a square wave from fundamental and harmonics.',
    controls: [
      { id: 'n', label: 'Number of Harmonics', min: 1, max: 50, step: 1, default: 1 }
    ],
    yAxisLabel: 'Amplitude',
    xAxisLabel: 'Time (t)',
    getData: ({ n }) => generatePoints(t => {
      let sum = 0;
      for (let i = 1; i <= n; i += 2) {
        sum += (4 / (Math.PI * i)) * Math.sin(i * 2 * Math.PI * t);
      }
      return sum;
    }, [0, 2], 200)
  },
  {
    id: 'am_modulation',
    name: 'Amplitude Modulation (AM)',
    description: 'Carrier amplitude varies with message signal: [1 + m(t)] * cos(wc*t).',
    controls: [
      { id: 'mu', label: 'Modulation Index (μ)', min: 0.1, max: 1.5, step: 0.1, default: 0.8 },
      { id: 'fm', label: 'Message Freq (fm)', min: 1, max: 5, step: 0.5, default: 2 },
      { id: 'fc', label: 'Carrier Freq (fc)', min: 10, max: 50, step: 5, default: 30 }
    ],
    yAxisLabel: 's(t)',
    xAxisLabel: 'Time (t)',
    getData: ({ mu, fm, fc }) => generatePoints(t => {
      const mt = Math.cos(2 * Math.PI * fm * t);
      return (1 + mu * mt) * Math.cos(2 * Math.PI * fc * t);
    }, [0, 1], 500)
  },
  {
    id: 'fm_modulation',
    name: 'Frequency Modulation (FM)',
    description: 'Instantaneous frequency varies with message signal.',
    controls: [
      { id: 'beta', label: 'Modulation Index (β)', min: 1, max: 15, step: 1, default: 5 },
      { id: 'fm', label: 'Message Freq (fm)', min: 1, max: 5, step: 0.5, default: 2 },
      { id: 'fc', label: 'Carrier Freq (fc)', min: 10, max: 50, step: 5, default: 30 }
    ],
    yAxisLabel: 's(t)',
    xAxisLabel: 'Time (t)',
    getData: ({ beta, fm, fc }) => generatePoints(t => {
      // s(t) = Ac cos(2pi*fc*t + beta * sin(2pi*fm*t))
      return Math.cos(2 * Math.PI * fc * t + beta * Math.sin(2 * Math.PI * fm * t));
    }, [0, 1], 1000)
  },
  {
    id: 'sampling',
    name: 'Sampling & Aliasing',
    description: 'Compare original signal vs sampled version. Aliasing occurs if fs < 2fm.',
    controls: [
      { id: 'fm', label: 'Signal Freq (Hz)', min: 1, max: 10, step: 1, default: 2 },
      { id: 'fs', label: 'Sampling Rate (Hz)', min: 2, max: 30, step: 1, default: 10 }
    ],
    yAxisLabel: 'Amplitude',
    xAxisLabel: 'Time (t)',
    getData: ({ fm, fs }) => {
      const points = [];
      const steps = 400;
      const range = [0, 2];
      const stepSize = (range[1] - range[0]) / steps;
      
      const samplePeriod = 1 / fs;
      
      for (let i = 0; i <= steps; i++) {
        const t = range[0] + i * stepSize;
        const originalY = Math.sin(2 * Math.PI * fm * t);
        
        // Find nearest sample
        const sampleIdx = Math.round(t / samplePeriod);
        const sampleT = sampleIdx * samplePeriod;
        const sampleY = Math.sin(2 * Math.PI * fm * sampleT);
        
        // We only show sampled points or zero-order hold/interpolation
        // For aliasing demo, we often show original and the 'reconstructed' low freq alias
        // But here we'll just show original and samples.
        points.push({ x: t, original: originalY, sampled: sampleY });
      }
      return points;
    }
  },
  {
    id: 'rc_lowpass',
    name: 'RC Low Pass Filter',
    description: 'Analog circuits: Observe the step response V_c(t) = V_in * (1 - exp(-t/RC)). The capacitor charges up steadily to the input voltage.',
    controls: [
      { id: 'r', label: 'Resistance (kΩ)', min: 1, max: 100, step: 1, default: 10 },
      { id: 'c', label: 'Capacitance (μF)', min: 1, max: 100, step: 1, default: 10 },
      { id: 'vin', label: 'Input Voltage (V)', min: 1, max: 12, step: 1, default: 5 }
    ],
    yAxisLabel: 'Voltage (V)',
    xAxisLabel: 'Time (ms)',
    getData: ({ r, c, vin }) => {
      const tau = r * c; 
      return generatePoints(t => vin * (1 - Math.exp(-t / tau)), [0, Math.max(500, tau * 5)], 200);
    }
  },
  {
    id: 'quantization',
    name: 'Signal Quantization',
    description: 'Digital circuits: Discretizing an analog signal into L vertical levels. The smooth wave becomes a blocky staircase.',
    controls: [
      { id: 'bits', label: 'Resolution (bits)', min: 1, max: 8, step: 1, default: 3 },
      { id: 'fm', label: 'Signal Freq (Hz)', min: 1, max: 5, step: 0.5, default: 1 }
    ],
    yAxisLabel: 'Amplitude',
    xAxisLabel: 'Time (t)',
    getData: ({ bits, fm }) => {
      const points = [];
      const steps = 400;
      const range = [0, 2];
      const stepSize = (range[1] - range[0]) / steps;
      
      const levels = Math.pow(2, bits);
      const delta = 2 / levels;
      
      for (let i = 0; i <= steps; i++) {
        const t = range[0] + i * stepSize;
        const originalY = Math.sin(2 * Math.PI * fm * t);
        
        let qIdx = Math.floor((originalY + 1) / delta);
        if (qIdx >= levels) qIdx = levels - 1; 
        const quantizedY = -1 + qIdx * delta + delta/2;
        
        points.push({ x: t, original: originalY, sampled: quantizedY });
      }
      return points;
    }
  },
  {
    id: 'pll',
    name: 'Phase-Locked Loop (PLL)',
    description: 'A high-fidelity synchronization system. The VCO frequency adjusts in real-time to track the phase of the input signal.',
    controls: [],
    yAxisLabel: '-',
    xAxisLabel: '-',
    getData: () => [],
    isSpecial: true
  }
];
