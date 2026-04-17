'use client';

import React, { useRef, useEffect } from 'react';

interface SignalCanvasProps {
  dataRef: React.RefObject<any[]>;
  keys: { key: string; color: string; width?: number }[];
  domain: [number, number];
  persistence?: number; // 0 to 1, higher means more trail
}

export function SignalCanvas({ 
  dataRef, 
  keys, 
  domain = [-1.5, 1.5], 
  persistence = 0.8 
}: SignalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const data = dataRef.current || [];
      const { width, height } = canvas;
      
      // 1. Oscilloscope Persistence Effect
      ctx.fillStyle = `rgba(0, 0, 0, ${1 - persistence})`;
      ctx.fillRect(0, 0, width, height);

      // 2. Draw Grid (Subtle)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < 4; i++) {
        const y = (height / 4) * i;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      if (data.length < 2) {
        requestRef.current = requestAnimationFrame(render);
        return;
      }

      // 3. Draw Signal Traces
      keys.forEach(signal => {
        ctx.beginPath();
        ctx.strokeStyle = signal.color;
        ctx.lineWidth = signal.width || 2;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        // Map data to canvas coordinates
        data.forEach((point, i) => {
          const x = (i / (data.length - 1)) * width;
          const y = height - ((point[signal.key] - domain[0]) / (domain[1] - domain[0])) * height;
          
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        });
        
        ctx.shadowBlur = 10;
        ctx.shadowColor = signal.color;
        ctx.stroke();
        ctx.shadowBlur = 0;
      });

      requestRef.current = requestAnimationFrame(render);
    };

    requestRef.current = requestAnimationFrame(render);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [dataRef, keys, domain, persistence]);

  return (
    <div className="relative w-full h-full bg-black rounded-xl overflow-hidden border border-white/10 shadow-inner">
      <canvas 
        ref={canvasRef}
        width={800} // Internal resolution
        height={400}
        className="w-full h-full object-cover"
      />
      {/* Hardware Overlays */}
      <div className="absolute top-2 right-4 flex gap-4 pointer-events-none">
        {keys.map(k => (
          <div key={k.key} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: k.color }} />
            <span className="text-[9px] font-bold text-white/40 uppercase tracking-tighter">{k.key}</span>
          </div>
        ))}
      </div>
      <div className="absolute bottom-2 left-4 pointer-events-none">
        <span className="text-[9px] font-mono text-green-500/50 uppercase tracking-widest leading-none">
          ACQ: 60FPS / PHOSPHOR_ON
        </span>
      </div>
    </div>
  );
}
