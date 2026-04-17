'use client';

import { Search, Sun, Moon, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/context/ThemeContext";
import { useState, useEffect, useRef, useCallback } from "react";
import courseContent from "@/data/courseContent.json";

interface Topic {
  id: string;
  title: string;
  content?: string;
}

// Flatten all topics into a searchable list
const ALL_TOPICS: Topic[] = (courseContent as { topics: Topic[] }).topics;

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { isDark, toggleTheme } = useTheme();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Topic[]>([]);
  const [focused, setFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const moduleName =
    pathname === "/" ? "Notes" :
    pathname === "/notes" ? "Notes" :
    pathname === "/simulation" ? "Graphs" :
    pathname === "/pll" ? "PLL Lab" :
    pathname === "/practice" ? "Practice" :
    pathname === "/revision" ? "Revision" : "Learning Module";

  // Search logic
  useEffect(() => {
    const q = query.trim().toLowerCase();
    if (!q) { setResults([]); return; }
    const filtered = ALL_TOPICS.filter(
      t =>
        t.title.toLowerCase().includes(q) ||
        (t.content?.toLowerCase().includes(q))
    ).slice(0, 7);
    setResults(filtered);
    setSelectedIndex(0);
  }, [query]);

  // Navigate to topic
  const goToTopic = useCallback((topic: Topic) => {
    setQuery("");
    setResults([]);
    setFocused(false);
    // Navigate to notes page with topic pre-selected via query param
    router.push(`/notes?topic=${topic.id}`);
  }, [router]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!results.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, results.length - 1)); }
    if (e.key === "ArrowUp")   { e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)); }
    if (e.key === "Enter")     { e.preventDefault(); goToTopic(results[selectedIndex]); }
    if (e.key === "Escape")    { setQuery(""); setResults([]); setFocused(false); inputRef.current?.blur(); }
  };

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setResults([]);
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header className="h-20 glass-panel border border-white/5 m-4 ml-0 mb-0 flex items-center justify-between px-6 z-40 bg-black/40 backdrop-blur-xl sticky top-4">
      {/* Left: Breadcrumb */}
      <div className="flex items-center gap-4">
        <div className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-full flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs font-medium text-gray-300">Analog Circuits</span>
        </div>
        <span className="text-gray-500 font-light">/</span>
        <h1 className="text-lg font-semibold text-gray-100 tracking-wide">{moduleName}</h1>
      </div>

      {/* Right: Search + Theme Toggle */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div ref={containerRef} className="relative">
          <div className={`relative flex items-center transition-all duration-300 ${focused ? "w-80" : "w-64"}`}>
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none z-10" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onKeyDown={handleKeyDown}
              placeholder="Search topics..."
              className="w-full bg-white/5 border border-white/10 rounded-full pl-10 pr-8 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:bg-white/10 transition-all"
            />
            {query && (
              <button
                onClick={() => { setQuery(""); setResults([]); inputRef.current?.focus(); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Dropdown Results */}
          <AnimatePresence>
            {results.length > 0 && focused && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full mt-2 left-0 right-0 bg-black/90 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-50 min-w-[320px]"
              >
                <p className="text-[10px] font-mono tracking-widest uppercase text-gray-500 px-4 pt-3 pb-1">
                  {results.length} result{results.length !== 1 ? "s" : ""}
                </p>
                {results.map((topic, i) => (
                  <button
                    key={topic.id}
                    onMouseEnter={() => setSelectedIndex(i)}
                    onClick={() => goToTopic(topic)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors ${
                      i === selectedIndex ? "bg-blue-500/15 border-l-2 border-blue-500" : "border-l-2 border-transparent hover:bg-white/5"
                    }`}
                  >
                    <span className="text-[10px] font-mono text-gray-500 mt-0.5 shrink-0 w-6">{topic.id}</span>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium truncate ${i === selectedIndex ? "text-blue-300" : "text-gray-200"}`}>
                        {topic.title}
                      </p>
                      {topic.content && (
                        <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">{topic.content.slice(0, 70)}…</p>
                      )}
                    </div>
                  </button>
                ))}
                <div className="px-4 py-2 border-t border-white/5 flex items-center gap-3 text-[10px] text-gray-600">
                  <span>↑↓ navigate</span><span>⏎ open</span><span>esc close</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Theme Toggle */}
        <motion.button
          onClick={toggleTheme}
          whileTap={{ scale: 0.88 }}
          whileHover={{ scale: 1.08 }}
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="w-9 h-9 flex items-center justify-center border border-white/10 bg-white/5 hover:bg-white/10 transition-all rounded-full shrink-0"
        >
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <motion.span key="sun" initial={{ opacity: 0, rotate: -90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 90 }} transition={{ duration: 0.2 }}>
                <Sun className="w-4 h-4 text-yellow-400" />
              </motion.span>
            ) : (
              <motion.span key="moon" initial={{ opacity: 0, rotate: 90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: -90 }} transition={{ duration: 0.2 }}>
                <Moon className="w-4 h-4 text-violet-600" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </header>
  );
}
