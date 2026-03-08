import React from 'react';
import { motion } from 'motion/react';
import { 
  Languages, 
  ArrowRight, 
  RotateCcw
} from 'lucide-react';
import { QuizMode } from '../types';

interface ModeSelectionProps {
  startQuizWithMode: (mode: QuizMode) => void;
  setAppState: (state: any) => void;
}

export const ModeSelection: React.FC<ModeSelectionProps> = ({
  startQuizWithMode,
  setAppState
}) => {
  return (
    <motion.div
      key="mode-selection"
      initial={{ opacity: 0, x: 20, filter: 'blur(10px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
      className="modern-card p-8 md:p-12 text-center relative"
    >
      <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-50 text-slate-900 rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto mb-6 md:mb-10 shadow-inner">
        <Languages size={28} />
      </div>
      <h2 className="text-2xl md:text-4xl font-display font-black mb-2 md:mb-4 text-slate-900 tracking-tight">选择练习模式</h2>
      <p className="text-slate-500 mb-8 md:mb-12 text-sm md:text-lg">单词已准备就绪，请选择您的挑战方式。</p>
      
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1, delayChildren: 0.2 }
          }
        }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8"
      >
        <motion.button
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 }
          }}
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => startQuizWithMode('EN_TO_CN')}
          className="group p-6 md:p-10 bg-white border border-slate-100 rounded-2xl md:rounded-[2.5rem] hover:border-slate-900 hover:shadow-xl hover:shadow-slate-100 transition-all text-left relative overflow-hidden"
        >
          <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center mb-4 md:mb-8 group-hover:bg-slate-900 group-hover:text-white transition-all">
            <ArrowRight size={18} />
          </div>
          <h4 className="font-black text-lg md:text-2xl text-slate-900 mb-2">英译汉</h4>
          <p className="text-slate-400 text-xs md:text-sm font-medium">看英文单词，写中文意思</p>
        </motion.button>

        <motion.button
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 }
          }}
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => startQuizWithMode('CN_TO_EN')}
          className="group p-6 md:p-10 bg-white border border-slate-100 rounded-2xl md:rounded-[2.5rem] hover:border-slate-900 hover:shadow-xl hover:shadow-slate-100 transition-all text-left relative overflow-hidden"
        >
          <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center mb-4 md:mb-8 group-hover:bg-slate-900 group-hover:text-white transition-all">
            <ArrowRight size={18} />
          </div>
          <h4 className="font-black text-lg md:text-2xl text-slate-900 mb-2">汉译英</h4>
          <p className="text-slate-400 text-xs md:text-sm font-medium">看中文意思，写英文单词</p>
        </motion.button>
      </motion.div>

      <button
        onClick={() => setAppState('INPUT')}
        className="mt-8 md:mt-12 text-slate-400 hover:text-slate-900 text-[10px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 mx-auto transition-all"
      >
        <RotateCcw size={14} />
        重新输入词单
      </button>
    </motion.div>
  );
};
