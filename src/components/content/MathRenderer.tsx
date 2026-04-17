'use client';

import React from 'react';
import { BlockMath } from 'react-katex';

interface MathRendererProps {
  content: string;
  theory?: string;
}

// Parse and format extracted PDF content into readable sections
function parseContent(content: string) {
  const lines = content.split('\n').map(l => l.trim()).filter(Boolean);
  const sections: { type: 'heading' | 'formula' | 'bullet' | 'text'; value: string }[] = [];

  for (const line of lines) {
    if (!line || line === '—' || /^\d+$/.test(line)) continue;

    // Sub-heading detection (e.g. "1.1 Compact Form")
    if (/^\d+(\.\d+)*\s+[A-Z]/.test(line)) {
      sections.push({ type: 'heading', value: line });
    }
    // Bullet point
    else if (line.startsWith('•')) {
      sections.push({ type: 'bullet', value: line.replace(/^•\s*/, '') });
    }
    // Formula-like: contains math operators, short lines
    else if (line.length < 120 && /[=+\-*/∫∑∞→∈≤≥αβγδωπΩ∆τμ\^_{}\\]/.test(line)) {
      sections.push({ type: 'formula', value: line });
    }
    // Normal text
    else {
      sections.push({ type: 'text', value: line });
    }
  }

  return sections;
}

export const MathRenderer: React.FC<MathRendererProps> = ({ content, theory }) => {
  const sections = parseContent(content);

  return (
    <div className="space-y-12 pb-20">
      {/* Theory Section - Baked in / AI Generated */}
      {theory && (
        <section className="space-y-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-8 bg-gradient-to-b from-purple-500 to-blue-500 rounded-full shadow-lg shadow-purple-500/20" />
            <h3 className="text-xl font-bold text-white tracking-widest uppercase text-xs opacity-70">Theoretical Background</h3>
          </div>
          <div className="space-y-6">
            {theory.split('\n').filter(Boolean).map((para, i) => (
              <p key={i} className="text-gray-300 text-[1.1rem] leading-[1.8] font-light tracking-wide">
                {para.split('**').map((part, j) => 
                  j % 2 === 1 ? <strong key={j} className="text-purple-300 font-semibold">{part}</strong> : part
                )}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* PDF Extracted Content Section (Formulas / Bullets) */}
      {sections.length > 0 && (
        <section className="space-y-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-cyan-500 rounded-full shadow-lg shadow-blue-500/20" />
            <h3 className="text-xl font-bold text-white tracking-widest uppercase text-xs opacity-70">Essential Formulas & Definitions</h3>
          </div>
          
          <div className="glass-panel p-10 bg-white/[0.02] border border-white/10 rounded-[2.5rem] space-y-8 shadow-2xl backdrop-blur-3xl">
            {groupSections(sections).map((group, i) => {
              if (group.type === 'heading') {
                return (
                  <h4 key={i} className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-blue-300 mt-6 mb-2">
                    {group.items[0]}
                  </h4>
                );
              }

              if (group.type === 'bullet') {
                return (
                  <ul key={i} className="space-y-4 pl-4 border-l border-white/5">
                    {group.items.map((item, j) => (
                      <li key={j} className="flex items-start gap-4 text-gray-400 text-lg leading-relaxed">
                        <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0 shadow-[0_0_10px_rgba(96,165,250,0.5)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                );
              }

              if (group.type === 'formula') {
                return (
                  <div key={i} className="my-10 py-8 px-6 bg-black/60 border border-white/10 rounded-3xl shadow-inner relative overflow-hidden group katex-custom-renderer">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="text-center font-mono text-2xl text-green-300/90 tracking-widest relative z-10 transition-transform group-hover:scale-105">
                      <BlockMath math={group.items[0]} />
                    </div>
                  </div>
                );
              }

              return (
                <p key={i} className="text-gray-400 text-lg leading-relaxed font-light">
                  {group.items[0]}
                </p>
              );
            })}
          </div>
        </section>
      )}

      {sections.length === 0 && !theory && (
        <div className="text-center py-24 bg-white/[0.02] border border-dashed border-white/10 rounded-3xl">
          <p className="text-gray-500 italic text-lg">No additional theory available for this subsection.</p>
        </div>
      )}
    </div>
  );
};

function groupSections(sections: any[]) {
  const groups: { type: string; items: string[] }[] = [];
  for (const sec of sections) {
    const last = groups[groups.length - 1];
    if (sec.type === 'bullet' && last?.type === 'bullet') {
      last.items.push(sec.value);
    } else {
      groups.push({ type: sec.type, items: [sec.value] });
    }
  }
  return groups;
}


