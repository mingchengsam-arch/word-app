import React from 'react';
import { motion } from 'motion/react';
import { 
  ChevronRight, 
  Loader2,
  Sparkles,
  Square
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Difficulty, SystemMode } from '../types';
import { WORD_LIBRARY } from '../constants';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface InputSectionProps {
  rawInput: string;
  setRawInput: (input: string) => void;
  handleProcessInput: () => void;
  isLoading: boolean;
  isVisualDnd: boolean;
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
  systemMode: SystemMode;
}

export const InputSection: React.FC<InputSectionProps> = ({
  rawInput,
  setRawInput,
  handleProcessInput,
  isLoading,
  isVisualDnd,
  difficulty,
  setDifficulty,
  systemMode
}) => {
  return (
    <motion.div
      key="input"
      initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
      className={cn(
        "modern-card p-6 md:p-10 relative animate-float",
        isVisualDnd ? "border-transparent shadow-none bg-transparent" : "bg-white"
      )}
    >
      <div className="mb-6 md:mb-8">
        <h2 className={cn(
          "text-2xl md:text-4xl font-display font-black mb-2 tracking-tight",
          isVisualDnd ? "text-slate-900" : "text-slate-900"
        )}>输入单词列表</h2>
        <p className={cn(
          "text-sm md:text-base leading-relaxed",
          isVisualDnd ? "text-slate-400" : "text-slate-500"
        )}>
          输入英文单词或短语，AI 将为您匹配最精准的中文释义。
        </p>
      </div>
      
      <textarea
        value={rawInput}
        onChange={(e) => setRawInput(e.target.value)}
        placeholder="在这里输入单词，每行一个..."
        className={cn(
          "w-full h-48 md:h-64 p-6 rounded-2xl outline-none transition-all resize-none font-sans text-base md:text-lg mb-6 md:mb-8",
          isVisualDnd 
            ? "bg-transparent border-b-2 border-slate-900 text-slate-900 focus:border-slate-900 placeholder:text-slate-300 rounded-none px-0" 
            : "bg-slate-50/50 border border-slate-100 focus:border-slate-900 focus:bg-white text-slate-900 placeholder:text-slate-300"
        )}
      />
      
      <div className="flex flex-col md:flex-row gap-4 items-stretch">
        <motion.button
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleProcessInput}
          disabled={!rawInput.trim() || isLoading}
          className="flex-1 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 text-white font-black py-4 md:py-5 rounded-2xl shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-3 group tracking-widest uppercase text-xs"
        >
          {isLoading ? <Loader2 className="animate-spin" size={18} /> : '开始处理'}
          <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
        </motion.button>
        
        {!rawInput.trim() && (
          <div className="flex gap-2">
            <div className="flex bg-slate-50 rounded-2xl p-1 border border-slate-100">
              {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all",
                    difficulty === d 
                      ? "bg-white text-slate-900 shadow-sm" 
                      : "text-slate-400 hover:text-slate-600"
                  )}
                >
                  {d === 'EASY' ? '易' : d === 'MEDIUM' ? '中' : '难'}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                const allWords = WORD_LIBRARY[difficulty];
                const shuffled = [...allWords].sort(() => 0.5 - Math.random());
                const selected = shuffled.slice(0, 15);
                
                if (systemMode === 'STANDARD') {
                  setRawInput(selected.join('\n'));
                } else {
                  const aiFormatted = selected.map(w => w.replace(': ', ' - '));
                  setRawInput(aiFormatted.join('\n'));
                }
              }}
              className="px-6 py-4 md:py-5 bg-slate-50 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-2xl transition-all text-xs font-black uppercase tracking-widest"
            >
              加载示例
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};
