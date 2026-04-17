'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Search, ChevronRight, ChevronDown, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { clsx } from 'clsx';

interface Topic {
  id: string;
  title: string;
  content: string;
  theory?: string;
}

interface TopicSidebarProps {
  topics: Topic[];
  activeId: string;
  onSelect: (topic: Topic) => void;
  collapsed: boolean;
  onToggle: () => void;
}

// Group topics by their top-level chapter number
function groupTopics(topics: Topic[]) {
  const chapters: Record<string, { label: string; topics: Topic[] }> = {};
  for (const t of topics) {
    const chap = t.id.split('.')[0];
    if (!chapters[chap]) {
      // Find the main chapter topic (the one with just the number as id)
      const chapTopic = topics.find(x => x.id === chap);
      chapters[chap] = { label: chapTopic?.title ?? `Chapter ${chap}`, topics: [] };
    }
    chapters[chap].topics.push(t);
  }
  return chapters;
}

export const TopicSidebar: React.FC<TopicSidebarProps> = ({ topics, activeId, onSelect, collapsed, onToggle }) => {
  const [search, setSearch] = useState('');
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set(['1']));

  const chapters = useMemo(() => groupTopics(topics), [topics]);

  // Sync expanded chapters with active topic
  useEffect(() => {
    const chap = activeId.split('.')[0];
    if (chap) {
      setExpandedChapters(prev => {
        if (prev.has(chap)) return prev;
        const next = new Set(prev);
        next.add(chap);
        return next;
      });
    }
  }, [activeId]);

  const filteredSearch = search.length > 1
    ? topics.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.id.includes(search))
    : null;

  const toggleChapter = (chap: string) => {
    setExpandedChapters(prev => {
      const next = new Set(prev);
      if (next.has(chap)) next.delete(chap);
      else next.add(chap);
      return next;
    });
  };

  if (collapsed) {
    return (
      <div className="w-14 h-full border-r border-white/10 bg-black/20 flex flex-col items-center py-4 gap-3">
        <button
          onClick={onToggle}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all"
          title="Expand sidebar"
        >
          <PanelLeftOpen className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-72 h-full flex flex-col border-r border-white/10 bg-black/30 backdrop-blur-md transition-all duration-300">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
          <input
            type="text"
            placeholder="Search topics..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-3 text-xs focus:outline-none focus:border-purple-500/50 transition-colors text-gray-300 placeholder:text-gray-600"
          />
        </div>
        <button
          onClick={onToggle}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-white hover:bg-white/10 transition-all flex-shrink-0"
          title="Collapse sidebar"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
        {filteredSearch ? (
          // Search results – flat list
          <div className="p-2 space-y-1">
            {filteredSearch.length === 0 && (
              <p className="text-center text-xs text-gray-600 py-8">No results</p>
            )}
            {filteredSearch.map(t => (
              <TopicButton key={t.id} topic={t} active={activeId === t.id} onSelect={onSelect} />
            ))}
          </div>
        ) : (
          // Grouped chapters
          <div className="p-2 space-y-1">
            {Object.entries(chapters).map(([chap, { label, topics: chapTopics }]) => (
              <div key={chap}>
                <button
                  onClick={() => toggleChapter(chap)}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-left hover:bg-white/5 transition-colors group"
                >
                  <span className={clsx(
                    "w-5 h-5 flex items-center justify-center rounded flex-shrink-0 text-xs font-mono font-bold",
                    expandedChapters.has(chap) ? "bg-purple-500/20 text-purple-400" : "bg-white/5 text-gray-500"
                  )}>
                    {chap}
                  </span>
                  <span className="flex-1 text-xs font-semibold text-gray-400 group-hover:text-gray-200 truncate uppercase tracking-wide">
                    {label}
                  </span>
                  {expandedChapters.has(chap)
                    ? <ChevronDown className="w-3 h-3 text-gray-600" />
                    : <ChevronRight className="w-3 h-3 text-gray-600" />
                  }
                </button>

                {expandedChapters.has(chap) && (
                  <div className="ml-4 border-l border-white/5 pl-2 space-y-0.5 mt-0.5 mb-2">
                    {chapTopics.map(t => (
                      <TopicButton key={t.id} topic={t} active={activeId === t.id} onSelect={onSelect} indent />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

function TopicButton({ topic, active, onSelect, indent }: { topic: Topic; active: boolean; onSelect: (t: Topic) => void; indent?: boolean }) {
  return (
    <button
      onClick={() => onSelect(topic)}
      className={clsx(
        "w-full flex items-center gap-2 py-2 px-3 rounded-lg text-left transition-all text-xs group",
        active
          ? "bg-purple-500/15 text-purple-300 border border-purple-500/25"
          : "text-gray-500 hover:bg-white/5 hover:text-gray-300"
      )}
    >
      <span className={clsx(
        "font-mono flex-shrink-0 text-[10px]",
        active ? "text-purple-400" : "text-gray-700 group-hover:text-gray-500"
      )}>
        {topic.id}
      </span>
      <span className="truncate font-medium">{topic.title}</span>
    </button>
  );
}
