import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { Button } from "../components/ui/Button";
import ParticleField from "../components/timeline/ParticleField";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast({ type: "success", message: "Successfully logged in!" });
    } catch (err: any) {
      toast({ type: "error", message: err });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-navy-900 pt-24 overflow-hidden flex items-center justify-center">
      <ParticleField dim={0.2} />
      
      <div className="w-full max-w-md bg-navy-800/90 backdrop-blur rounded-2xl p-10 shadow-2xl relative z-10 border border-white/10 m-6">
        <div className="text-center mb-8">
          <Link to="/" className="font-display font-bold text-3xl inline-block mb-4">
            <span className="text-white">Elect</span><span className="text-gold-400">IQ</span>
          </Link>
          <h2 className="font-display text-2xl text-white">Welcome back</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1">Email</label>
            <input 
              type="email" required
              value={email} onChange={e => setEmail(e.target.value)}
              className="w-full bg-navy-900 border border-white/20 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 transition-colors"
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-white/80">Password</label>
              <a href="#" className="text-xs text-gold-400 hover:text-gold-300">Forgot password?</a>
            </div>
            <input 
              type="password" required
              value={password} onChange={e => setPassword(e.target.value)}
              className="w-full bg-navy-900 border border-white/20 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 transition-colors"
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full mt-6">
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="mt-8 flex items-center gap-4">
          <div className="flex-1 h-px bg-white/10"></div>
          <span className="text-xs text-muted">OR</span>
          <div className="flex-1 h-px bg-white/10"></div>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          Don't have an account? <Link to="/signup" className="text-gold-400 hover:underline">Sign up</Link>
        </p>
        
        <div className="mt-4 text-center">
          <Link to="/" className="text-xs text-white/60 hover:text-white transition-colors">Continue as Guest →</Link>
        </div>
      </div>
    </div>
  );
}
