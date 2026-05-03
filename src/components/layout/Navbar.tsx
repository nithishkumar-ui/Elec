import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "../ui/Button";
import { User, Menu, X } from "lucide-react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const { user, isAuthenticated, openLoginModal } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const links = [
    { name: "Explore", path: "/explore" },
    { name: "Guide", path: "/guide" },
    { name: "Quizzes", path: "/quiz" },
    { name: "Process", path: "/process" },
  ];

  return (
    <nav className={`fixed top-0 z-[60] w-full h-16 transition-all duration-300 ${scrolled ? "bg-navy-900/95 backdrop-blur-md border-b border-white/10" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        <Link to="/" className="flex flex-col items-start gap-1">
          <span className="text-[10px] uppercase tracking-[0.3em] text-[#888] font-bold">Powered by DeepMind</span>
          <span className="font-display font-black tracking-tighter text-2xl text-[#F5F5F5]">ELECTIQ <span className="text-gold-400">/ APP</span></span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex gap-8 items-center text-[11px] uppercase tracking-widest font-bold">
          {links.map(l => (
            <Link key={l.path} to={l.path} className={`transition-colors ${location.pathname.startsWith(l.path) ? "text-white border-b-2 border-white pb-1" : "text-[#666] hover:text-white"}`}>
              {l.name}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated ? (
            <Link to="/dashboard" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <span className="text-[11px] uppercase tracking-widest text-[#F5F5F5] font-black">{user?.display_name}</span>
              <div className="w-8 h-8 bg-[#222] flex items-center justify-center text-white text-xs font-bold uppercase">
                {user?.display_name?.substring(0, 2) || "U"}
              </div>
            </Link>
          ) : (
            <button onClick={openLoginModal} className="text-white hover:text-gold-400 transition-colors" title="Sign In">
              <User size={24} />
            </button>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-white flex items-center gap-4" onClick={() => setMobileMenu(true)}>
          {!isAuthenticated && <User size={24} onClick={(e) => { e.stopPropagation(); openLoginModal(); }} className="hover:text-gold-400 transition-colors" />}
          <Menu size={24} />
        </button>
      </div>

      <AnimatePresence>
        {mobileMenu && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] bg-navy-900 flex flex-col pt-20 px-6">
            <button className="absolute top-6 right-6 text-white" onClick={() => setMobileMenu(false)}>
               <X size={24} />
            </button>
            {links.map(l => (
              <Link key={l.path} to={l.path} onClick={() => setMobileMenu(false)} className="font-display text-4xl text-white mb-6">
                {l.name}
              </Link>
            ))}
            {isAuthenticated ? (
              <Link to="/dashboard" onClick={() => setMobileMenu(false)} className="font-display text-4xl text-gold-400 mb-6">Dashboard</Link>
            ) : (
              <button 
                onClick={() => { setMobileMenu(false); openLoginModal(); }} 
                className="font-display text-4xl text-gold-400 mb-6 text-left"
              >
                Sign In
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
