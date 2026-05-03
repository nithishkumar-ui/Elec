import { useState } from "react";
import { useChatStore } from "../store/chatStore";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../components/ui/Button";

const NODES = [
  { id: "reg", label: "Voter Registration", x: 300, y: 80, color: "#222222", stroke: "#4E88FF", textColor: "white", desc: "Citizens sign up to be included on the electoral roll.", duration: "Months before", stakeholders: ["Voters", "State Officials"] },
  { id: "file", label: "Candidate Filing", x: 600, y: 80, color: "#111111", stroke: "#333", textColor: "white", desc: "Politicians formally submit paperwork to run.", duration: "Months before", stakeholders: ["Candidates"] },
  { id: "prim", label: "Primary Elections", x: 150, y: 220, color: "#111111", stroke: "#333", textColor: "white", desc: "Parties vote to select their nominee.", duration: "Spring", stakeholders: ["Voters"] },
  { id: "conv", label: "Party Conventions", x: 600, y: 220, color: "#111111", stroke: "#333", textColor: "white", desc: "Parties formally nominate their candidate.", duration: "Summer", stakeholders: ["Delegates"] },
  { id: "camp", label: "General Campaign", x: 375, y: 360, color: "#111111", stroke: "#333", textColor: "white", desc: "Candidates campaign to win over the general electorate.", duration: "Summer-Fall", stakeholders: ["Candidates", "Voters"] },
  { id: "early", label: "Early Voting", x: 150, y: 500, color: "#111111", stroke: "#333", textColor: "white", desc: "Voters cast ballots before election day.", duration: "Weeks before", stakeholders: ["Voters"] },
  { id: "eday", label: "Election Day", x: 375, y: 500, color: "#4E88FF", stroke: "#4E88FF", textColor: "black", desc: "The final day to cast ballots. Poll opening and closing times vary by state (typically 6:00 AM to 8:00 PM local time). Ensure you check your exact state ID requirements as around 36 states require some form of voter ID at the polls.", duration: "1 Day", stakeholders: ["Voters", "Poll Workers"] },
  { id: "count", label: "Vote Counting", x: 375, y: 640, color: "#111111", stroke: "#333", textColor: "white", desc: "Ballots are aggregated and tallied securely.", duration: "Days-Weeks", stakeholders: ["Election Officials"] },
  { id: "cert", label: "Certification", x: 375, y: 920, color: "#111111", stroke: "#333", textColor: "white", desc: "Results are made official and legally binding.", duration: "Weeks after", stakeholders: ["State Officials"] },
  { id: "ecol", label: "Electoral College", x: 650, y: 920, color: "#111111", stroke: "#333", textColor: "white", desc: "Electors cast their official votes for President.", duration: "December", stakeholders: ["Electors"] },
  { id: "inaug", label: "Inauguration", x: 375, y: 1060, color: "#111111", stroke: "#333", textColor: "white", desc: "Swearing in of the new elected official.", duration: "Jan 20", stakeholders: ["President-elect"] }
];

const EDGES = [
  { from: "reg", to: "prim" }, { from: "file", to: "prim" },
  { from: "prim", to: "conv" }, { from: "conv", to: "camp" },
  { from: "camp", to: "early" }, { from: "camp", to: "eday" },
  { from: "early", to: "count" }, { from: "eday", to: "count" },
  { from: "count", to: "cert" }, { from: "cert", to: "ecol" },
  { from: "ecol", to: "inaug" }
];

