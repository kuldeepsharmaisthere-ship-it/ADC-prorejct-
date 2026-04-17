/**
 * Simulation Web Worker
 * Offloads heavy circuit calculations to a separate thread
 */

import { CircuitSimulator } from "./simulator";
import { Circuit } from "./types";

let simulator: CircuitSimulator | null = null;
let intervalId: any = null;

self.onmessage = (e: MessageEvent) => {
  const { type, payload } = e.data;

  switch (type) {
    case "INIT":
      simulator = new CircuitSimulator(payload as Circuit);
      simulator.initialize();
      self.postMessage({ type: "STATE_UPDATE", payload: simulator.getState() });
      break;

    case "START":
      if (simulator) {
        simulator.start();
        startLoop();
      }
      break;

    case "STOP":
      if (simulator) {
        simulator.stop();
        stopLoop();
      }
      break;

    case "RESET":
      if (simulator) {
        simulator.reset();
        self.postMessage({ type: "STATE_UPDATE", payload: simulator.getState() });
      }
      break;

    case "UPDATE_PARAM":
      if (simulator) {
        const { id, param, value } = payload;
        simulator.updateComponentParameter(id, param, value);
        self.postMessage({ type: "STATE_UPDATE", payload: simulator.getState() });
      }
      break;

    case "SET_TIME_SCALE":
      if (simulator) {
        simulator.setTimeScale(payload);
      }
      break;
  }
};

function startLoop() {
  if (intervalId) return;
  
  // High-frequency simulation loop
  // We use setInterval for simplicity in worker, or a recursive timeout
  intervalId = setInterval(() => {
    if (simulator && simulator.getState().isRunning) {
      // Step simulation by a fixed amount (e.g. 1ms)
      // We pass 1ms as delta time to keep it consistent
      simulator.step(1); 
      
      // Periodically post state back to main thread
      // Buffering state updates can improve performance if needed
      self.postMessage({ 
        type: "STATE_UPDATE", 
        payload: {
          ...simulator.getState(),
          // Ensure we send serializable part of circuit state if needed
        }
      });
    }
  }, 10); // 100Hz updates for UI fluidity
}

function stopLoop() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}
