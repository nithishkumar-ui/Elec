import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useQuiz } from "../hooks/useQuiz";
import { useAuth } from "../hooks/useAuth";
import { api } from "../lib/api";
import { TOPICS } from "../data/topics";
import { Button } from "../components/ui/Button";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "../hooks/useToast";

export default function QuizSession() {
  const { topicId } = useParams();
  const [searchParams] = useSearchParams();
  const difficulty = searchParams.get("diff") || undefined;
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const topic = TOPICS.find(t => t.id === topicId) || TOPICS[0];
  const { questions, currentIndex, score, answers, loading, error, isComplete, selectAnswer, nextQuestion } = useQuiz(topicId, difficulty);

  useEffect(() => {
    if (isComplete && isAuthenticated) {
      api.quiz.submitScore({ topic_id: topicId, score, total: questions.length }).catch(console.error);
    }
  }, [isComplete, isAuthenticated, topicId, score, questions.length]);

  if (loading) return <div className="min-h-screen bg-navy-900 flex items-center justify-center"><div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin"></div></div>;
  if (error || questions.length === 0) return (
    <div className="min-h-screen bg-navy-900 flex flex-col items-center justify-center text-center px-4">
      <div className="text-4xl mb-4">⚠️</div>
      <h2 className="text-white text-xl mb-4 text-white/50">Questions not available yet</h2>
      <Button onClick={() => navigate("/quiz")}>Back to Topics</Button>
    </div>
  );

  if (isComplete) {
    const percentage = Math.round((score / questions.length) * 100);
    const grade = percentage >= 90 ? "A" : percentage >= 75 ? "B" : percentage >= 60 ? "C" : "F";
    
    return (
      <div className="min-h-screen bg-navy-900 flex flex-col items-center justify-center text-center px-4">
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-[#111] border border-[#333] p-12 max-w-md w-full relative z-10 text-left">
           <span className="text-[10px] text-[#4E88FF] font-bold uppercase tracking-widest mb-4 block">Session Complete</span>
           <h2 className="font-display text-6xl font-black uppercase tracking-tighter text-white mb-8">{grade} <span className="text-[#888] text-3xl">GRADE</span></h2>
           
           <div className="flex justify-between border-b border-[#333] pb-4 mb-8">
             <div>
               <span className="block text-[10px] text-[#888] uppercase tracking-widest">Score</span>
               <span className="text-2xl font-black">{score}/{questions.length}</span>
             </div>
             <div className="text-right">
               <span className="block text-[10px] text-[#888] uppercase tracking-widest">Percentage</span>
               <span className="text-2xl font-black text-gold-400">{percentage}%</span>
             </div>
           </div>
           
           <div className="flex gap-4">
             <Button className="flex-1" onClick={() => window.location.reload()}>Retry</Button>
             <Button variant="secondary" className="flex-1" onClick={() => navigate("/quiz")}>Exit</Button>
           </div>
        </motion.div>
      </div>
    );
  }

  const q = questions[currentIndex];
  const answered = answers[q.id];

  return (
    <div className="min-h-screen bg-navy-900 pt-16 flex flex-col font-sans">
      <div className="sticky top-16 bg-[#050505] border-b border-[#222] px-6 py-4 z-20 flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-[#888]">
         <span>{topic.label}</span>
         <span>Q{currentIndex + 1} / {questions.length}</span>
      </div>
      <div className="w-full h-1 bg-[#111]">
         <div className="h-full bg-[#4E88FF] transition-all duration-500" style={{ width: `${(currentIndex / questions.length) * 100}%` }}></div>
      </div>

      <div className="flex-1 max-w-3xl w-full mx-auto px-6 py-12 flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div key={currentIndex} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
             
             <div className="mb-12">
               <span className="text-[10px] text-[#4E88FF] font-bold uppercase tracking-widest mb-4 block">Question {currentIndex + 1}</span>
               <h2 className="font-display text-4xl font-black uppercase tracking-tighter text-[#F5F5F5] leading-none">{q.question}</h2>
             </div>

             <div className="space-y-4">
               {q.options.map((opt: string, idx: number) => {
                 let stateClass = "border-[#333] bg-[#111] hover:border-white text-white";
                 if (answered) {
                   if (idx === q.correct) stateClass = "border-[#4E88FF] bg-[#4E88FF]/10 text-[#4E88FF]";
                   else if (idx === answered.selected) stateClass = "border-red-500 bg-red-500/10 text-red-500";
                   else stateClass = "border-[#222] bg-[#0A0A0A] text-[#444] pointer-events-none";
                 }

                 return (
                   <button 
                     key={idx} 
                     onClick={() => selectAnswer(q.id, idx)}
                     className={`w-full p-5 border text-left flex items-center justify-between transition-colors ${stateClass}`}
                   >
                     <span className="font-bold text-sm tracking-wide">{opt}</span>
                     {answered && idx === q.correct && <span className="font-black text-xl">✓</span>}
                     {answered && idx === answered.selected && idx !== q.correct && <span className="font-black text-xl">✕</span>}
                   </button>
                 );
               })}
             </div>

             {answered && (
               <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
                 <div className="border border-[#4E88FF] bg-[#4E88FF]/5 p-6 mb-8 text-sm text-[#F5F5F5] font-medium leading-relaxed">
                   <span className="font-black text-[#4E88FF] uppercase tracking-widest text-[10px] block mb-2">Explanation</span>
                   {q.explanation}
                 </div>
                 <div className="flex justify-end">
                   <Button onClick={nextQuestion}>{currentIndex < questions.length - 1 ? "Next Question" : "See Results"}</Button>
                 </div>
               </motion.div>
             )}

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
