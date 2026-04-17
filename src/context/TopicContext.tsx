'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import courseContent from '@/data/courseContent.json';

export interface Topic {
  id: string;
  title: string;
  content: string;
  theory?: string;
}

interface TopicContextType {
  activeTopic: Topic;
  setActiveTopic: (topic: Topic) => void;
  allTopics: Topic[];
}

const TopicContext = createContext<TopicContextType | undefined>(undefined);

export function TopicProvider({ children }: { children: ReactNode }) {
  // Safe initialization
  const defaultTopic = courseContent.topics[0] as Topic;
  const [activeTopic, setActiveTopic] = useState<Topic>(defaultTopic);

  return (
    <TopicContext.Provider value={{ 
      activeTopic, 
      setActiveTopic, 
      allTopics: courseContent.topics as Topic[] 
    }}>
      {children}
    </TopicContext.Provider>
  );
}

export function useTopic() {
  const context = useContext(TopicContext);
  if (context === undefined) {
    throw new Error('useTopic must be used within a TopicProvider');
  }
  return context;
}
