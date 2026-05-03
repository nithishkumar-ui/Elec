import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { Button } from "../components/ui/Button";
import ParticleField from "../components/timeline/ParticleField";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [name, setName] = useState("");
  const [country, setCountry] = useState("US");
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) return toast({ type: "error", message: "Passwords do not match" });
    
    setLoading(true);
    try {
      await register(email, password, name, country);
      toast({ type: "success", message: "Account created successfully!" });
    } catch (err: any) {
      toast({ type: "error", message: err });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-navy-900 pt-24 pb-12 overflow-hidden flex items-center justify-center">
      <ParticleField dim={0.2} />
      
      <div className="w-full max-w-md bg-navy-800/90 backdrop-blur rounded-2xl p-8 shadow-2xl relative z-10 border border-white/10 m-6">
        <div className="text-center mb-6">
          <Link to="/" className="font-display font-bold text-3xl inline-block mb-2">
            <span className="text-white">Elect</span><span className="text-gold-400">IQ</span>
          </Link>
          <h2 className="font-display text-2xl text-white">Create an Account</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1">Display Name</label>
            <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full bg-navy-900 border border-white/20 rounded-xl px-4 py-2.5 text-white focus:border-gold-400 focus:outline-none focus:ring-1 focus:ring-gold-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-navy-900 border border-white/20 rounded-xl px-4 py-2.5 text-white focus:border-gold-400 focus:outline-none focus:ring-1 focus:ring-gold-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1">Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-navy-900 border border-white/20 rounded-xl px-4 py-2.5 text-white focus:border-gold-400 focus:outline-none focus:ring-1 focus:ring-gold-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1">Confirm Password</label>
            <input type="password" required value={confirm} onChange={e => setConfirm(e.target.value)} className="w-full bg-navy-900 border border-white/20 rounded-xl px-4 py-2.5 text-white focus:border-gold-400 focus:outline-none focus:ring-1 focus:ring-gold-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1">Country</label>
            <select value={country} onChange={e => setCountry(e.target.value)} className="w-full bg-navy-900 border border-white/20 rounded-xl px-4 py-2.5 text-white focus:border-gold-400 focus:outline-none focus:ring-1 focus:ring-gold-400">
              <option value="US">United States</option>
              <option value="UK">United Kingdom</option>
              <option value="India">India</option>
              <option value="Canada">Canada</option>
              <option value="Australia">Australia</option>
            </select>
          </div>

          <Button type="submit" disabled={loading} className="w-full mt-4">
            {loading ? "Creating..." : "Create Account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account? <Link to="/login" className="text-gold-400 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
