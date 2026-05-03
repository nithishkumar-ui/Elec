import { useLocation } from "react-router-dom";
import { useChatStore } from "../../store/chatStore";
import { useAuthStore } from "../../store/authStore";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquare, X, Send } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useChat } from "../../hooks/useChat";
import { cn } from "../ui/Button";

function MessageBubble({ role, content, isStreaming }: any) {
  const isUser = role === "user";
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
      className={cn("flex", isUser ? "justify-end" : "justify-start gap-3 w-full")}
    >
      {!isUser && (
         <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs font-bold">G</div>
      )}
      <div className="max-w-[80%] flex flex-col">
        <div className={cn("px-4 py-2 text-sm", isUser ? "bg-gold-400 text-navy-900 rounded-2xl rounded-tr-sm" : "bg-slate-100 text-navy-900 rounded-2xl rounded-tl-sm")}>
          {content}
          {!isUser && isStreaming && <span className="animate-blink ml-1 text-navy-600">▋</span>}
        </div>
        {!isUser && <p className="text-[10px] text-muted mt-1 ml-1">Powered by Gemini</p>}
      </div>
    </motion.div>
  );
}

export default function FloatingChatWidget() {
  const location = useLocation();
  const { isWidgetOpen, widgetPrefill, closeWidget, toggleWidget } = useChatStore();
  const [input, setInput] = useState("");
  const { messages, send, isStreaming } = useChat({ phaseContext: widgetPrefill });
  const bottomRef = useRef<HTMLDivElement>(null);
  const { isAuthenticated, openLoginModal } = useAuthStore();

  useEffect(() => {
    if (isWidgetOpen && widgetPrefill && messages.length === 0) {
      send(widgetPrefill);
    }
  }, [isWidgetOpen, widgetPrefill]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  const handleToggle = () => {
    if (!isAuthenticated && !isWidgetOpen) {
      openLoginModal();
    }
    toggleWidget();
  };

  if (location.pathname === "/chat") return null;

  return (
    <>
      <button 
        onClick={handleToggle}
        className="fixed bottom-6 right-6 z-[60] w-14 h-14 rounded-full bg-gold-400 hover:bg-gold-300 shadow-glow flex items-center justify-center transition-colors"
      >
        <MessageSquare className="text-navy-900 w-6 h-6" />
      </button>

      <AnimatePresence>
        {isWidgetOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-[60] w-80 md:w-96 h-[500px] bg-navy-800 rounded-2xl shadow-2xl border border-white/10 flex flex-col overflow-hidden"
          >
            <div className="bg-navy-900 px-4 py-3 flex justify-between items-center border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs font-bold">G</div>
                <span className="text-sm font-semibold text-white">ElectIQ Assistant</span>
              </div>
              <button onClick={closeWidget} className="opacity-70 hover:opacity-100 text-white"><X size={18} /></button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
              {messages.length === 0 && (
                 <div className="text-center text-muted text-sm mt-4">Ask me anything about elections!</div>
              )}
              {messages.map((m, i) => (
                <MessageBubble key={i} role={m.role} content={m.content} isStreaming={isStreaming && i === messages.length - 1} />
              ))}
              <div ref={bottomRef} />
            </div>

            <div className="bg-navy-900 px-3 py-3 border-t border-white/10 flex gap-2">
              <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { send(input); setInput(""); } }}
                placeholder="Message Gemini..."
                className="flex-1 bg-navy-800 text-sm text-white rounded-xl px-4 py-2 border border-white/10 focus:outline-none focus:border-gold-400 transition-colors"
                disabled={isStreaming}
              />
              <button onClick={() => { send(input); setInput(""); }} disabled={!input.trim() || isStreaming} className="w-10 h-10 rounded-xl bg-gold-400 text-navy-900 flex items-center justify-center disabled:opacity-50">
                <Send size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
