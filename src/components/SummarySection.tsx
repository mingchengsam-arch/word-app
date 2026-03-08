import React from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  RotateCcw, 
  Plus, 
  ChevronRight,
  Loader2
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SummarySectionProps {
  correctCount: number;
  incorrectCount: number;
  aiAdvice: string;
  isGeneratingAdvice: boolean;
  currentGroupIndex: number;
  groups: any[][];
  startGroupQuiz: (idx: number) => void;
  setAppState: (state: any) => void;
  isVisualDnd: boolean;
}

export const SummarySection: React.FC<SummarySectionProps> = ({
  correctCount,
  incorrectCount,
  aiAdvice,
  isGeneratingAdvice,
  currentGroupIndex,
  groups,
  startGroupQuiz,
  setAppState,
  isVisualDnd
}) => {
  return (
    <motion.div
      key="summary"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "modern-card p-8 md:p-16 text-center relative",
        isVisualDnd ? "border-transparent shadow-none bg-transparent" : "bg-white"
      )}
    >
      <div className={cn(
        "w-16 h-16 md:w-24 md:h-24 rounded-2xl md:rounded-[2rem] flex items-center justify-center mx-auto mb-6 md:mb-12 shadow-xl",
        isVisualDnd ? "bg-slate-100 text-emerald-500 shadow-none rounded-none" : "bg-emerald-50 text-emerald-600 shadow-emerald-50"
      )}>
        <CheckCircle2 size={32} />
      </div>
      <h2 className={cn(
        "text-3xl md:text-5xl font-display font-black mb-4 md:mb-6 tracking-tight",
        isVisualDnd ? "text-slate-900" : "text-slate-900"
      )}>本组完成！</h2>
      
      <div className="flex items-center justify-center gap-6 mb-8">
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">正确</span>
          <span className={cn(
            "text-2xl font-display font-black",
            isVisualDnd ? "text-emerald-500" : "text-emerald-500"
          )}>{correctCount}</span>
        </div>
        <div className={cn("w-px h-8", isVisualDnd ? "bg-slate-200" : "bg-slate-100")} />
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">错误</span>
          <span className={cn(
            "text-2xl font-display font-black",
            isVisualDnd ? "text-rose-500" : "text-rose-500"
          )}>{incorrectCount}</span>
        </div>
      </div>

      {!isVisualDnd && (
        <div className="max-w-md mx-auto mb-12 md:mb-16 p-6 bg-slate-50/50 rounded-3xl border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-slate-900" />
          {isGeneratingAdvice ? (
            <div className="flex items-center justify-center gap-3 py-2">
              <Loader2 className="animate-spin text-slate-300" size={16} />
              <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">AI 正在分析表现...</span>
            </div>
          ) : (
            <p className="text-slate-600 text-sm md:text-base leading-relaxed italic">
              “{aiAdvice}”
            </p>
          )}
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
        {currentGroupIndex < groups.length - 1 ? (
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => startGroupQuiz(currentGroupIndex + 1)}
            className={cn(
              "p-6 md:p-8 transition-all flex flex-col items-center gap-3 md:gap-4 group",
              isVisualDnd 
                ? "bg-transparent border-2 border-slate-900 rounded-none shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px]" 
                : "bg-white border border-slate-100 rounded-2xl md:rounded-3xl hover:border-slate-900 hover:shadow-xl hover:shadow-slate-100"
            )}
          >
            <ChevronRight className={cn("transition-colors", isVisualDnd ? "text-slate-900" : "text-slate-300 group-hover:text-slate-900")} size={20} />
            <span className="font-black text-slate-900 uppercase tracking-widest text-[10px]">下一组</span>
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setAppState('INPUT')}
            className={cn(
              "p-6 md:p-8 transition-all flex flex-col items-center gap-3 md:gap-4 group",
              isVisualDnd 
                ? "bg-transparent border-2 border-slate-900 rounded-none shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px]" 
                : "bg-white border border-slate-100 rounded-2xl md:rounded-3xl hover:border-slate-900 hover:shadow-xl hover:shadow-slate-100"
            )}
          >
            <Plus className={cn("transition-colors", isVisualDnd ? "text-slate-900" : "text-slate-300 group-hover:text-slate-900")} size={20} />
            <span className="font-black text-slate-900 uppercase tracking-widest text-[10px]">新词单</span>
          </motion.button>
        )}

        <motion.button
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => startGroupQuiz(currentGroupIndex)}
          className={cn(
            "p-6 md:p-8 transition-all flex flex-col items-center gap-3 md:gap-4",
            isVisualDnd 
              ? "bg-slate-900 text-white rounded-none shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px]" 
              : "bg-slate-900 text-white rounded-2xl md:rounded-3xl hover:bg-slate-800 shadow-xl shadow-slate-200"
          )}
        >
          <RotateCcw size={20} />
          <span className="font-black uppercase tracking-widest text-[10px]">重复本组 (Enter)</span>
        </motion.button>
      </div>
    </motion.div>
  );
};
