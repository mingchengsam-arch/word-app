import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  Loader2,
  Volume2
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Word, QuizMode } from '../types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface QuizCardProps {
  currentWord: Word;
  quizMode: QuizMode;
  userAnswer: string;
  setUserAnswer: (ans: string) => void;
  showResult: boolean;
  isVerifying: boolean;
  feedback: { isCorrect: boolean; message: string; standard: string } | null;
  handleSubmitAnswer: (e?: React.FormEvent) => void;
  handleNextWord: () => void;
  isVisualDnd: boolean;
}

export const QuizCard: React.FC<QuizCardProps> = ({
  currentWord,
  quizMode,
  userAnswer,
  setUserAnswer,
  showResult,
  isVerifying,
  feedback,
  handleSubmitAnswer,
  handleNextWord,
  isVisualDnd
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!showResult && !isVerifying) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [showResult, isVerifying, currentWord]);

  const speak = (text: string) => {
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="w-full">
      <div className={cn(
        "modern-card text-center relative p-10 md:p-16 min-h-[500px] flex flex-col justify-center overflow-hidden",
        isVisualDnd ? "border-transparent shadow-none bg-transparent" : "bg-white"
      )}>
        <AnimatePresence mode="wait">
          {!showResult ? (
            <motion.div
              key="question"
              initial={{ opacity: 0, x: 0 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100, filter: 'blur(10px)' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <div className="flex items-center justify-center gap-4 mb-12">
                <div className={cn("h-px w-8", isVisualDnd ? "bg-slate-200" : "bg-slate-100")} />
                <span className={cn(
                  "text-[10px] font-black uppercase tracking-[0.3em]",
                  isVisualDnd ? "text-slate-300" : "text-slate-400"
                )}>
                  {quizMode === 'EN_TO_CN' ? '英译汉' : '汉译英'}
                </span>
                <div className={cn("h-px w-8", isVisualDnd ? "bg-slate-200" : "bg-slate-100")} />
              </div>
              
              <div className="h-24 md:h-32 mb-12 md:mb-20 flex flex-col items-center justify-center gap-6">
                <h3 className={cn(
                  "font-display font-black tracking-tight text-5xl md:text-7xl leading-tight",
                  isVisualDnd ? "text-slate-900" : "text-slate-900"
                )}>
                  {quizMode === 'EN_TO_CN' ? currentWord.english : currentWord.chinese}
                </h3>
                {quizMode === 'EN_TO_CN' && (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => speak(currentWord.english)}
                    className="p-3 bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all"
                  >
                    <Volume2 size={24} />
                  </motion.button>
                )}
              </div>

              <form onSubmit={handleSubmitAnswer} className="relative max-w-md mx-auto">
                <input
                  ref={inputRef}
                  autoFocus
                  type="text"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  disabled={isVerifying}
                  placeholder={isVerifying ? "判读中..." : (quizMode === 'EN_TO_CN' ? "输入中文释义..." : "Type English word...")}
                  className={cn(
                    "w-full px-4 py-4 text-center text-xl md:text-2xl font-bold outline-none transition-all rounded-t-2xl",
                    isVisualDnd 
                      ? "bg-transparent border-b-2 border-slate-900 text-slate-900 placeholder:text-slate-200 rounded-none" 
                      : "bg-slate-50/30 border-b-2 border-slate-100 text-slate-900 placeholder:text-slate-200 focus:border-slate-900 focus:bg-slate-50",
                    isVerifying && "animate-pulse"
                  )}
                />
                <motion.button 
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isVerifying}
                  className="mt-8 w-full py-5 bg-slate-900 text-white rounded-2xl shadow-xl shadow-slate-100 hover:bg-slate-800 disabled:bg-slate-100 transition-all text-xs font-black uppercase tracking-[0.3em]"
                >
                  {isVerifying ? <Loader2 className="animate-spin mx-auto" size={20} /> : '提交回答'}
                </motion.button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, x: 100, filter: 'blur(10px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 100 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="w-full space-y-8"
            >
              <div className="flex flex-col items-center gap-8">
                <div className={cn(
                  "inline-flex items-center gap-3 px-10 py-4 rounded-full text-sm font-black uppercase tracking-[0.2em] shadow-lg",
                  feedback?.isCorrect ? "bg-emerald-500 text-white shadow-emerald-100" : "bg-rose-500 text-white shadow-rose-100"
                )}>
                  {feedback?.isCorrect ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                  {feedback?.message}
                </div>

                {quizMode !== 'EN_TO_CN' && (
                  <div className="flex flex-col items-center gap-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">原词</span>
                    <h4 className="font-display font-black text-3xl md:text-4xl text-slate-900">
                      {currentWord.chinese}
                    </h4>
                  </div>
                )}
                
                <div className="w-full max-w-lg">
                  <div className="px-10 py-8 bg-white border-2 border-blue-100 rounded-[3rem] text-slate-900 font-display font-black text-2xl md:text-4xl tracking-tight leading-tight shadow-[0_20px_50px_rgba(59,130,246,0.12)] relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative z-10 flex flex-col items-center gap-4">
                      <span className="opacity-40 font-medium text-lg md:text-xl block mb-2">标准释义</span>
                      <div className="flex items-center gap-4">
                        <span className="text-glow">
                          {quizMode === 'EN_TO_CN' ? `${currentWord.english} : ${feedback?.standard}` : feedback?.standard}
                        </span>
                        <button
                          onClick={() => speak(currentWord.english)}
                          className="p-2 hover:bg-blue-50 rounded-full transition-colors text-blue-500"
                        >
                          <Volume2 size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2 opacity-50">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">你的回答</span>
                  <span className="font-bold text-xl line-through decoration-rose-500/30">{userAnswer}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Corner Action */}
      <AnimatePresence>
        {showResult && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 50 }}
            whileHover={{ scale: 1.05, x: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleNextWord}
            className={cn(
              "fixed bottom-10 right-10 z-50 flex items-center transition-all uppercase group",
              isVisualDnd 
                ? "w-12 h-12 bg-slate-900 hover:bg-black text-white rounded-none justify-center shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:shadow-[0px_0px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[4px] hover:translate-y-[4px]" 
                : "gap-5 pl-10 pr-6 py-5 bg-slate-900 text-white rounded-full font-black text-xs tracking-[0.3em] shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
            )}
          >
            {!isVisualDnd && (
              <>
                <span className="hidden md:inline">继续下一个 (Enter)</span>
                <span className="md:hidden">继续</span>
              </>
            )}
            <div className={cn(
              "flex items-center justify-center transition-colors",
              isVisualDnd ? "" : "w-10 h-10 bg-white/10 rounded-full group-hover:bg-white/20"
            )}>
              <ArrowRight size={isVisualDnd ? 24 : 20} />
            </div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
