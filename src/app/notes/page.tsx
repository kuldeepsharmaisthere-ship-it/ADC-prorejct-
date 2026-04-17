'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, PlayCircle, ArrowLeft, ArrowRight, Maximize2, Minimize2, Sparkles, Brain, Loader2, ChevronRight } from "lucide-react";
import { clsx } from "clsx";
import * as motion from "framer-motion/client";
import { TopicSidebar } from "@/components/content/TopicSidebar";
import { MathRenderer } from "@/components/content/MathRenderer";
import { useTopic, Topic } from "@/context/TopicContext";
import courseContent from "@/data/courseContent.json";

// Map topic IDs to simulation presets
const TOPIC_TO_SIM: Record<string, string> = {
  '1': 'complex_exp',
  '3': 'fourier_series',
  '19': 'am_modulation',
  '39': 'fm_modulation',
  '66': 'sampling',
};

export default function NotesPage() {
  const { activeTopic, setActiveTopic, allTopics } = useTopic();
  const searchParams = useSearchParams();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [aiTheory, setAiTheory] = useState<string>('');
  const [aiLoading, setAiLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Handle ?topic= param from search bar navigation
  useEffect(() => {
    const topicId = searchParams.get('topic');
    if (topicId) {
      const found = allTopics.find(t => t.id === topicId);
      if (found) setActiveTopic(found);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    // Cancel previous request
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setAiTheory('');
    setAiLoading(true);

    const messages = [{
      role: 'user',
      content: `You are a university-level signals and communication systems professor.
      The student is reading a textbook section on "${activeTopic.title}".
      
      Here is the primary textbook content they just read:
      "${activeTopic.theory}"

      Provide an "Expert AI Insight" that adds value BEYOND the text above. 
      Focus on deeper intuition, a real-world engineering challenge, or a related 'pro-tip' that helps them master this specific topic.
      Keep it to 2-3 concise paragraphs. 
      Do NOT repeat the textbook content. 
      Do NOT use markdown or code blocks. Plain text only.`
    }];

    fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        messages,
        context: `${activeTopic.title}. Textbook Notes: ${activeTopic.theory?.substring(0, 1000)}`,
        protocol: 'text'
      }),
      signal: controller.signal
    })
    .then(async res => {
      if (!res.body) return;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setAiTheory(prev => prev + chunk);
      }
    })
    .catch(() => {/* aborted or error */})
    .finally(() => setAiLoading(false));

    return () => controller.abort();
  }, [activeTopic]);

  const currentIndex = useMemo(
    () => allTopics.findIndex(t => t.id === activeTopic.id),
    [activeTopic, allTopics]
  );

  const simulationId = TOPIC_TO_SIM[activeTopic.id];

  const handleNext = () => {
    if (currentIndex < allTopics.length - 1) {
      setActiveTopic(allTopics[currentIndex + 1]);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setActiveTopic(allTopics[currentIndex - 1]);
    }
  };

  const handleSelect = (topic: any) => {
    setActiveTopic(topic);
  };

  return (
    <div className="h-full flex -m-6 overflow-hidden">
      {/* Sidebar */}
      {!focusMode && (
        <TopicSidebar
          topics={courseContent.topics}
          activeId={activeTopic.id}
          onSelect={handleSelect}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(p => !p)}
        />
      )}

      {/* Main Reading Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top Reading Bar */}
        <div className="flex items-center justify-between px-8 py-4 border-b border-white/10 bg-black/40 backdrop-blur-md flex-shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
              <BookOpen className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-mono font-bold text-purple-400/80 uppercase tracking-widest">
                  Theory
                </span>
                <ChevronRight className="w-3 h-3 text-gray-700" />
                <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">
                  Chapter {activeTopic.id.split('.')[0]}
                </span>
                <span className="text-[10px] text-gray-600">•</span>
                <span className="text-[10px] text-gray-600">{currentIndex + 1} of {allTopics.length}</span>
              </div>
              <h1 className="text-lg font-bold text-white leading-tight">{activeTopic.title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {simulationId && (
              <Link href="/simulation">
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/30 rounded-lg text-[11px] font-bold text-green-400 hover:bg-green-500/20 transition-all"
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  Simulate
                </motion.button>
              </Link>
            )}

            <button
              onClick={() => setFocusMode(p => !p)}
              title={focusMode ? "Exit Focus Mode" : "Enter Focus Mode"}
              className={clsx(
                "w-8 h-8 rounded-lg flex items-center justify-center transition-all border",
                focusMode ? "bg-purple-500/20 border-purple-500/40 text-purple-400" : "text-gray-500 hover:text-white hover:bg-white/10 border-white/10"
              )}
            >
              {focusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <div className="h-5 w-px bg-white/10" />

            <button
              disabled={currentIndex === 0}
              onClick={handlePrev}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all border border-white/10 disabled:opacity-25 disabled:pointer-events-none"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              disabled={currentIndex === courseContent.topics.length - 1}
              onClick={handleNext}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white bg-purple-600 hover:bg-purple-500 transition-all disabled:opacity-25 disabled:pointer-events-none"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Reading Content */}
        <div className="flex-1 overflow-y-auto bg-gradient-to-b from-black/40 to-black/60">
          <div className="max-w-3xl mx-auto px-8 py-12">
            {/* Page title block */}
            <motion.div
              key={activeTopic.id + '-header'}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mb-10"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-0.5 rounded bg-purple-500/20 border border-purple-500/30 text-[10px] font-mono font-bold text-purple-400 uppercase tracking-widest">
                  §{activeTopic.id}
                </span>
                <Sparkles className="w-3 h-3 text-yellow-400/40" />
              </div>
              <h2 className="text-4xl font-extrabold text-white leading-tight tracking-tight">
                {activeTopic.title}
              </h2>
              <div className="mt-4 h-px bg-gradient-to-r from-purple-500/40 to-transparent" />
            </motion.div>

            {/* Content Section (Baked-in Theory + PDF Data) */}
            <motion.div
              key={activeTopic.id + '-body'}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
            >
              <MathRenderer 
                content={activeTopic.content} 
                theory={(activeTopic as any).theory} 
              />
            </motion.div>

            {/* Expert AI Insight Panel */}
            <motion.div
              key={activeTopic.id + '-ai-insight'}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mt-16 p-8 rounded-3xl bg-gradient-to-br from-blue-500/5 to-purple-500/5 border border-white/5 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full -mr-32 -mt-32 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="flex items-center gap-4 mb-6 relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-xl shadow-purple-500/20">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-wide">Expert AI Insight</h3>
                  <p className="text-xs text-gray-500 font-medium">Personalized supplement by Gemini 2.5</p>
                </div>
                {aiLoading && (
                  <Loader2 className="w-4 h-4 text-purple-400 animate-spin ml-auto" />
                )}
              </div>

              {aiLoading && !aiTheory && (
                <div className="space-y-3">
                  {[1,2,3].map(i => (
                    <div key={i} className="h-4 bg-white/5 rounded-full animate-pulse" style={{ width: `${85 - i * 10}%` }} />
                  ))}
                </div>
              )}

              {aiTheory && (
                <div className="space-y-4">
                  {aiTheory.split('\n').filter(Boolean).map((para, i) => (
                    <p key={i} className="text-gray-300 text-sm leading-8">{para}</p>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Bottom Navigation */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="flex justify-between items-center mt-16 pt-8 border-t border-white/10"
            >
              <button
                disabled={currentIndex === 0}
                onClick={handlePrev}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-xs font-semibold text-gray-400 hover:text-white hover:bg-white/5 transition-all disabled:opacity-25 disabled:pointer-events-none"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {currentIndex > 0 ? courseContent.topics[currentIndex - 1].title : 'Previous'}
              </button>

              <span className="text-xs text-gray-600 font-mono">
                {currentIndex + 1} / {courseContent.topics.length}
              </span>

              <button
                disabled={currentIndex === courseContent.topics.length - 1}
                onClick={handleNext}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white transition-all disabled:opacity-25 disabled:pointer-events-none"
              >
                {currentIndex < courseContent.topics.length - 1 ? courseContent.topics[currentIndex + 1].title : 'Next'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
