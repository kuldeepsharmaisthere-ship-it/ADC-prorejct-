'use client';

import { Edit3, CheckCircle2, XCircle, Loader2, BookOpen, ChevronRight, RefreshCw, PanelLeftClose, Maximize2, Minimize2 } from "lucide-react";
import { useState, useEffect, useMemo, useRef } from "react";
import { clsx } from "clsx";
import * as motion from "framer-motion/client";
import { TopicSidebar } from "@/components/content/TopicSidebar";
import { useTopic, Topic } from "@/context/TopicContext";
import courseContent from "@/data/courseContent.json";

interface Question {
  id: number;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export default function PracticePage() {
  const { activeTopic, setActiveTopic, allTopics } = useTopic();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const currentIndex = useMemo(
    () => allTopics.findIndex(t => t.id === activeTopic.id),
    [activeTopic, allTopics]
  );

  const fetchQuiz = async (force: boolean = false) => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setQuestions([]);
    setAnswers({});
    setSubmitted(false);
    setAiInsights(null);
    setIsAnalyzing(false);

    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          topicTitle: activeTopic.title, 
          topicTheory: activeTopic.theory 
        }),
        signal: controller.signal
      });

      if (!res.ok) throw new Error("Failed to fetch questions");
      const data = await res.json();
      setQuestions(data.questions || []);
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        console.error("Quiz Fetch Error: ", e);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuiz();
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, [activeTopic]);

  const handleSelectAnswer = (qid: number, index: number) => {
    if (submitted) return;
    setAnswers({ ...answers, [qid]: index });
  };

  const score = Object.keys(answers).filter(
    (qid) => answers[Number(qid)] === questions.find(q => q.id === Number(qid))?.correct
  ).length;

  const handleSubmit = async () => {
    setSubmitted(true);
    setIsAnalyzing(true);
    
    try {
      const res = await fetch('/api/practice-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle: activeTopic.title,
          score,
          total: questions.length,
          questions,
          answers
        })
      });
      const data = await res.json();
      setAiInsights(data);
    } catch (e) {
      console.error("AI Analysis Failed", e);
    } finally {
      setIsAnalyzing(false);
    }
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

      {/* Main Practice Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gradient-to-b from-black/20 to-black/40">
        
        {/* Top Bar */}
        <div className="flex items-center justify-between px-8 py-4 border-b border-white/10 bg-black/40 backdrop-blur-md flex-shrink-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center border border-orange-500/30">
              <Edit3 className="w-4 h-4 text-orange-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-mono font-bold text-orange-400/80 uppercase tracking-widest">
                  Practice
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
              onClick={() => fetchQuiz(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-bold text-gray-400 hover:text-white hover:bg-white/10 transition-all border border-white/10"
              title="Regenerate Quiz"
            >
              <RefreshCw className={clsx("w-3.5 h-3.5", loading && "animate-spin")} />
              New Questions
            </button>
            <div className="h-5 w-px bg-white/10" />
            <button
              onClick={() => setFocusMode(p => !p)}
              className={clsx(
                "w-8 h-8 rounded-lg flex items-center justify-center transition-all border",
                focusMode ? "bg-orange-500/20 border-orange-500/40 text-orange-400" : "text-gray-500 hover:text-white hover:bg-white/10 border-white/10"
              )}
            >
              {focusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Scrollable Quiz Area */}
        <div className="flex-1 overflow-y-auto px-8 py-10 relative">
          <div className="max-w-3xl mx-auto space-y-8 pb-12">
            
            {/* Header Text */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
              <h2 className="text-3xl font-extrabold text-white tracking-tight mb-2">Knowledge Check</h2>
              <p className="text-sm text-gray-400">Answer these interactive questions designed to test your understanding of <strong>{activeTopic.title}</strong>.</p>
            </motion.div>

            {/* Loading State */}
            {loading && (
              <div className="flex flex-col items-center justify-center py-20 space-y-6">
                <div className="w-16 h-16 rounded-full bg-orange-500/10 flex items-center justify-center relative">
                  <Loader2 className="w-8 h-8 text-orange-500 animate-spin absolute" />
                  <Edit3 className="w-4 h-4 text-orange-400/50" />
                </div>
                <div className="text-center">
                  <p className="text-orange-400 font-medium tracking-wide">Generating tailored questions...</p>
                  <p className="text-xs text-gray-500 mt-1">Analyzing {activeTopic.title} syllabus data</p>
                </div>
              </div>
            )}

            {/* Render Questions */}
            {!loading && questions.map((q, qIndex) => {
              const isSelectedAnswerCorrect = answers[q.id] === q.correct;
              const hasAnsweredThis = answers[q.id] !== undefined;

              return (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: qIndex * 0.1 }}
                  key={q.id} 
                  className="glass-panel p-8 border border-white/5 bg-white/5 rounded-2xl relative overflow-hidden"
                >
                  {/* Subtle Background Glow per question */}
                  {submitted && isSelectedAnswerCorrect && (
                     <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 blur-3xl -mr-16 -mt-16 pointer-events-none" />
                  )}

                  <h3 className="text-lg font-medium text-gray-200 mb-6 leading-relaxed">
                    <span className="text-orange-400 mr-2 font-bold text-xl">Q{qIndex + 1}.</span> 
                    {q.question}
                  </h3>
                  
                  <div className="space-y-3">
                    {q.options.map((opt, optIndex) => {
                      const isSelected = answers[q.id] === optIndex;
                      const showSuccess = submitted && optIndex === q.correct;
                      const showError = submitted && isSelected && !showSuccess;

                      return (
                        <motion.div 
                          key={optIndex}
                          whileHover={!submitted ? { scale: 1.01 } : {}}
                          whileTap={!submitted ? { scale: 0.99 } : {}}
                          onClick={() => handleSelectAnswer(q.id, optIndex)}
                          className={clsx(
                            "p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between text-sm",
                            submitted ? (
                              showSuccess ? "bg-green-500/10 border-green-500/30 text-green-100 shadow-[0_0_15px_rgba(34,197,94,0.1)]" :
                              showError ? "bg-red-500/10 border-red-500/30 text-red-200" : "bg-white/5 border-white/5 opacity-40"
                            ) : (
                              isSelected ? "bg-blue-500/20 border-blue-500/50 text-blue-200 shadow-[0_0_15px_rgba(59,130,246,0.15)]" : "bg-black/40 border-white/10 hover:bg-white/10 hover:border-white/20 text-gray-300"
                            )
                          )}
                        >
                          <span className="leading-snug">{opt}</span>
                          {showSuccess && <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 ml-3" />}
                          {showError && <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 ml-3" />}
                        </motion.div>
                      );
                    })}
                  </div>

                  {submitted && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: 'auto', marginTop: 24 }}
                      className={clsx(
                        "p-5 rounded-xl border text-sm backdrop-blur-sm leading-relaxed", 
                        isSelectedAnswerCorrect ? "bg-green-500/10 border-green-500/20 text-green-200" : "bg-blue-500/10 border-blue-500/20 text-blue-200"
                      )}
                    >
                      <strong className={isSelectedAnswerCorrect ? "text-green-400 font-semibold" : "text-blue-400 font-semibold"}>Explanation: </strong> 
                      {q.explanation}
                    </motion.div>
                  )}
                </motion.div>
              );
            })}

            {/* Submission Block */}
            {!loading && questions.length > 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row gap-4 justify-between items-center bg-black/20 p-6 rounded-2xl"
              >
                {submitted ? (
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full border-[3px] flex items-center justify-center font-bold text-lg border-white/10 relative">
                       {/* Simple generic progress tint based on score */}
                       <svg className="absolute inset-0 w-full h-full -rotate-90">
                         <circle cx="24" cy="24" r="22" fill="none" strokeWidth="3" className="stroke-white/10"></circle>
                         <circle cx="24" cy="24" r="22" fill="none" strokeWidth="3" 
                            strokeDasharray="138" 
                            strokeDashoffset={138 - (score / questions.length) * 138} 
                            className={score === questions.length ? "stroke-green-500" : score > questions.length/2 ? "stroke-orange-500" : "stroke-red-500"}
                            strokeLinecap="round"
                         ></circle>
                       </svg>
                       <span className={score === questions.length ? "text-green-400" : score > questions.length/2 ? "text-orange-400" : "text-white"}>{score}</span>
                    </div>
                    <div>
                      <p className="text-white font-bold tracking-wide">Validation Complete</p>
                      <p className="text-xs text-gray-500">You scored {Math.round((score / questions.length)*100)}% on {activeTopic.title}.</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm font-medium text-gray-400">
                    <span className="text-orange-400 font-bold">{Object.keys(answers).length}</span> of {questions.length} answered
                  </div>
                )}

                <button 
                  onClick={handleSubmit}
                  disabled={submitted || Object.keys(answers).length < questions.length}
                  className="w-full sm:w-auto px-10 py-3.5 bg-gradient-to-r from-orange-600 to-red-600 disabled:from-gray-800 disabled:to-gray-900 disabled:text-gray-600 hover:from-orange-500 hover:to-red-500 rounded-xl text-sm font-bold text-white shadow-[0_0_20px_rgba(249,115,22,0.3)] disabled:shadow-none transition-all transform hover:scale-105 active:scale-95 disabled:hover:scale-100 disabled:cursor-not-allowed"
                >
                  {submitted ? 'Reviewing Answers' : 'Submit Answers'}
                </button>
              </motion.div>
            )}

            {/* AI Insights Panel */}
            {submitted && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 glass-panel border border-purple-500/30 bg-gradient-to-br from-purple-900/20 to-black/40 rounded-2xl p-6 relative overflow-hidden shadow-[0_0_30px_rgba(168,85,247,0.15)]"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-3xl -mr-16 -mt-16 pointer-events-none" />
                <div className="flex items-center gap-3 mb-6 relative z-10">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
                    {isAnalyzing ? (
                      <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                    ) : (
                      <BookOpen className="w-4 h-4 text-purple-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      AI Tutor Insights
                    </h3>
                    <p className="text-[10px] uppercase tracking-widest text-purple-400/80">
                      {isAnalyzing ? "Analyzing Performance..." : "Performance Evaluation"}
                    </p>
                  </div>
                </div>

                {isAnalyzing ? (
                  <div className="space-y-3 relative z-10">
                    <div className="h-4 bg-white/5 rounded w-3/4 animate-pulse" />
                    <div className="h-4 bg-white/5 rounded w-full animate-pulse" />
                    <div className="h-4 bg-white/5 rounded w-5/6 animate-pulse" />
                  </div>
                ) : aiInsights ? (
                  <div className="space-y-6 relative z-10 text-sm">
                    <div className="p-4 rounded-xl bg-black/40 border border-white/5 leading-relaxed text-gray-300">
                      <strong className="text-white font-semibold">Analysis: </strong>
                      {aiInsights.analysis}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/10">
                        <strong className="text-green-400 block mb-2 font-semibold tracking-wide uppercase text-[10px]">What You Nailed</strong>
                        <p className="text-green-200/80 leading-relaxed">{aiInsights.positives}</p>
                      </div>
                      <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/10">
                        <strong className="text-orange-400 block mb-2 font-semibold tracking-wide uppercase text-[10px]">Next Study Targets</strong>
                        <ul className="list-disc pl-4 text-orange-200/80 space-y-1">
                          {aiInsights.nextSteps?.map((step: string, i: number) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-500 text-sm italic relative z-10">
                    Insights could not be generated at this time.
                  </div>
                )}
              </motion.div>
            )}

            {/* End of content spacer */}
            <div className="h-8" />
          </div>
        </div>
      </div>
    </div>
  );
}
