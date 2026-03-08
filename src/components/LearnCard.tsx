import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowRight, 
  ArrowLeft,
  Volume2,
  Play
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Word } from '../types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LearnCardProps {
  words: Word[];
  onFinish: () => void;
  isVisualDnd: boolean;
}

export const LearnCard: React.FC<LearnCardProps> = ({
  words,
  onFinish,
  isVisualDnd
}) => {
  const [index, setIndex] = useState(0);
  const currentWord = words[index];

  const speak = (text: string) => {
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  // Auto-pronounce when word changes
  useEffect(() => {
    if (currentWord) {
      speak(currentWord.english);
    }
    
    // Cleanup: stop speech when component unmounts or word changes
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [index, currentWord]);

  const next = () => {
    if (index < words.length - 1) setIndex(index + 1);
    else onFinish();
  };

  const prev = () => {
    if (index > 0) setIndex(index - 1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "modern-card p-10 md:p-16 text-center relative min-h-[500px] flex flex-col justify-center",
        isVisualDnd ? "border-transparent shadow-none bg-transparent" : "bg-white"
      )}
    >
      <div className="absolute top-8 left-1/2 -translate-x-1/2 flex gap-2">
        {words.map((_, i) => (
          <div 
            key={i} 
            className={cn(
              "w-2 h-2 rounded-full transition-all duration-300",
              i === index ? "w-8 bg-slate-900" : "bg-slate-200"
            )} 
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="space-y-12"
        >
          <div className="space-y-6">
            <h2 className="text-5xl md:text-7xl font-display font-black tracking-tight text-slate-900">
              {currentWord.english}
            </h2>
            <button
              onClick={() => speak(currentWord.english)}
              className="p-4 bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all"
            >
              <Volume2 size={32} />
            </button>
          </div>

          <div className="h-px w-12 bg-slate-100 mx-auto" />

          <h3 className="text-3xl md:text-4xl font-bold text-slate-500">
            {currentWord.chinese}
          </h3>
        </motion.div>
      </AnimatePresence>

      <div className="absolute bottom-12 left-12 right-12 flex justify-between items-center">
        <button
          onClick={prev}
          disabled={index === 0}
          className="p-4 rounded-2xl border border-slate-100 text-slate-400 hover:text-slate-900 hover:border-slate-900 disabled:opacity-0 transition-all"
        >
          <ArrowLeft size={24} />
        </button>

        <button
          onClick={next}
          className="flex items-center gap-4 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
        >
          {index === words.length - 1 ? '开始测试' : '下一个'}
          <ArrowRight size={20} />
        </button>
      </div>
    </motion.div>
  );
};
