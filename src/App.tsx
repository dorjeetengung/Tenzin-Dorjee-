/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, BookOpen, Scroll, MessageSquare, Loader2, RefreshCw, Info } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { chatWithAI, type Message } from './services/geminiService';
import { cn } from './lib/utils';

const CATEGORIES = [
  { id: 'pharchin', name: 'ཕར་ཕྱིན་།', fullName: 'ཤེས་རབ་ཀྱི་ཕ་རོལ་ཏུ་ཕྱིན་པ།', color: 'bg-red-800' },
  { id: 'uma', name: 'དབུ་མ།', fullName: 'དབུ་མ་འཇུག་པ།', color: 'bg-orange-800' },
  { id: 'tsema', name: 'ཚད་མ།', fullName: 'ཚད་མ་རྣམ་འགྲེལ།', color: 'bg-yellow-700' },
  { id: 'dulwa', name: 'འདུལ་བ།', fullName: 'འདུལ་བ་མདོ་རྩ་བ།', color: 'bg-amber-800' },
  { id: 'dzod', name: 'མཛོད།', fullName: 'ཆོས་མངོན་པ་མཛོད།', color: 'bg-stone-800' },
];

const STARTER_PROMPTS = [
  "ཕར་ཕྱིན་སྐབས་དང་པོའི་མ་ཚང་བ་མེད་པའི་རྒྱུ་ལ་བགྲོ་གླེང་གནང་རོགས།",
  "དབུ་མ་རྩ་བ་ཤེས་རབ་ཀྱི་རྟེན་འབྲེལ་གྱི་དོན་གསལ་བཤད་གནང་རོགས།",
  "ཚད་མ་རྣམ་འགྲེལ་གྱི་ཚད་མའི་མཚན་ཉིད་སྐོར་བགྲོ་གླེང་གནང་རོགས།",
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: text };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chatWithAI(newMessages);
      setMessages(prev => [...prev, { role: 'model', content: response || 'དགོངས་དག་ཞུ་རྒྱུ། ལན་འདེབས་བྱེད་མ་ཐུབ།' }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', content: 'འཕྲུལ་ཆས་ལ་སྐྱོན་ཞིག་བྱུང་སོང་། ཡང་བསྐྱར་གཏོང་རོགས།' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([]);
    setCurrentCategory(null);
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto bg-parchment shadow-2xl border-x border-monastery-red/10">
      {/* Header */}
      <header className="bg-monastery-red text-white p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Scroll size={80} />
        </div>
        <div className="relative z-10 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-1">
              གདན་གསུམ་ཆོས་རའི་རིག་ནུས་བགྲོ་གླེང་།
            </h1>
            <p className="text-monastery-gold/80 text-sm italic">
              གཞུང་ཆེན་བཀའ་པོད་ལྔའི་དཔྱད་པ་དོགས་དཔྱོད་བྱེད་སའི་རིག་ནུས་འཕྲུལ་ཆས།
            </p>
          </div>
          <button 
            onClick={resetChat}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
            title="བསྐྱར་དུ་བཟོ་བ།"
          >
            <RefreshCw size={24} />
          </button>
        </div>
      </header>

      {/* Category Navigation */}
      <div className="flex bg-monastery-red/5 border-b border-monastery-red/20 overflow-x-auto p-2 gap-2 scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              setCurrentCategory(cat.id);
              handleSend(`${cat.fullName} སྐོར་ལ་བགྲོ་གླེང་གནང་རོགས།`);
            }}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 whitespace-nowrap",
              currentCategory === cat.id 
                ? `${cat.color} text-white ring-2 ring-monastery-gold shadow-lg` 
                : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
            )}
          >
            <BookOpen size={16} />
            {cat.name}
          </button>
        ))}
      </div>

      {/* Chat Area */}
      <main 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 bg-[url('https://www.transparenttextures.com/patterns/papyros.png')]"
      >
        <AnimatePresence>
          {messages.length === 0 && !isLoading && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12 px-6"
            >
              <div className="bg-monastery-red/10 rounded-2xl p-8 max-w-lg mx-auto border border-monastery-red/20">
                <MessageSquare className="mx-auto text-monastery-red mb-4" size={48} />
                <h2 className="text-2xl font-bold text-slate-800 mb-4">དགའ་བསུ་ཞུ་རྒྱུ།</h2>
                <p className="text-slate-600 mb-8">
                  འདིར་གཞུང་ཆེན་བཀའ་པོད་ལྔའི་སྐོར་ལ་དྲི་བ་དྲིས་ལན་དང་བགྲོ་གླེང་གནང་ཆོག འོག་གི་དཔེ་མཚོན་ལ་གཟིགས་ནས་འགོ་འཛུགས་གནང་རོགས།
                </p>
                <div className="grid gap-3">
                  {STARTER_PROMPTS.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(prompt)}
                      className="text-left p-3 rounded-xl bg-white border border-slate-200 hover:border-monastery-red transition-all shadow-sm text-sm group flex items-start gap-3"
                    >
                      <span className="text-monastery-red opacity-0 group-hover:opacity-100 transition-opacity mt-1">➜</span>
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {messages.map((msg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={cn(
                "flex w-full mb-4",
                msg.role === 'user' ? "justify-end" : "justify-start"
              )}
            >
              <div className={cn(
                "max-w-[85%] rounded-2xl px-5 py-4 shadow-md leading-relaxed",
                msg.role === 'user' 
                  ? "bg-monastery-red text-white rounded-tr-none" 
                  : "bg-white text-slate-800 rounded-tl-none border border-monastery-red/10"
              )}>
                <div className="markdown-body">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
          ))}

          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="flex justify-start mb-4"
            >
              <div className="bg-white border border-monastery-red/10 rounded-2xl px-5 py-4 flex items-center gap-3">
                <Loader2 className="animate-spin text-monastery-red" size={20} />
                <span className="text-slate-500 italic text-sm">དགོངས་པ་བཞེས་བཞིན་པ་...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Input Area */}
      <footer className="p-4 bg-white border-t border-monastery-red/20 shadow-[0_-4px_10px_rgba(0,0,0,0.02)]">
        <div className="flex gap-3 items-end">
          <div className="flex-1 relative group">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="འདིར་དྲི་བ་བྲིས་རོགས..."
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-monastery-red/30 focus:border-monastery-red transition-all resize-none min-h-[56px] max-h-32"
              rows={1}
            />
            <div className="absolute top-3 left-4 pointer-events-none opacity-0 group-focus-within:opacity-10 transition-opacity">
              <Scroll size={20} />
            </div>
          </div>
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className={cn(
              "p-4 rounded-full transition-all shadow-lg",
              !input.trim() || isLoading 
                ? "bg-slate-200 text-slate-400 cursor-not-allowed" 
                : "bg-monastery-red text-white hover:bg-red-800 active:scale-95"
            )}
          >
            <Send size={24} />
          </button>
        </div>
        <div className="mt-4 flex items-center justify-center gap-4 text-[10px] text-slate-400 font-medium tracking-widest uppercase">
          <div className="flex items-center gap-1">
            <Info size={10} />
            <span>གུང་བསྟན་རིག་ནུས་བགྲོ་གླེང་།</span>
          </div>
          <div className="h-1 w-1 bg-slate-300 rounded-full" />
          <span>gungten.blogspot.com</span>
        </div>
      </footer>
    </div>
  );
}
