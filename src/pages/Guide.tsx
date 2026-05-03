import { useState, useRef, useEffect } from "react";
import { useChatStore } from "../store/chatStore";
import { useAuth } from "../hooks/useAuth";
import { api } from "../lib/api";
import { useToast } from "../hooks/useToast";
import { GUIDE_STEPS } from "../data/guideSteps";
import { Button } from "../components/ui/Button";
import { motion } from "framer-motion";

export default function Guide() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const { openWidget } = useChatStore();
  const [progress, setProgress] = useState<any[]>([]);
  const [activeStep, setActiveStep] = useState(1);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (isAuthenticated) {
      api.users.getGuideProgress().then(setProgress).catch(console.error);
    } else {
      const stored = localStorage.getItem("electiq-guest-progress");
      if (stored) setProgress(JSON.parse(stored));
    }
  }, [isAuthenticated]);

  const updateProgress = async (stepId: number, completed: boolean, checklistIndex: number, checked: boolean) => {
    const existing = progress.find(p => p.step_id === stepId) || { step_id: stepId, completed: false, checklist_state: {} };
    const newChecklist = { ...existing.checklist_state, [checklistIndex]: checked };
    const allChecked = GUIDE_STEPS.find(s => s.id === stepId)?.checklist.every((_, i) => newChecklist[i]) || false;
    const isCompleted = completed || allChecked;
    
    const newProgress = progress.filter(p => p.step_id !== stepId).concat([{ ...existing, completed: isCompleted, checklist_state: newChecklist }]);
    setProgress(newProgress);

    if (isAuthenticated) {
      try {
        await api.users.updateGuideProgress(stepId, isCompleted, newChecklist);
        if (isCompleted && !existing.completed) toast({ type: "success", message: "Step completed!" });
      } catch (err) {
        toast({ type: "error", message: "Failed to save progress" });
      }
    } else {
      localStorage.setItem("electiq-guest-progress", JSON.stringify(newProgress));
      if (isCompleted && !existing.completed) toast({ type: "success", message: "Step completed (Guest Mode)" });
    }
  };

  const completedCount = progress.filter(p => p.completed).length;

  return (
    <div className="min-h-screen bg-[#050505] flex pt-16 font-sans">
      {/* Sidebar */}
      <div className="hidden md:flex w-64 flex-col bg-[#111] border-r border-[#222] p-8 fixed h-[calc(100vh-4rem)] overflow-y-auto">
        <h2 className="font-display text-xl font-black uppercase tracking-tighter text-[#F5F5F5] mb-6 whitespace-nowrap">Your Journey</h2>
        <div className="w-full bg-[#222] h-1.5 mb-2">
           <div className="bg-[#4E88FF] h-1.5 transition-all" style={{ width: `${(completedCount/6)*100}%` }}></div>
        </div>
        <p className="text-[10px] uppercase font-bold tracking-widest text-[#888] mb-10">{completedCount} of 6 complete</p>

        <div className="relative pl-4 border-l border-[#333] space-y-8">
          {GUIDE_STEPS.map((step) => {
             const isComplete = progress.find(p => p.step_id === step.id)?.completed;
             const isActive = activeStep === step.id;
             return (
               <div key={step.id} className="relative cursor-pointer group" onClick={() => { setActiveStep(step.id); stepRefs.current[step.id]?.scrollIntoView({ behavior: "smooth" }) }}>
                 <div className={`absolute -left-[20px] w-4 h-4 flex items-center justify-center transition-colors ${
                   isComplete ? "bg-[#4E88FF] border-none" : isActive ? "bg-[#4E88FF] shadow-glow" : "bg-[#050505] border border-[#333] group-hover:border-white"
                 }`}>
                   {isComplete && <span className="font-black text-black text-[10px]">✓</span>}
                 </div>
                 <div className={`text-[10px] uppercase tracking-widest font-bold transition-colors pl-2 ${isActive ? "text-[#4E88FF]" : isComplete ? "text-[#F5F5F5]" : "text-[#666] group-hover:text-white"}`}>
                   {step.title}
                 </div>
               </div>
             )
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 md:ml-64 overflow-y-auto px-6 md:px-20 py-16 pb-32">
        <div className="max-w-3xl space-y-32">
          {GUIDE_STEPS.map((step) => {
            const stepProgress = progress.find(p => p.step_id === step.id) || { completed: false, checklist_state: {} };
            return (
              <motion.section 
                key={step.id} 
                ref={el => { if (el) stepRefs.current[step.id] = el; }}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }}
                onViewportEnter={() => setActiveStep(step.id)}
                className="relative"
              >
                <div className="absolute -top-12 -left-6 md:-left-12 text-[140px] font-black text-[#111] select-none pointer-events-none font-display leading-none z-0">
                  {step.id}
                </div>
                
                <div className="relative z-10">
                  <span className="inline-block text-[#4E88FF] text-[10px] font-bold mb-4 uppercase tracking-widest block">
                    Step {step.id}
                  </span>
                  <h2 className="font-display text-5xl font-black uppercase tracking-tighter text-[#F5F5F5] leading-[0.9] mb-6">{step.title}</h2>
                  <p className="text-xl text-[#AAA] font-medium leading-snug mb-8">{step.summary}</p>
                  <p className="text-[#888] font-medium leading-relaxed mb-8">{step.body}</p>

                  <div className="bg-[#111] border border-[#222] p-8 mb-8">
                    <span className="text-[10px] text-[#4E88FF] font-bold uppercase tracking-widest mb-6 block">Checklist</span>
                    <div className="space-y-4">
                      {step.checklist.map((item, i) => (
                        <label key={i} className="flex items-start gap-4 cursor-pointer group">
                          <input 
                            type="checkbox" 
                            checked={!!stepProgress.checklist_state[i]} 
                            onChange={(e) => updateProgress(step.id, false, i, e.target.checked)}
                            className="w-5 h-5 mt-0.5 border border-[#333] bg-[#050505] checked:bg-[#4E88FF] checked:border-[#4E88FF] focus:ring-1 focus:ring-[#4E88FF] appearance-none flex items-center justify-center transition-colors after:content-['✓'] after:text-black after:text-sm after:font-black after:opacity-0 checked:after:opacity-100"
                          />
                          <span className={`text-sm font-bold tracking-wide transition-colors ${stepProgress.checklist_state[i] ? "text-[#666] line-through" : "text-[#F5F5F5] group-hover:text-white"}`}>{item}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {step.id === 1 && (
                    <div className="border border-amber-500/50 bg-amber-500/10 p-6 mb-8 flex flex-col md:flex-row gap-6 items-center">
                      <div className="flex-1">
                        <h4 className="text-amber-400 font-bold mb-2 uppercase tracking-wide text-xs">Local Requirements Inquiry</h4>
                        <p className="text-sm font-medium text-[#F5F5F5]">Voting eligibility features highly specific local requirements, particularly for felony convictions and incapacitation. Click here to verify rules for your exact municipality.</p>
                      </div>
                      <Button className="whitespace-nowrap bg-amber-500 hover:bg-amber-600 text-black border-none" onClick={() => openWidget(`Can you help me verify specific local requirements and disqualification rules (e.g. felony convictions) for voting in my exact location? My location is...`)}>
                        Verify Local Rules
                      </Button>
                    </div>
                  )}

                  <div className="border border-[#4E88FF] bg-[#4E88FF]/5 p-6 mb-8 flex flex-col md:flex-row gap-6 items-center">
                    <div className="flex-1">
                      <p className="text-sm italic font-medium text-[#F5F5F5]">{step.callout}</p>
                    </div>
                    <Button variant="secondary" className="whitespace-nowrap" onClick={() => openWidget(`Help me with step ${step.id}: ${step.title}. My current location is...`)}>
                      Ask AI
                    </Button>
                  </div>

                  {!stepProgress.completed && (
                     <Button onClick={() => updateProgress(step.id, true, -1, false)}>Mark Step Complete</Button>
                  )}
                </div>
              </motion.section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
