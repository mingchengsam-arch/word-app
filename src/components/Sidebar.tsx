import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  History, 
  X, 
  Trash2, 
  Plus, 
  Download, 
  Pencil,
  RotateCcw,
  Aperture,
  Square
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { HistoryItem, SystemMode } from '../types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  history: HistoryItem[];
  currentHistoryId: string | null;
  loadHistoryItem: (item: HistoryItem) => void;
  deleteHistoryItem: (id: string, e: React.MouseEvent) => void;
  renameHistoryItem: (id: string, newName: string) => void;
  handleExportData: () => void;
  handleClearHistory: () => void;
  setAppState: (state: any) => void;
  setCurrentHistoryId: (id: string | null) => void;
  setWords: (words: any[]) => void;
  setRawInput: (input: string) => void;
  systemMode: SystemMode;
  setSystemMode: (mode: SystemMode) => void;
  isDndMode: boolean;
  setIsDndMode: (dnd: boolean) => void;
  groups: any[][];
  currentGroupIndex: number;
  startGroupQuiz: (idx: number) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  setIsOpen,
  history,
  currentHistoryId,
  loadHistoryItem,
  deleteHistoryItem,
  renameHistoryItem,
  handleExportData,
  handleClearHistory,
  setAppState,
  setCurrentHistoryId,
  setWords,
  setRawInput,
  systemMode,
  setSystemMode,
  isDndMode,
  setIsDndMode,
  groups,
  currentGroupIndex,
  startGroupQuiz
}) => {
  const [editingHistoryId, setEditingHistoryId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-slate-900/10 backdrop-blur-[8px] z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ 
          x: isOpen ? 0 : -320,
          width: isOpen ? 320 : 0
        }}
        className={cn(
          "fixed lg:relative inset-y-0 left-0 h-screen bg-white border-r border-slate-100 z-50 flex flex-col shadow-2xl lg:shadow-none overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        )}
      >
        <div className="p-8 border-b border-slate-50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-slate-200">
              <History size={18} />
            </div>
            <h2 className="font-display font-bold text-slate-900 tracking-tight text-xl">学习记录</h2>
          </div>
          <button 
            onClick={() => {
              setIsDndMode(!isDndMode);
              setIsOpen(false);
            }}
            className={cn(
              "p-2.5 rounded-xl border-2 transition-all group flex items-center justify-center",
              isDndMode 
                ? "border-slate-900 bg-slate-900 text-white shadow-lg shadow-slate-200" 
                : "border-slate-100 text-slate-400 hover:border-slate-900 hover:text-slate-900"
            )}
            title={isDndMode ? "退出免打扰" : "进入免打扰"}
          >
            {isDndMode ? <Aperture size={18} strokeWidth={2.5} /> : <Square size={18} strokeWidth={2.5} />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-12">
          {/* Group Selection */}
          {groups.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-6 px-2">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">当前分组</span>
                <div className="h-px flex-1 bg-slate-100" />
              </div>
              <div className="grid grid-cols-4 gap-3 px-2">
                {groups.map((_, idx) => (
                  <motion.button
                    key={idx}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => startGroupQuiz(idx)}
                    className={cn(
                      "h-12 rounded-2xl font-display font-bold text-sm transition-all border flex items-center justify-center shadow-sm",
                      currentGroupIndex === idx 
                        ? "bg-slate-900 border-slate-900 text-white shadow-lg shadow-slate-200" 
                        : "bg-white border-slate-100 text-slate-400 hover:border-slate-900 hover:text-slate-900"
                    )}
                  >
                    {idx + 1}
                  </motion.button>
                ))}
              </div>
            </section>
          )}

          {/* History List */}
          <section>
            <div className="flex items-center gap-3 mb-6 px-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">历史词单</span>
              <div className="h-px flex-1 bg-slate-100" />
            </div>
            <div className="space-y-4 px-2">
              {history.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-slate-300 text-xs font-medium italic">暂无记录</p>
                </div>
              ) : (
                history.map((item) => (
                  <motion.div
                    key={item.id}
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => loadHistoryItem(item)}
                    className={cn(
                      "group relative p-5 rounded-[1.5rem] border transition-all shadow-sm hover:shadow-md",
                      currentHistoryId === item.id 
                        ? "border-blue-100 bg-blue-50/30" 
                        : "border-slate-100 hover:border-slate-200 hover:bg-slate-50/50"
                    )}
                  >
                    <div className="flex flex-col gap-2 pr-8">
                      {editingHistoryId === item.id ? (
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <input
                            autoFocus
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                renameHistoryItem(item.id, editingName);
                                setEditingHistoryId(null);
                              }
                              if (e.key === 'Escape') setEditingHistoryId(null);
                            }}
                            onBlur={() => {
                              renameHistoryItem(item.id, editingName);
                              setEditingHistoryId(null);
                            }}
                            className="text-sm font-bold text-slate-800 bg-white border border-blue-200 rounded-xl px-3 py-1.5 w-full focus:outline-none focus:ring-4 focus:ring-blue-100"
                          />
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 group/title">
                          <span className="text-sm font-bold text-slate-800 truncate">
                            {item.name || `${item.words[0]?.english}...`}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingHistoryId(item.id);
                              setEditingName(item.name || item.words[0]?.english || '');
                            }}
                            className="p-1 text-slate-300 hover:text-blue-500 opacity-0 group-hover/title:opacity-100 transition-all"
                          >
                            <Pencil size={12} />
                          </button>
                        </div>
                      )}
                      <div className="flex items-center gap-3">
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[9px] font-bold uppercase",
                          item.systemMode === 'AI' ? "bg-blue-50 text-blue-500" : "bg-slate-100 text-slate-500"
                        )}>
                          {item.systemMode === 'AI' ? 'AI' : '标准'}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[9px] text-slate-500 font-bold uppercase">
                          {item.words.length} 词
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.2, color: '#f43f5e' }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => deleteHistoryItem(item.id, e)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-slate-200 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={16} />
                    </motion.button>
                  </motion.div>
                ))
              )}
            </div>
          </section>
        </div>

        <div className="p-8 border-t border-slate-50 shrink-0 bg-white">
          <motion.button 
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setAppState('INPUT');
              setCurrentHistoryId(null);
              setWords([]);
              setRawInput('');
              setIsOpen(false);
            }}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-100"
          >
            <Plus size={18} />
            新建词单
          </motion.button>

          <div className="mt-6 flex gap-2">
            <button
              onClick={handleExportData}
              className="flex-1 p-3 rounded-xl border border-slate-100 text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all flex items-center justify-center gap-2 text-xs font-bold"
            >
              <Download size={14} />
              导出
            </button>
            <button
              onClick={handleClearHistory}
              className="flex-1 p-3 rounded-xl border border-slate-100 text-rose-400 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all flex items-center justify-center gap-2 text-xs font-bold"
            >
              <Trash2 size={14} />
              清空
            </button>
          </div>

          <div className="mt-4">
            <button
              onClick={() => {
                setAppState('START_SELECTION');
                setIsOpen(false);
              }}
              className="w-full p-3 rounded-xl border border-slate-100 text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-all flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest"
            >
              <RotateCcw size={12} />
              切换模式 ({systemMode === 'AI' ? 'AI' : '标准'})
            </button>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={() => setIsOpen(false)}
              className="w-12 h-12 bg-white border-2 border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center group shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:shadow-[0px_0px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[4px] hover:translate-y-[4px]"
              title="关闭侧边栏"
            >
              <X size={20} strokeWidth={3} />
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
};
