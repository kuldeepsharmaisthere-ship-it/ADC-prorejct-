"use client";

import React, { useMemo } from "react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface DataPoint {
  time: number;
  [key: string]: number;
}

interface VisualizationGraphProps {
  title: string;
  timeData: number[];
  componentData: Record<string, any>;
  property: "voltage" | "current" | "power";
  maxPoints?: number;
}

export function VisualizationGraph({
  title,
  timeData,
  componentData,
  property,
  maxPoints = 500,
}: VisualizationGraphProps) {
  const chartData = useMemo(() => {
    if (timeData.length === 0) return [];

    const step = Math.ceil(timeData.length / maxPoints);
    const data: DataPoint[] = [];

    for (let i = 0; i < timeData.length; i += step) {
      const point: DataPoint = {
        time: timeData[i],
      };

      Object.keys(componentData).forEach((componentId) => {
        const history = componentData[componentId];
        if (history && history[i]) {
          point[componentId] = history[i][property] || 0;
        }
      });

      data.push(point);
    }

    return data;
  }, [timeData, componentData, property, maxPoints]);

  const colors = [
    "#3B82F6", // Blue
    "#EF4444", // Red
    "#10B981", // Green
    "#F59E0B", // Amber
    "#8B5CF6", // Purple
    "#EC4899", // Pink
    "#06B6D4", // Cyan
  ];

  const getUnitLabel = (prop: string) => {
    switch (prop) {
      case "voltage":
        return "Voltage (V)";
      case "current":
        return "Current (A)";
      case "power":
        return "Power (W)";
      default:
        return prop;
    }
  };

  return (
    <div className="bg-slate-900/50 border border-purple-500/20 rounded-lg p-4">
      <h3 className="text-lg font-semibold text-purple-200 mb-4">{title}</h3>

      <ResponsiveContainer width="100%" height={300}>
        {property === "power" ? (
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#4B5563" />
            <XAxis
              dataKey="time"
              stroke="#9CA3AF"
              style={{ fontSize: "12px" }}
              tickFormatter={(value) => (value * 1000).toFixed(1) + "ms"}
            />
            <YAxis
              stroke="#9CA3AF"
              style={{ fontSize: "12px" }}
              label={{ value: getUnitLabel(property), angle: -90, position: "insideLeft" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1F2937",
                border: "1px solid #4B5563",
                borderRadius: "8px",
                color: "#E5E7EB",
              }}
              formatter={(value: any) =>
                typeof value === "number" ? value.toFixed(6) : value
              }
              labelFormatter={(label) =>
                typeof label === "number" ? label.toFixed(6) : label
              }
            />
            <Area
              type="monotone"
              dataKey={Object.keys(componentData)[0] || "value"}
              stroke="#3B82F6"
              fill="url(#colorPower)"
              fillOpacity={0.6}
            />
          </AreaChart>
        ) : (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#4B5563" />
            <XAxis
              dataKey="time"
              stroke="#9CA3AF"
              style={{ fontSize: "12px" }}
              tickFormatter={(value) => (value * 1000).toFixed(1) + "ms"}
            />
            <YAxis
              stroke="#9CA3AF"
              style={{ fontSize: "12px" }}
              label={{ value: getUnitLabel(property), angle: -90, position: "insideLeft" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1F2937",
                border: "1px solid #4B5563",
                borderRadius: "8px",
                color: "#E5E7EB",
              }}
              formatter={(value: any) =>
                typeof value === "number" ? value.toFixed(6) : value
              }
              labelFormatter={(label) =>
                typeof label === "number" ? label.toFixed(6) : label
              }
            />
            <Legend
              wrapperStyle={{ color: "#E5E7EB", fontSize: "12px" }}
            />
            {Object.keys(componentData).map((componentId, index) => (
              <Line
                key={componentId}
                type="monotone"
                dataKey={componentId}
                stroke={colors[index % colors.length]}
                dot={false}
                isAnimationActive={false}
                strokeWidth={2}
              />
            ))}
          </LineChart>
        )}
      </ResponsiveContainer>

      <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
        {Object.keys(componentData).map((componentId, index) => (
          <div key={componentId} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: colors[index % colors.length] }}
            />
            <span className="text-gray-400">{componentId}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SpectrumGraph({
  title,
  spectrumData,
}: {
  title: string;
  spectrumData: number[];
}) {
  const chartData = useMemo(() => {
    return spectrumData.map((mag, i) => ({
      freq: i, // Index as frequency bin
      magnitude: mag,
    }));
  }, [spectrumData]);

  return (
    <div className="bg-slate-900/50 border border-purple-500/20 rounded-lg p-4">
      <h3 className="text-lg font-semibold text-purple-200 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorSpec" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#4B5563" />
          <XAxis
            dataKey="freq"
            stroke="#9CA3AF"
            style={{ fontSize: "12px" }}
            label={{ value: "Frequency Bin", position: "insideBottom", offset: -5 }}
          />
          <YAxis
            stroke="#9CA3AF"
            style={{ fontSize: "12px" }}
            label={{ value: "Magnitude", angle: -90, position: "insideLeft" }}
          />
          <Tooltip
            contentStyle={{ backgroundColor: "#1F2937", border: "1px solid #4B5563" }}
          />
          <Area
            type="monotone"
            dataKey="magnitude"
            stroke="#10B981"
            fill="url(#colorSpec)"
            fillOpacity={0.6}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

interface MultiGraphDisplayProps {
  timeData: number[];
  componentData: Record<string, any>;
  circuit?: { components: any[] };
}

export function MultiGraphDisplay({
  timeData,
  componentData,
  circuit,
}: MultiGraphDisplayProps) {
  // Find components with spectrum data
  const fftComponents = circuit?.components.filter(c => c.state?.spectrum) || [];

  return (
    <div className="space-y-6">
      {fftComponents.map(c => (
        <SpectrumGraph 
          key={`fft-${c.id}`}
          title={`Spectrum Analysis: ${c.id}`}
          spectrumData={c.state.spectrum}
        />
      ))}

      <VisualizationGraph
        title="Voltage Across Components"
        timeData={timeData}
        componentData={componentData}
        property="voltage"
      />

      <VisualizationGraph
        title="Current Through Components"
        timeData={timeData}
        componentData={componentData}
        property="current"
      />

      <VisualizationGraph
        title="Power Dissipation"
        timeData={timeData}
        componentData={componentData}
        property="power"
      />
    </div>
  );
}
