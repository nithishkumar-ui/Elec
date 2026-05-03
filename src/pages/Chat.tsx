import { useEffect, useState, useRef } from "react";
import { useAuth } from "../hooks/useAuth";
import { useAuthStore } from "../store/authStore";
import { useChatStore } from "../store/chatStore";
import { api } from "../lib/api";
import { useChat } from "../hooks/useChat";
import { MessageSquarePlus, Trash2 } from "lucide-react";
import { Button } from "../components/ui/Button";

function ChatMessageBubble({ role, content, isStreaming }: any) {
  const isUser = role === "user";
  return (
    <div className={`flex w-full mb-6 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && <div className="w-8 h-8 bg-[#222] font-black flex items-center justify-center text-white text-[10px] mr-3 mt-1 shrink-0">E</div>}
      <div className={`px-5 py-4 max-w-[85%] text-sm font-medium leading-relaxed border ${isUser ? "bg-[#222] border-[#333] text-white" : "bg-[#111] border-[#222] text-[#AAA]"}`}>
        {content}
        {isStreaming && !isUser && <span className="animate-blink ml-1 text-[#4E88FF] font-black">▋</span>}
      </div>
    </div>
  );
}

export default function Chat() {
  const { user, isAuthenticated, logout } = useAuth();
  const { conversations, activeConversationId, setConversations, setActiveConversation } = useChatStore();
  const { messages, setMessages, send, isStreaming, clearChat } = useChat({ conversationId: activeConversationId });
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAuthenticated) {
      api.chat.getConversations().then(setConversations).catch(console.error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (activeConversationId) {
      api.chat.getConversations().then(data => {
        setConversations(data);
        const conv = data.find(c => c.id === activeConversationId);
        if (conv) {
          setMessages(conv.messages || []);
        }
      }).catch(console.error);
    } else {
      clearChat();
    }
  }, [activeConversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  const handleNewChat = async () => {
    if (!isAuthenticated) return clearChat();
    try {
      const newConv = await api.chat.createConversation();
      setConversations([newConv, ...conversations]);
      setActiveConversation(newConv.id);
      clearChat();
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await api.chat.deleteConversation(id);
      setConversations(conversations.filter(c => c.id !== id));
      if (activeConversationId === id) {
        setActiveConversation(null);
        clearChat();
      }
    } catch(err) { console.error(err); }
  }

  return (
    <div className="flex h-screen pt-16 bg-[#050505] overflow-hidden">
      {/* Sidebar */}
      <div className="w-72 bg-[#111] border-r border-[#222] flex flex-col shrink-0">
        <div className="p-6 border-b border-[#222]">
          <Button className="w-full justify-start gap-2 h-12 text-[10px] uppercase tracking-widest font-black rounded-none border border-[#333] bg-transparent text-[#F5F5F5] hover:border-[#4E88FF]" onClick={handleNewChat}>
            <MessageSquarePlus size={16} /> NEW THREAD
          </Button>
        </div>
        
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
          {!isAuthenticated && (
            <button 
              onClick={(e) => { e.stopPropagation(); useAuthStore.getState().openLoginModal(); }}
              className="w-full p-4 text-[9px] uppercase tracking-widest font-bold text-[#666] text-center border border-[#222] bg-[#111] hover:bg-[#222] hover:text-white transition-colors"
            >
              Sign in to save
            </button>
          )}
          {conversations.map(c => (
            <div 
              key={c.id} 
              onClick={() => setActiveConversation(c.id)}
              className={`group flex items-center justify-between p-3 border cursor-pointer transition-colors ${activeConversationId === c.id ? "bg-[#222] border-[#4E88FF] text-white" : "border-[#222] text-[#888] hover:border-[#444] hover:text-[#F5F5F5]"}`}
            >
              <span className="text-[11px] font-bold tracking-wider uppercase truncate pr-2">{c.title}</span>
              <button onClick={(e) => handleDelete(e, c.id)} className="text-[#666] hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        {isAuthenticated && (
          <div className="p-6 border-t border-[#222] flex items-center justify-between">
             <div className="flex items-center gap-3 truncate">
                <div className="w-8 h-8 bg-[#222] flex items-center justify-center text-white text-[10px] font-black shrink-0">{user.display_name.substring(0,2)}</div>
                <div className="truncate">
                  <p className="text-[11px] font-black uppercase tracking-widest text-white truncate">{user.display_name}</p>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-[#666] truncate">{user.email}</p>
                </div>
             </div>
             <button onClick={logout} className="text-[9px] font-black tracking-widest uppercase text-red-500 hover:text-red-400 shrink-0 ml-2">OUT</button>
          </div>
        )}
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative">
        <div className="flex-1 overflow-y-auto px-6 py-6 md:px-20 lg:px-40 xl:px-60">
           {messages.length === 0 ? (
             <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-[#222] font-black flex items-center justify-center text-[#F5F5F5] text-2xl mb-8">E</div>
                <h2 className="font-display text-4xl font-black uppercase tracking-tighter text-white mb-4">Awaiting Input</h2>
                <p className="text-[#888] font-medium mb-12 max-w-md">Query the system regarding electoral processes, voting requirements, or political structures.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
                  {["How does the Electoral College work?", "What documents do I need to register?", "Explain ranked-choice voting", "When are the next local elections?"].map((q, i) => (
                    <button key={i} onClick={() => send(q)} className="p-5 border border-[#333] bg-[#111] text-[11px] uppercase tracking-widest font-bold text-[#AAA] text-left hover:text-white hover:border-[#4E88FF] transition-colors">
                      {q}
                    </button>
                  ))}
                </div>
             </div>
           ) : (
             <div className="max-w-3xl mx-auto pb-10">
                {messages.map((m, i) => (
                  <ChatMessageBubble key={i} role={m.role} content={m.content} isStreaming={isStreaming && i === messages.length - 1} />
                ))}
                <div ref={bottomRef} />
             </div>
           )}
        </div>

        {/* Input Area */}
        <div className="p-4 md:px-20 lg:px-40 xl:px-60 bg-[#050505] border-t border-[#222]">
          <div className="max-w-3xl mx-auto relative flex items-end">
            <span className="mb-4 mr-4 text-[#4E88FF] font-black block">{">>"}</span>
            <div className="relative flex-1">
              <textarea
                 value={input}
                 onChange={e => setInput(e.target.value)}
                 onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); setInput(""); } }}
                 placeholder="DESCRIBE YOUR INQUIRY..."
                 rows={1}
                 className="w-full bg-[#111] border border-[#333] pl-4 pr-16 py-4 text-[11px] font-bold tracking-widest text-[#FFF] placeholder-[#444] focus:outline-none focus:border-[#4E88FF] resize-none min-h-[50px] max-h-40 overflow-y-auto uppercase"
                 disabled={isStreaming}
              />
              <button 
                onClick={() => { send(input); setInput(""); }} 
                disabled={!input.trim() || isStreaming} 
                className="absolute right-3 bottom-0 top-0 my-auto h-10 w-10 text-[10px] bg-white text-black font-black uppercase tracking-widest flex items-center justify-center disabled:opacity-50 hover:bg-[#4E88FF] hover:text-white transition-colors"
                style={{ height: 'calc(100% - 16px)' }}
              >
                GO
              </button>
            </div>
          </div>
          <div className="flex justify-between items-center max-w-3xl mx-auto mt-6 text-[#666] text-[9px] uppercase tracking-tighter">
             <div><span className="block mb-1">Latency</span><span className="font-mono text-[#F5F5F5]">12.4 MS</span></div>
             <div className="text-center">Info may be imprecise. Verify data.</div>
             <div className="text-right"><span className="block mb-1">Status</span><span className="text-green-500 font-mono">OK</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
