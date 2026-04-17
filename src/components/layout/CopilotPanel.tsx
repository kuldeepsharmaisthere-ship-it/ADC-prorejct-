'use client';

import React, { useState, useRef, useEffect } from "react";
import { Bot, Send, Sparkles, X, Loader2, Mic, MicOff } from "lucide-react";
import { clsx } from "clsx";
import { usePathname } from "next/navigation";
import { useTopic } from "@/context/TopicContext";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

export function CopilotPanel() {
  const pathname = usePathname();
  const { activeTopic } = useTopic();
  const scrollRef = useRef<HTMLDivElement>(null);

  const moduleName = pathname === '/' ? 'Notes (RC Circuits)' : 
                     pathname === '/simulation' ? 'Graphs (Signal Explorer)' :
                     pathname === '/pll' ? 'PLL Lab (Advanced Synchronization)' :
                     pathname === '/practice' ? 'Practice (Quizzes)' :
                     pathname === '/revision' ? 'Revision (Flashcards)' : 'Learning Module';

  // AI SDK 6.0 doesn't manage input state internally anymore
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;

        recognition.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            currentTranscript += event.results[i][0].transcript;
          }
          setInput(currentTranscript);
        };

        recognition.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };
        
        recognitionRef.current = recognition;
      }
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (recognitionRef.current) {
        setInput('');
        recognitionRef.current.start();
        setIsListening(true);
      } else {
        alert("Your browser does not support the Web Speech API.");
      }
    }
  };

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
      body: {
        context: `Module: ${moduleName}. Current Topic: ${activeTopic.id} - ${activeTopic.title}.`
      }
    }),
    messages: [
      { 
        id: 'welcome', 
        role: 'assistant', 
        parts: [{ type: 'text', text: `Hi Kuldeep! I'm your ADC Copilot. I have the full textbook in my knowledge base. You're currently reading **${activeTopic.title}**—how can I help you master this or any other concept?` }]
      }
    ]
  });

  const isLoading = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const onFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    // sendMessage in v6 takes an object with text property
    sendMessage({ text: input });
    setInput('');
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 shadow-[0_0_20px_rgba(59,130,246,0.5)] flex items-center justify-center hover:scale-105 transition-transform z-50 group border border-white/20"
      >
        <Bot className="w-6 h-6 text-white group-hover:animate-bounce" />
      </button>
    );
  }

  return (
    <aside className="fixed inset-y-0 right-0 w-80 glass-panel border border-white/5 m-4 bg-black/60 shadow-2xl backdrop-blur-2xl flex flex-col z-50 overflow-hidden">
      {/* Copilot Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/50">
            <Bot className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <h2 className="font-semibold text-sm text-gray-100 flex items-center gap-2">
              ADC Copilot
              <Sparkles className="w-3 h-3 text-purple-400" />
            </h2>
            <p className="text-[10px] text-green-400">Online & Context Aware</p>
          </div>
        </div>
        <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Chat Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {messages.map((msg) => (
          <div key={msg.id} className={clsx("flex flex-col", msg.role === 'user' ? 'items-end' : 'items-start')}>
            <div className={clsx(
              "px-3 py-2 rounded-2xl max-w-[85%] text-sm shadow-md",
              msg.role === 'user' 
                ? 'bg-blue-600/80 text-white rounded-br-sm border border-blue-500/50 flex items-center' 
                : 'bg-white/10 text-gray-200 rounded-bl-sm border border-white/10 backdrop-blur-md'
            )}>
              {msg.parts.map((part, partIndex) => {
                if (part.type === 'text') {
                  return (
                    <div key={partIndex} className="text-sm break-words katex-custom-renderer">
                      <ReactMarkdown
                        remarkPlugins={[remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                        components={{
                          p: ({node, ...props}) => <p className="mb-2 last:mb-0 leading-relaxed" {...props} />,
                          code: ({node, className, children, ...props}: any) => {
                            const match = /language-(\w+)/.exec(className || '')
                            return match ? (
                              <pre className="bg-black/50 p-2 rounded-lg overflow-x-auto border border-white/10 my-2 text-xs">
                                <code className={className} {...props}>{children}</code>
                              </pre>
                            ) : (
                              <code className="bg-white/10 px-1 py-0.5 rounded text-blue-200 font-mono text-[13px]" {...props}>{children}</code>
                            )
                          },
                          ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
                          ol: ({node, ...props}) => <ol className="list-decimal pl-4 mb-2 space-y-1" {...props} />,
                          li: ({node, ...props}) => <li className="" {...props} />,
                          strong: ({node, ...props}) => <strong className="font-bold text-blue-300" {...props} />,
                          a: ({node, ...props}) => <a className="text-blue-400 hover:text-blue-300 underline underline-offset-2" {...props} />
                        }}
                      >
                        {part.text}
                      </ReactMarkdown>
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex flex-col items-start">
            <div className="px-4 py-3 rounded-2xl bg-white/10 text-gray-200 rounded-bl-sm border border-white/10 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
              <span className="text-xs text-gray-400">Thinking...</span>
            </div>
          </div>
        )}
        {error && (
          <div className="flex flex-col items-center my-4">
            <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-center max-w-[90%] shadow-[0_0_15px_rgba(239,68,68,0.1)]">
              <span className="text-xs font-semibold text-red-400 block mb-1">Connection Failed</span>
              <span className="text-[10px] text-red-300/80 block leading-snug">{error.message || "The AI server could not be reached."}</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-white/10 bg-white/5">
        <form onSubmit={onFormSubmit} className="flex items-center gap-2 relative">
          <button
            type="button"
            onClick={toggleListening}
            className={clsx(
              "absolute left-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center transition-all z-10",
              isListening ? "bg-red-500 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]" : "bg-transparent hover:bg-white/10"
            )}
            title="Voice Typing"
          >
            {isListening ? <Mic className="w-4 h-4 text-white" /> : <Mic className="w-4 h-4 text-gray-400" />}
          </button>

          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isListening ? "Listening..." : "Ask about this concept..."}
            className="w-full bg-black/40 border border-white/10 rounded-full pl-10 pr-10 py-2.5 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
          />
          <button 
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 disabled:cursor-not-allowed flex items-center justify-center transition-colors group"
          >
            <Send className="w-3 h-3 text-white group-hover:translate-x-0.5 transition-transform" />
          </button>
        </form>
      </div>
    </aside>
  );
}
