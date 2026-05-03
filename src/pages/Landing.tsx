import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import ParticleField from "../components/timeline/ParticleField";
import { useAuthStore } from "../store/authStore";

export default function Landing() {
  const navigate = useNavigate();

  const titleWords = "Understand Every Vote. Every Step.".split(" ");

  return (
    <div className="min-h-screen bg-navy-900 overflow-x-hidden text-slate-100">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        <ParticleField dim={0.4} />
        
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <h1 className="font-display text-6xl md:text-8xl font-black uppercase tracking-tighter italic text-[#F5F5F5] leading-[0.85] mb-6">
            <span className="block">Understand</span>
            <span className="block text-transparent border-t-0" style={{ WebkitTextStroke: "2px #F5F5F5" }}>Every Vote</span>
            <span className="block">Every Step.</span>
          </h1>
          
          <motion.p 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 1 }}
            className="font-body text-lg leading-snug text-[#AAA] font-medium max-w-2xl mx-auto mb-10"
          >
            Your AI-powered civic education assistant for exploring global election timelines, checking voter eligibility, and testing your political knowledge.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button size="lg" className="rounded-none uppercase tracking-widest text-[11px] font-black" onClick={() => navigate("/explore")}>Explore the Timeline</Button>
            <Button size="lg" variant="secondary" className="rounded-none uppercase tracking-widest text-[11px] font-black" onClick={() => navigate("/chat")}>Ask the Assistant</Button>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 1 }}
            className="mt-8 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm font-medium"
          >
             <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">✨ Powered by Gemini AI</span>
          </motion.div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="relative z-20 max-w-6xl mx-auto px-6 -mt-16 md:-mt-24 mb-32">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeatureCard 
            title="Interactive Process" 
            desc="Visualize the entire electoral journey from voter registration to inauguration."
            link="/process" icon="🏛️"
          />
          <FeatureCard 
            title="Voting Guide" 
            desc="A step-by-step checklist to ensure you're registered and ready to vote."
            link="/guide" icon="📋"
          />
          <FeatureCard 
            title="Civic Quizzes" 
            desc="Test your knowledge on voting rights, electoral systems, and history."
            link="/quiz" icon="🧠"
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/10 text-center text-muted text-sm relative z-10 bg-navy-900">
        <div className="max-w-7xl mx-auto px-6 flex flex-col items-center gap-4">
          <p className="font-display text-2xl text-white">Elect<span className="text-gold-400">IQ</span></p>
          <p>An AI-powered civic education assistant. Strictly non-partisan.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ title, desc, link, icon }: { title: string, desc: string, link: string, icon: string }) {
  const navigate = useNavigate();
  const { isAuthenticated, openLoginModal } = useAuthStore();
  
  const handleClick = () => {
    if (!isAuthenticated) {
      openLoginModal();
    } else {
      navigate(link);
    }
  };

  return (
    <div 
      onClick={handleClick}
      className="bg-[#111] border border-[#222] p-8 hover:bg-[#222] transition-colors cursor-pointer flex flex-col justify-between group"
    >
      <div>
        <span className="text-[10px] text-[#4E88FF] font-bold uppercase tracking-widest mb-4 block group-hover:scale-110 transition-transform origin-left">{icon} FEATURE</span>
        <h3 className="font-display text-2xl font-black uppercase tracking-tighter text-[#F5F5F5] mb-2">{title}</h3>
        <p className="text-sm text-[#888]">{desc}</p>
      </div>
    </div>
  );
}
