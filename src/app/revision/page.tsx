'use client';

import { Layers, ArrowRight, ArrowLeft, RefreshCw, Loader2, PanelsTopLeft, Maximize2, Minimize2, PanelLeftClose, ChevronRight } from "lucide-react";
import { useState, useMemo, useEffect, useRef } from "react";
import { clsx } from "clsx";
import * as motion from "framer-motion/client";
import { TopicSidebar } from "@/components/content/TopicSidebar";
import { useTopic, Topic } from "@/context/TopicContext";
import courseContent from "@/data/courseContent.json";

interface Flashcard {
  id: number;
  front: string;
  back: string;
}

export default function RevisionPage() {
  const { activeTopic, setActiveTopic, allTopics } = useTopic();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [focusMode, setFocusMode] = useState(false);

  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const globalIndex = useMemo(
    () => allTopics.findIndex(t => t.id === activeTopic.id),
    [activeTopic, allTopics]
  );

  const fetchFlashcards = async (force: boolean = false) => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setIsFlipped(false);
    setCurrentIndex(0);
    setFlashcards([]);

    try {
      const res = await fetch('/api/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          topicTitle: activeTopic.title, 
          topicTheory: activeTopic.theory 
        }),
        signal: controller.signal
      });

      if (!res.ok) throw new Error("Failed to fetch flashcards");
      const data = await res.json();
      setFlashcards(data.flashcards || []);
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        console.error("Flashcard Fetch Error: ", e);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlashcards();
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, [activeTopic]);

  const handleNext = () => {
    if (flashcards.length === 0) return;
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex((prev) => (prev + 1) % flashcards.length), 150);
  };

  const handlePrev = () => {
    if (flashcards.length === 0) return;
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length), 150);
  };

  return (
    <div className="h-full flex -m-6 overflow-hidden">
      {/* Sidebar */}
      {!focusMode && (
        <TopicSidebar
          topics={courseContent.topics}
          activeId={activeTopic.id}
          onSelect={(topic: Topic) => setActiveTopic(topic)}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(p => !p)}
        />
      )}

      {/* Main Revision Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gradient-to-b from-black/20 to-black/40">
        
        {/* Top Bar */}
        <div className="flex items-center justify-between px-8 py-4 border-b border-white/10 bg-black/40 backdrop-blur-md flex-shrink-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-pink-500/20 flex items-center justify-center border border-pink-500/30">
              <Layers className="w-4 h-4 text-pink-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-mono font-bold text-pink-400/80 uppercase tracking-widest">
                  Revision
                </span>
                <ChevronRight className="w-3 h-3 text-gray-700" />
                <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                  Chapter {activeTopic.id.split('.')[0]}
                </span>
              </div>
              <h1 className="text-lg font-bold text-white leading-tight">{activeTopic.title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchFlashcards(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-bold text-gray-400 hover:text-white hover:bg-white/10 transition-all border border-white/10"
              title="Regenerate Flashcards"
            >
              <RefreshCw className={clsx("w-3.5 h-3.5", loading && "animate-spin")} />
              New Deck
            </button>
            <div className="h-5 w-px bg-white/10" />
            <button
              onClick={() => setFocusMode(p => !p)}
              className={clsx(
                "w-8 h-8 rounded-lg flex items-center justify-center transition-all border",
                focusMode ? "bg-pink-500/20 border-pink-500/40 text-pink-400" : "text-gray-500 hover:text-white hover:bg-white/10 border-white/10"
              )}
            >
              {focusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col items-center justify-center relative p-8">
          
          {loading && (
            <div className="flex flex-col items-center justify-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-pink-500/10 flex items-center justify-center relative">
                <Loader2 className="w-8 h-8 text-pink-500 animate-spin absolute" />
                <Layers className="w-4 h-4 text-pink-400/50" />
              </div>
              <div className="text-center">
                <p className="text-pink-400 font-medium tracking-wide">Compiling critical flashcards...</p>
                <p className="text-xs text-gray-500 mt-1">Analyzing {activeTopic.title} syllabus data</p>
              </div>
            </div>
          )}

          {!loading && flashcards.length > 0 && (
            <>
              {/* Flashcard Container */}
              <motion.div 
                key={`${activeTopic.id}-${currentIndex}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative w-full max-w-lg aspect-[4/3] perspective-1000"
              >
                <div 
                  onClick={() => setIsFlipped(!isFlipped)}
                  className={clsx(
                    "w-full h-full relative preserve-3d transition-transform duration-500 cursor-pointer shadow-2xl rounded-2xl",
                    isFlipped ? "rotate-y-180" : ""
                  )}
                >
                  {/* Front */}
                  <div className="absolute inset-0 backface-hidden glass-panel border border-white/10 bg-gradient-to-br from-white/10 to-transparent rounded-2xl flex flex-col items-center justify-center p-8 text-center bg-black/40 backdrop-blur-xl hover:bg-white/5 transition-colors">
                    <span className="absolute top-5 left-5 px-3 py-1 bg-black/40 border border-white/10 rounded-full text-xs font-mono font-bold text-gray-400 tracking-widest shadow-inner">Q{currentIndex + 1}</span>
                    <h3 className="text-2xl sm:text-3xl font-bold text-gray-100 leading-snug tracking-tight">
                      {flashcards[currentIndex]?.front}
                    </h3>
                    <p className="absolute bottom-6 text-xs text-pink-400/80 font-bold uppercase tracking-widest animate-pulse border border-pink-500/20 bg-pink-500/10 px-4 py-1.5 rounded-full">Click to flip</p>
                  </div>

                  {/* Back */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 glass-panel border border-pink-500/30 bg-gradient-to-br from-pink-500/10 to-pink-900/10 rounded-2xl flex flex-col items-center justify-center p-10 text-center shadow-[0_0_40px_rgba(236,72,153,0.15)] bg-black/40 backdrop-blur-xl">
                     <span className="absolute top-5 left-5 px-3 py-1 bg-pink-500/20 border border-pink-500/30 rounded-full text-xs font-mono font-bold text-pink-400 tracking-widest">ANSWER</span>
                     <p className="text-lg sm:text-xl font-medium text-gray-200 leading-relaxed font-serif">
                       {flashcards[currentIndex]?.back}
                     </p>
                  </div>
                </div>
              </motion.div>

              {/* Controls */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-8 mt-12 bg-black/40 p-2 border border-white/10 rounded-full backdrop-blur-md"
              >
                <button 
                  onClick={handlePrev}
                  className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all shadow-xl active:scale-95 bg-black/60"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                
                <span className="text-sm font-bold text-pink-400 font-mono tracking-widest w-12 text-center">
                  {currentIndex + 1} / {flashcards.length}
                </span>
                
                <button 
                  onClick={handleNext}
                  className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all shadow-xl active:scale-95 bg-black/60"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </motion.div>
            </>
          )}

        </div>

      </div>

      {/* Global CSS for 3D flip card */}
      <style jsx global>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
}
