import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { api } from "../lib/api";
import { TOPICS } from "../data/topics";
import { Button } from "../components/ui/Button";

function TopicCard({ topic, bestScore, totalScore, currentDifficulty, onDifficultyClick }: any) {
  const navigate = useNavigate();

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      navigate(`/quiz/${topic.id}?diff=${currentDifficulty}`);
    }
  };

  return (
    <div 
      className="group perspective-1000 h-64 cursor-pointer" 
      onClick={() => navigate(`/quiz/${topic.id}?diff=${currentDifficulty}`)}
      role="button"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={`Topic: ${topic.label}, Difficulty: ${currentDifficulty}, ${topic.count} questions. Press Enter to start.`}
    >
      <div className="relative w-full h-full transition-transform duration-700 preserve-3d group-hover:rotate-y-180">
        
        {/* Front */}
        <div className="absolute inset-0 backface-hidden bg-[#111] border border-[#222] p-6 flex flex-col justify-between hover:bg-[#151515] transition-colors" aria-hidden="true">
          <div className="flex justify-between items-start">
            <div className="text-3xl">{topic.emoji}</div>
            <button 
              className="px-2 py-1 text-[9px] uppercase font-bold tracking-widest text-[#4E88FF] hover:bg-[#4E88FF]/10 rounded transition-colors"
              onClick={(e) => { e.stopPropagation(); onDifficultyClick(topic.id); }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") e.stopPropagation(); }}
              aria-label={`Cycle difficulty, currently ${currentDifficulty}`}
              tabIndex={0}
            >
              {currentDifficulty}
            </button>
          </div>
          <div>
            <h3 className="font-display text-2xl font-black uppercase tracking-tighter text-[#F5F5F5] mb-1">{topic.label}</h3>
            <p className="text-[10px] uppercase font-bold tracking-widest text-[#888]">{topic.count} questions</p>
          </div>
          {bestScore !== undefined && (
            <div className="mt-4">
              <div className="flex justify-between items-end mb-1">
                <span className="text-[9px] uppercase font-bold tracking-widest text-gold-400">Best Score</span>
                <span className="text-[10px] font-bold text-gold-400">{Math.round((bestScore / (totalScore || topic.count)) * 100)}% ({bestScore}/{totalScore || topic.count})</span>
              </div>
              <div className="w-full h-1 bg-[#222]">
                 <div className="h-full bg-gold-400" style={{ width: `${(bestScore / (totalScore || topic.count)) * 100}%` }}></div>
              </div>
            </div>
          )}
        </div>

        {/* Back */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 bg-[#4E88FF] text-black border border-[#4E88FF] p-6 flex flex-col justify-between" aria-hidden="true">
          <h3 className="font-display text-xl font-black uppercase tracking-tighter mb-2">{topic.label}</h3>
          <p className="text-sm leading-snug font-medium flex-1">{topic.description}</p>
          <Button className="w-full bg-black text-white hover:bg-[#222]" tabIndex={-1}>Start Quiz</Button>
        </div>

      </div>
    </div>
  );
}

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

export default function Quiz() {
  const [filter, setFilter] = useState("all");
  const { isAuthenticated } = useAuth();
  const [scores, setScores] = useState<any[]>([]);
  const [topicDifficulties, setTopicDifficulties] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isAuthenticated) {
      api.quiz.getScores().then(setScores).catch(() => {});
    }
  }, [isAuthenticated]);

  const handleDifficultyClick = (topicId: string) => {
    setTopicDifficulties(prev => {
      const current = prev[topicId] || TOPICS.find(t => t.id === topicId)?.difficulty || "Beginner";
      const nextIdx = (DIFFICULTIES.indexOf(current) + 1) % DIFFICULTIES.length;
      return { ...prev, [topicId]: DIFFICULTIES[nextIdx] };
    });
  };

  const getTopicDifficulty = (topic: any) => topicDifficulties[topic.id] || topic.difficulty;

  const filteredTopics = filter === "all" ? TOPICS : TOPICS.filter(t => getTopicDifficulty(t) === filter);

  return (
    <div className="min-h-screen bg-navy-900 pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-16">
          <span className="text-[10px] text-[#4E88FF] font-bold uppercase tracking-widest mb-4 block text-center">Civic Assessment</span>
          <h1 className="font-display text-5xl md:text-7xl font-black uppercase tracking-tighter text-white mb-4 text-center">Test Your Knowledge</h1>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {["all", "Beginner", "Intermediate", "Advanced"].map(f => (
            <button
              key={f} onClick={() => setFilter(f)}
              className={`px-5 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${filter === f ? "border-b-2 border-white text-white" : "text-[#888] hover:text-white"}`}
            >
              {f === "all" ? "All Topics" : f}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTopics.map(t => (
            <TopicCard 
              key={t.id} 
              topic={t} 
              bestScore={scores.find(s => s.topic_id === t.id)?.best_score}
              totalScore={scores.find(s => s.topic_id === t.id)?.total}
              currentDifficulty={getTopicDifficulty(t)}
              onDifficultyClick={handleDifficultyClick} 
            />
          ))}
        </div>
      </div>
    </div>
  );
}
