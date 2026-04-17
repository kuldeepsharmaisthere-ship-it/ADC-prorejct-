'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PLLControlPanel } from './PLLControlPanel';
import { PLLGraphDisplay } from './PLLGraphDisplay';

// Simulation Constants
const SAMPLES = 200;
const DT = 0.016; // Approx 60fps delta

export default function PLLSimulator() {
  // Physical Parameters State
  const [params, setParams] = useState({
    inputFreq: 5.0,
    vcoFreeFreq: 4.5,
    loopGain: 1.5,
    noiseLevel: 0.05,
    simSpeed: 1.0,
  });

  const [isPaused, setIsPaused] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [data, setData] = useState<any[]>([]);

  // Simulation Mutable Refs (for 60fps loop performance)
  const historyRef = useRef<any[]>([]);
  const stateRef = useRef({
    phi_in: 0,
    phi_vco: 0,
    v_control: 0,
    time: 0,
    errorHistory: [] as number[],
    frameCount: 0,
  });

  const requestRef = useRef<number>(null);

  // Presets
  const applyPreset = (id: string) => {
    switch (id) {
      case 'fast':
        setParams({ ...params, inputFreq: 10, vcoFreeFreq: 9.8, loopGain: 4.0, noiseLevel: 0.02 });
        break;
      case 'unstable':
        setParams({ ...params, inputFreq: 5, vcoFreeFreq: 2, loopGain: 5.0, noiseLevel: 0.2 });
        break;
    }
  };

  const resetSim = () => {
    stateRef.current = {
      phi_in: 0,
      phi_vco: 0,
      v_control: 0,
      time: 0,
      errorHistory: [],
      frameCount: 0,
    };
    historyRef.current = [];
    setData([]);
  };

  const animate = useCallback(() => {
    if (isPaused) return;

    const s = stateRef.current;
    
    // 1. Calculate Input Signal
    const noise = (Math.random() - 0.5) * params.noiseLevel;
    const v_in = Math.sin(s.phi_in) + noise;

    // 2. Calculate VCO Signal (Quadrature for Phase Detection)
    const v_vco_cos = Math.cos(s.phi_vco);
    const v_vco_sin = Math.sin(s.phi_vco);

    // 3. Phase Detector (Multiplier)
    const v_pd = v_in * v_vco_cos;

    // 4. Loop Filter (Simple RC Approximation / Low Pass)
    const alpha = 0.95; // Smoothing factor for LPF
    s.v_control = s.v_control * alpha + v_pd * (1 - alpha);

    // 5. VCO Frequency Adjustment
    const omega_in = 2 * Math.PI * params.inputFreq;
    const omega_free = 2 * Math.PI * params.vcoFreeFreq;
    const omega_vco = omega_free + params.loopGain * s.v_control * 10; // Scaling K

    // 6. Update Phases
    s.phi_in += omega_in * DT;
    s.phi_vco += omega_vco * DT;
    s.time += DT;

    // 7. Lock Detection Logic logic...
    const error = v_pd;
    s.errorHistory.push(error);
    if (s.errorHistory.length > 50) s.errorHistory.shift();
    
    const lockThreshold = 0.1;
    const locked = Math.abs(s.v_control) < lockThreshold && Math.abs(params.inputFreq - (omega_vco / (2 * Math.PI))) < 0.5;
    
    if (locked !== isLocked) setIsLocked(locked);

    // 8. Update Plot Data (BUFFERED)
    const newItem = {
      time: s.time.toFixed(2),
      input: v_in,
      vco: v_vco_sin,
      error: v_pd,
      control: s.v_control,
      phi_in: s.phi_in,
      phi_vco: s.phi_vco
    };

    historyRef.current.push(newItem);
    if (historyRef.current.length > SAMPLES) historyRef.current.shift();

    // Throttled React state update for low-freq UI (VectorScope, Trend Charts)
    s.frameCount++;
    if (s.frameCount % 4 === 0) {
      setData([...historyRef.current]);
    }

    requestRef.current = requestAnimationFrame(animate);
  }, [params, isPaused, isLocked]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [animate]);

  return (
    <div className="flex h-[calc(100vh-120px)] overflow-hidden rounded-3xl bg-white shadow-2xl border border-black/5 m-4">
      <PLLControlPanel 
        params={params} 
        setParams={setParams}
        isLocked={isLocked}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused(!isPaused)}
        onReset={resetSim}
        onApplyPreset={applyPreset}
      />
      <PLLGraphDisplay data={data} historyRef={historyRef} isLocked={isLocked} />
    </div>
  );
}