export default function Process() {
  const [pan, setPan] = useState({ x: 0, y: 50 });
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const { openWidget } = useChatStore();

  const handleMouseDown = () => setDragging(true);
  const handleMouseUp = () => setDragging(false);
  const handleMouseMove = (e: React.MouseEvent) => {
    if (dragging) {
      setPan(prev => ({ x: prev.x + e.movementX, y: prev.y + e.movementY }));
    }
  };
  const handleWheel = (e: React.WheelEvent) => {
    setZoom(z => Math.max(0.4, Math.min(3, z - e.deltaY * 0.001)));
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#050505] pt-16"
      onMouseDown={handleMouseDown} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onMouseMove={handleMouseMove} onWheel={handleWheel}
      style={{ cursor: dragging ? "grabbing" : "grab" }}
    >
      <div className="absolute inset-0 pointer-events-none z-0" style={{ backgroundImage: "linear-gradient(#222 1px, transparent 1px), linear-gradient(90deg, #222 1px, transparent 1px)", backgroundSize: "30px 30px" }}></div>
      <svg width="100%" height="100%" className="relative z-10">
        <defs>
          <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill="#333333" />
          </marker>
        </defs>
        
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {EDGES.map((edge, i) => {
            const start = NODES.find(n => n.id === edge.from);
            const end = NODES.find(n => n.id === edge.to);
            if (!start || !end) return null;
            return (
              <path 
                key={i} 
                d={`M${start.x},${start.y + 25} C${start.x},${(start.y + end.y)/2} ${end.x},${(start.y + end.y)/2} ${end.x},${end.y - 25}`}
                fill="none" stroke="#333333" strokeWidth="2" strokeDasharray="6 3" markerEnd="url(#arrow)"
              />
            );
          })}
          
          {NODES.map(node => (
            <g key={node.id} transform={`translate(${node.x - 80}, ${node.y - 25})`} 
               onClick={(e) => { e.stopPropagation(); setSelectedNode(node); }}
               className="cursor-pointer"
            >
              <rect 
                width="160" height="50" rx="0" 
                fill={node.color} 
                stroke={selectedNode?.id === node.id ? "#4E88FF" : node.stroke} 
                strokeWidth="2"
                className="transition-all duration-300 hover:opacity-90 shadow-lg"
              />
              <text fill={node.textColor} x="80" y="30" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" letterSpacing="1px" fontWeight="bold">
                {node.label.toUpperCase()}
              </text>
            </g>
          ))}
        </g>
      </svg>

      <div className="fixed bottom-6 left-6 flex flex-col gap-2 z-10">
        <button onClick={() => setZoom(z => Math.min(3, z + 0.2))} className="w-10 h-10 bg-[#111] font-black rounded-none text-white border border-[#333] hover:border-[#4E88FF] transition-colors">+</button>
        <button onClick={() => setZoom(z => Math.max(0.4, z - 0.2))} className="w-10 h-10 bg-[#111] font-black rounded-none text-white border border-[#333] hover:border-[#4E88FF] transition-colors">-</button>
        <button onClick={() => { setZoom(1); setPan({x:0, y:50}) }} className="w-10 h-10 bg-[#111] font-black rounded-none text-white border border-[#333] hover:border-[#4E88FF] transition-colors">↺</button>
      </div>

      <AnimatePresence>
        {selectedNode && (
          <motion.div 
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-16 bottom-0 w-80 md:w-96 bg-[#111] border-l border-[#222] z-20 p-8 flex flex-col shadow-2xl"
          >
            <div className="flex justify-between items-start mb-6">
              <span className="text-[10px] text-[#4E88FF] font-bold uppercase tracking-widest leading-tight block">Phase Info</span>
              <button onClick={() => setSelectedNode(null)} className="text-[#888] hover:text-white font-black">✕</button>
            </div>
            
            <h2 className="font-display text-4xl font-black uppercase tracking-tighter text-[#F5F5F5] mb-4 leading-none">{selectedNode.label}</h2>
            <p className="text-[#888] font-medium leading-relaxed mb-8">{selectedNode.desc}</p>
            
            <div className="bg-[#050505] border border-[#222] p-6 mb-8">
              <div className="flex justify-between border-b border-[#222] pb-4 mb-4 text-[10px] uppercase font-bold tracking-widest text-[#888]">
                 <span>Duration</span>
                 <span className="text-white">{selectedNode.duration}</span>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                 <span className="text-[10px] uppercase font-bold tracking-widest text-[#888]">Stakeholders</span>
                 <div className="flex flex-wrap gap-2">
                   {selectedNode.stakeholders.map((s: string) => (
                      <span key={s} className="px-2 py-1 border border-[#333] text-[9px] uppercase tracking-widest text-[#F5F5F5] bg-[#111]">{s}</span>
                   ))}
                 </div>
              </div>
            </div>

            <Button className="mt-auto w-full" onClick={() => openWidget(`Can you provide more details about the ${selectedNode.label} phase?`)}>
              Ask AI about this process
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
