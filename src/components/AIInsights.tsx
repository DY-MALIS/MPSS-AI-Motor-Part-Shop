/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { Send, BrainCircuit, Sparkles, AlertCircle, TrendingUp } from 'lucide-react';
import { queryInventory } from '../services/geminiService';

export default function AIInsights() {
  const [messages, setMessages] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsTyping(true);

    // Fetch context (simulated inventory summary)
    const context = "Inventory has 50 Engine parts (avg low), 20 Brake pads (urgent reorder), 100 Spark plugs (healthy). High sales in Rainy season for wipers.";
    
    const aiResponse = await queryInventory(userMsg, context);
    setMessages(prev => [...prev, { role: 'ai', text: aiResponse || "Analysis failed." }]);
    setIsTyping(false);
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-160px)] flex flex-col gap-6">
      <div className="flex-1 bg-[#16191e] border border-slate-800 rounded-3xl flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-600/10 rounded-xl flex items-center justify-center border border-orange-500/20">
              <BrainCircuit className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <h3 className="font-bold text-white leading-none">Smart Assistant</h3>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Predictive Analytics Mode</p>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold border border-emerald-500/20">Vison Active</div>
            <div className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-[10px] font-bold border border-blue-500/20">JIT Connected</div>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6 custom-scrollbar" ref={scrollRef}>
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-50 px-12">
               <Sparkles className="w-12 h-12 text-orange-500 mb-4 opacity-30" />
               <p className="text-sm font-medium text-slate-400">Ask about sales trends, low stock items, or seasonal forecasts.</p>
               <div className="mt-8 grid grid-cols-2 gap-2 w-full max-w-md">
                 {["Low stock parts?", "Sales vs Last Week", "Seasonal trends?", "Best sellers"].map(q => (
                   <button 
                    key={q} 
                    onClick={() => setInput(q)}
                    className="text-[10px] bg-slate-900 border border-slate-800 p-2 rounded-lg hover:border-orange-500 transition-colors"
                   >
                     {q}
                   </button>
                 ))}
               </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                m.role === 'user' 
                  ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/10 rounded-tr-none' 
                  : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'
              }`}>
                {m.text}
              </div>
            </div>
          ))}
          {isTyping && (
             <div className="flex justify-start">
               <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl rounded-tl-none flex gap-1">
                 <div className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
                 <div className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
                 <div className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce" />
               </div>
             </div>
          )}
        </div>

        <div className="p-4 bg-slate-900/50 border-t border-slate-800">
          <div className="relative group">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Query your inventory data..."
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 pl-6 pr-16 text-sm focus:outline-none focus:border-orange-500 transition-all"
            />
            <button 
              onClick={handleSend}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center text-white hover:bg-orange-500 transition-all shadow-lg shadow-orange-900/20"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[10px] text-center text-slate-600 mt-2">MPSS+ AI may make mistakes. Verify critical inventory data.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
         <div className="bg-orange-600/5 border border-orange-500/20 p-6 rounded-2xl flex items-start gap-4">
           <AlertCircle className="w-6 h-6 text-orange-500 shrink-0" />
           <div>
             <h4 className="text-sm font-bold text-white mb-1">Stock Alert</h4>
             <p className="text-xs text-slate-400">Brake pads (SKU-X1) are below JIT threshold. procurement should start today.</p>
           </div>
         </div>
         <div className="bg-blue-600/5 border border-blue-500/20 p-6 rounded-2xl flex items-start gap-4">
           <TrendingUp className="w-6 h-6 text-blue-500 shrink-0" />
           <div>
             <h4 className="text-sm font-bold text-white mb-1">Growth Opportunity</h4>
             <p className="text-xs text-slate-400">Suspension parts sales increased 20% this month. Consider bulk ordering.</p>
           </div>
         </div>
      </div>
    </div>
  );
}
