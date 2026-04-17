"use client";

import React from "react";
import { CircuitLabPage } from "@/components/3d/CircuitLab";

/**
 * Circuit Visualization Page
 * Advanced 3D interactive circuit simulation with real-time physics
 */
export default function CircuitSimulationPage() {
  return (
    <div className="w-full h-screen">
      <CircuitLabPage />
    </div>
  );
}
