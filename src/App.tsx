/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  CheckCircle2, 
  ArrowRight, 
  RotateCcw, 
  Languages,
  Menu,
  X,
  Plus,
  Loader2,
  Sparkles,
  Maximize2,
  Minimize2,
  Square
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { GoogleGenAI, Type } from "@google/genai";
import { WORD_LIBRARY } from './constants';
import { 
  type Word, 
  type HistoryItem, 
  type QuizMode, 
  type SystemMode, 
  type AppState, 
  type Difficulty 
} from './types';

// Components
import { Sidebar } from './components/Sidebar';
import { QuizCard } from './components/QuizCard';
import { InputSection } from './components/InputSection';
import { SummarySection } from './components/SummarySection';
import { ModeSelection } from './components/ModeSelection';
import { LearnCard } from './components/LearnCard';

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [systemMode, setSystemMode] = useState<SystemMode>('AI');
  const [difficulty, setDifficulty] = useState<Difficulty>('EASY');
  const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);
  const [editingHistoryId, setEditingHistoryId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [words, setWords] = useState<Word[]>([]);
  const [rawInput, setRawInput] = useState('');
  const [appState, setAppState] = useState<AppState>('START_SELECTION');
  const [currentGroupIndex, setCurrentGroupIndex] = useState(0);
  const [quizMode, setQuizMode] = useState<QuizMode>('EN_TO_CN');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDndMode, setIsDndMode] = useState(false);
  const isVisualDnd = isDndMode && !isSidebarOpen;
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Quiz states
  const [shuffledIndices, setShuffledIndices] = useState<number[]>([]);
  const [currentIndexInGroup, setCurrentIndexInGroup] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; message: string; standard: string } | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  // Performance tracking
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [aiAdvice, setAiAdvice] = useState('');
  const [isGeneratingAdvice, setIsGeneratingAdvice] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  // --- DEEP MEMORY: Persistence Logic ---
  const isFirstMount = useRef(true);

  // Load everything on mount
  useEffect(() => {
    const savedState = localStorage.getItem('vocab_app_full_state');
    if (savedState) {
      try {
        const state = JSON.parse(savedState);
        if (state.systemMode) setSystemMode(state.systemMode);
        if (state.difficulty) setDifficulty(state.difficulty);
        if (state.currentHistoryId) setCurrentHistoryId(state.currentHistoryId);
        if (state.words) setWords(state.words);
        if (state.appState) setAppState(state.appState);
        if (state.currentGroupIndex !== undefined) setCurrentGroupIndex(state.currentGroupIndex);
        if (state.quizMode) setQuizMode(state.quizMode);
        if (state.shuffledIndices) setShuffledIndices(state.shuffledIndices);
        if (state.currentIndexInGroup !== undefined) setCurrentIndexInGroup(state.currentIndexInGroup);
      } catch (e) {
        console.error('Failed to restore deep memory', e);
      }
    }

    const savedHistory = localStorage.getItem('vocab_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  // Save everything whenever relevant state changes
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    const stateToSave = {
      systemMode,
      difficulty,
      currentHistoryId,
      words,
      appState,
      currentGroupIndex,
      quizMode,
      shuffledIndices,
      currentIndexInGroup
    };
    localStorage.setItem('vocab_app_full_state', JSON.stringify(stateToSave));
  }, [systemMode, difficulty, currentHistoryId, words, appState, currentGroupIndex, quizMode, shuffledIndices, currentIndexInGroup]);

  useEffect(() => {
    localStorage.setItem('vocab_history', JSON.stringify(history));
  }, [history]);
  // --- END DEEP MEMORY ---

  // Fullscreen toggle
  const toggleFullscreen = () => {
    const doc = document as any;
    const docEl = document.documentElement as any;

    const requestFullscreen = docEl.requestFullscreen || docEl.mozRequestFullScreen || docEl.webkitRequestFullscreen || docEl.msRequestFullscreen;
    const exitFullscreen = doc.exitFullscreen || doc.mozCancelFullScreen || doc.webkitExitFullscreen || doc.msExitFullscreen;

    if (!doc.fullscreenElement && !doc.mozFullScreenElement && !doc.webkitFullscreenElement && !doc.msFullscreenElement) {
      if (requestFullscreen) {
        requestFullscreen.call(docEl).catch((e: any) => {
          console.error(`Error attempting to enable full-screen mode: ${e.message}`);
        });
      }
    } else {
      if (exitFullscreen) {
        exitFullscreen.call(doc);
      }
    }
  };

  // Sync fullscreen state with document events
  useEffect(() => {
    const handleFullscreenChange = () => {
      const doc = document as any;
      setIsFullscreen(!!(doc.fullscreenElement || doc.mozFullScreenElement || doc.webkitFullscreenElement || doc.msFullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, []);

  // Grouping logic
  const groups = useMemo(() => {
    const result: Word[][] = [];
    for (let i = 0; i < words.length; i += 8) {
      result.push(words.slice(i, i + 8));
    }
    return result;
  }, [words]);

  const currentGroup = groups[currentGroupIndex] || [];

  // Shuffle indices for the current group
  const startGroupQuiz = (groupIndex: number) => {
    if (!groups[groupIndex]) return;
    
    // Update history with last group index for progress
    if (currentHistoryId) {
      setHistory(prev => prev.map(item => 
        item.id === currentHistoryId 
          ? { ...item, lastGroupIndex: groupIndex } 
          : item
      ));
    }

    const groupSize = groups[groupIndex].length;
    const indices = Array.from({ length: groupSize }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setShuffledIndices(indices);
    setCurrentIndexInGroup(0);
    setCurrentGroupIndex(groupIndex);
    setAppState('QUIZ');
    setFeedback(null);
    setShowResult(false);
    setUserAnswer('');
    setIsSidebarOpen(false);
    setCorrectCount(0);
    setIncorrectCount(0);
    setAiAdvice('');
  };

  const handleProcessInput = async () => {
    const lines = rawInput.split('\n').filter(line => line.trim());
    
    if (systemMode === 'STANDARD') {
      const parsedWords: Word[] = [];
      lines.forEach(line => {
        const parts = line.split(/[:：]+/).filter(p => p.trim());
        if (parts.length >= 2) {
          parsedWords.push({
            english: parts[0].trim(),
            chinese: parts.slice(1).join(' ').trim()
          });
        }
      });
      if (parsedWords.length > 0) {
        setWords(parsedWords);
        setCurrentGroupIndex(0);
        setAppState('MODE_SELECTION');
      } else {
        alert('未能识别任何单词，请确保使用 "单词: 翻译" 格式');
      }
      return;
    }

    const wordsToTranslate: string[] = [];
    const alreadyParsedWords: Word[] = [];

    const chineseRegex = /[\u4e00-\u9fa5]/;

    lines.forEach(line => {
      const trimmedLine = line.trim();
      
      // If the line contains Chinese, it's likely a "Word + Translation" pair
      if (chineseRegex.test(trimmedLine)) {
        // Try splitting by common delimiters first
        const parts = trimmedLine.split(/[-:：\t]+/).filter(p => p.trim());
        if (parts.length >= 2) {
          alreadyParsedWords.push({
            english: parts[0].trim(),
            chinese: parts.slice(1).join(' ').trim()
          });
        } else {
          // If no delimiter, try to find the boundary between English and Chinese
          // Find the first Chinese character index
          const firstChineseIdx = trimmedLine.search(chineseRegex);
          if (firstChineseIdx > 0) {
            alreadyParsedWords.push({
              english: trimmedLine.substring(0, firstChineseIdx).trim(),
              chinese: trimmedLine.substring(firstChineseIdx).trim()
            });
          } else {
            // Probably just Chinese? Treat as a line to translate (though unlikely)
            wordsToTranslate.push(trimmedLine);
          }
        }
      } else {
        // No Chinese characters, treat the whole line as an English word or phrase
        wordsToTranslate.push(trimmedLine);
      }
    });

    if (wordsToTranslate.length === 0) {
      if (alreadyParsedWords.length > 0) {
        setWords(alreadyParsedWords);
        setAppState('MODE_SELECTION');
      } else {
        alert('未能识别任何单词，请检查格式');
      }
      return;
    }

    // Use Gemini to translate missing parts
    setIsLoading(true);
    setAppState('LOADING');
    setLoadingMessage(`正在智能翻译 ${wordsToTranslate.length} 个单词...`);
    
    try {
      const response = await callGemini({
        model: "gemini-3-flash-preview",
        contents: `Translate the following ${wordsToTranslate.length} English words or phrases into Chinese. 
        IMPORTANT: 
        1. You MUST translate EVERY line in the list. Do not skip any.
        2. Some lines might be phrases (e.g., "prior to"), translate them as a whole.
        3. For single-meaning words, provide the most standard translation. 
        4. For polysemous words, provide the most mainstream and concise meanings. 
        5. Keep it brief but understandable.
        
        Words/Phrases:
        ${wordsToTranslate.join('\n')}
        `,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                english: { type: Type.STRING },
                chinese: { type: Type.STRING }
              },
              required: ["english", "chinese"]
            }
          }
        }
      });

      const translatedWords = JSON.parse(response.text || '[]');
      const finalWords = [...alreadyParsedWords, ...translatedWords];
      
      if (finalWords.length > 0) {
        setWords(finalWords);
        setCurrentGroupIndex(0);
        setAppState('MODE_SELECTION');
      } else {
        alert('翻译失败，请检查输入或重试');
        setAppState('INPUT');
      }
    } catch (error) {
      console.error('Translation error:', error);
      alert('翻译出错，请稍后重试');
      setAppState('INPUT');
    } finally {
      setIsLoading(false);
    }
  };

  const startQuizWithMode = (mode: QuizMode) => {
    setQuizMode(mode);
    
    if (currentHistoryId) {
      // Update existing history item
      setHistory(prev => prev.map(item => 
        item.id === currentHistoryId 
          ? { ...item, systemMode, timestamp: Date.now() } 
          : item
      ));
    } else {
      // Create new history item
      const newId = Date.now().toString();
      const newHistoryItem: HistoryItem = {
        id: newId,
        timestamp: Date.now(),
        words: words,
        rawInput: rawInput,
        systemMode: systemMode,
        lastGroupIndex: 0
      };
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 20));
      setCurrentHistoryId(newId);
    }
    
    setAppState('LEARN');
    setCurrentGroupIndex(0);
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setSystemMode(item.systemMode || 'AI');
    setWords(item.words);
    setRawInput(item.rawInput);
    setCurrentHistoryId(item.id);
    setCurrentGroupIndex(item.lastGroupIndex || 0);
    setAppState('MODE_SELECTION');
    setIsSidebarOpen(false);
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory(prev => prev.filter(item => item.id !== id));
    if (currentHistoryId === id) {
      setCurrentHistoryId(null);
      setWords([]);
      setAppState('START_SELECTION');
    }
  };

  const renameHistoryItem = (id: string, newName: string) => {
    setHistory(prev => prev.map(item => 
      item.id === id ? { ...item, name: newName } : item
    ));
    setEditingHistoryId(null);
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(history, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `vocab_history_${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleClearHistory = () => {
    if (window.confirm('确定要清空所有学习记录吗？此操作不可恢复。')) {
      setHistory([]);
      setCurrentHistoryId(null);
      setWords([]);
      setAppState('START_SELECTION');
    }
  };

  const currentWord = currentGroup[shuffledIndices[currentIndexInGroup]];

  const [isVerifying, setIsVerifying] = useState(false);

  // --- GEMINI UTILITY ---
  const callGemini = async (params: any, retryCount = 0): Promise<any> => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent(params);
      return response;
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      
      // Handle Rate Limit (429)
      if (error.message?.includes('429') || error.status === 429 || error.message?.includes('RESOURCE_EXHAUSTED')) {
        if (retryCount < 3) {
          const delay = Math.pow(2, retryCount) * 1000 + Math.random() * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
          return callGemini(params, retryCount + 1);
        }

        // If retries failed, check if user has selected a key
        if (window.aistudio) {
          const hasKey = await window.aistudio.hasSelectedApiKey();
          if (!hasKey) {
            const confirmKey = window.confirm('检测到 API 配额耗尽。是否选择您自己的 API 密钥以继续？\n(您可以在 Google AI Studio 获取免费或付费密钥)');
            if (confirmKey) {
              await window.aistudio.openSelectKey();
              // After opening dialog, we assume success and try one last time
              return callGemini(params, 0);
            }
          }
        }
      }
      
      // Handle "Requested entity was not found" (often means key issue)
      if (error.message?.includes('Requested entity was not found') && window.aistudio) {
        await window.aistudio.openSelectKey();
        return callGemini(params, 0);
      }

      throw error;
    }
  };
  // --- END GEMINI UTILITY ---

  const handleSubmitAnswer = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentWord || showResult || isVerifying) return;

    if (systemMode === 'STANDARD') {
      const normalize = (str: string) => str.toLowerCase().replace(/[()（）,.，。;；:：\s]/g, '').trim();
      const userNorm = normalize(userAnswer);
      const standardNorm = normalize(quizMode === 'EN_TO_CN' ? currentWord.chinese : currentWord.english);
      const isCorrect = userNorm === standardNorm;
      
      setFeedback({
        isCorrect,
        message: isCorrect ? '正确！' : '错误！',
        standard: quizMode === 'EN_TO_CN' ? currentWord.chinese : currentWord.english
      });
      if (isCorrect) setCorrectCount(prev => prev + 1);
      else setIncorrectCount(prev => prev + 1);
      setShowResult(true);
      return;
    }

    const normalize = (str: string) => {
      return str
        .replace(/[()（）,.，。;；:：\s]/g, '')
        .toLowerCase()
        .trim();
    };

    const userNorm = normalize(userAnswer);
    const standardNorm = normalize(quizMode === 'EN_TO_CN' ? currentWord.chinese : currentWord.english);

    // 1. Quick exact match check
    if (userNorm === standardNorm) {
      setFeedback({
        isCorrect: true,
        message: '完全正确！',
        standard: quizMode === 'EN_TO_CN' ? currentWord.chinese : currentWord.english
      });
      setCorrectCount(prev => prev + 1);
      setShowResult(true);
      return;
    }

    // 2. For English, we stay strict
    if (quizMode === 'CN_TO_EN') {
      setFeedback({
        isCorrect: false,
        message: '拼写错误！',
        standard: currentWord.english
      });
      setIncorrectCount(prev => prev + 1);
      setShowResult(true);
      return;
    }

    // 3. For Chinese, use AI for semantic verification (synonyms)
    setIsVerifying(true);
    try {
      const response = await callGemini({
        model: "gemini-3-flash-preview",
        contents: `You are a language learning assistant. Determine if the user's Chinese translation is "basically correct" for the given English word, considering synonyms and context.
        
        English Word: "${currentWord.english}"
        Standard Translation: "${currentWord.chinese}"
        User's Answer: "${userAnswer}"
        
        Rules:
        - If the user's answer is a valid synonym or has the same core meaning as the standard translation, it is CORRECT. (e.g., "天真" vs "单纯" is CORRECT)
        - If the user's answer is a partial word that changes the meaning, it is INCORRECT. (e.g., "海" for "海豚" is INCORRECT)
        - If the meaning is completely different, it is INCORRECT.
        
        Return JSON format: { "isCorrect": boolean, "reason": "brief explanation in Chinese" }`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCorrect: { type: Type.BOOLEAN },
              reason: { type: Type.STRING }
            },
            required: ["isCorrect", "reason"]
          }
        }
      });

      const result = JSON.parse(response.text || '{"isCorrect": false, "reason": "无法判定"}');
      
      setFeedback({
        isCorrect: result.isCorrect,
        message: result.isCorrect ? '正确！' : `错误！${result.reason}`,
        standard: currentWord.chinese
      });
      if (result.isCorrect) setCorrectCount(prev => prev + 1);
      else setIncorrectCount(prev => prev + 1);
      setShowResult(true);
    } catch (error) {
      console.error('Verification error:', error);
      // Fallback to a slightly smarter local check if AI fails
      const fallbackCorrect = standardNorm.includes(userNorm) && userNorm.length >= 2 && userNorm.length >= standardNorm.length * 0.5;
      setFeedback({
        isCorrect: fallbackCorrect,
        message: fallbackCorrect ? '基本正确' : '错误',
        standard: currentWord.chinese
      });
      if (fallbackCorrect) setCorrectCount(prev => prev + 1);
      else setIncorrectCount(prev => prev + 1);
      setShowResult(true);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleNextWord = () => {
    if (currentIndexInGroup < shuffledIndices.length - 1) {
      setCurrentIndexInGroup(prev => prev + 1);
      setUserAnswer('');
      setFeedback(null);
      setShowResult(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setAppState('GROUP_SUMMARY');
    }
  };

  const toggleMode = () => {
    setQuizMode(prev => prev === 'EN_TO_CN' ? 'CN_TO_EN' : 'EN_TO_CN');
    startGroupQuiz(currentGroupIndex);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        // 1. In Mode Selection, Enter picks the first mode (EN_TO_CN)
        if (appState === 'MODE_SELECTION') {
          startQuizWithMode('EN_TO_CN');
          return;
        }

        // 2. In Quiz, if result is shown, Enter goes to next word
        if (appState === 'QUIZ' && showResult) {
          handleNextWord();
          return;
        }

        // 3. In Group Summary, Enter repeats the current group (per user request)
        if (appState === 'GROUP_SUMMARY') {
          startGroupQuiz(currentGroupIndex);
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [appState, showResult, currentGroupIndex, groups, startQuizWithMode, handleNextWord, startGroupQuiz]);

  // AI Advice generation
  useEffect(() => {
    if (appState === 'GROUP_SUMMARY' && !aiAdvice && !isGeneratingAdvice) {
      if (systemMode === 'STANDARD') {
        const accuracy = (correctCount / currentGroup.length) * 100;
        let advice = '';
        if (accuracy === 100) advice = '完美！无懈可击的表现。继续保持这种专注度。';
        else if (accuracy >= 90) advice = '极佳的表现！几乎没有失误，你已经完全掌握了。';
        else if (accuracy >= 80) advice = '非常出色，大部分词汇都已掌握，继续巩固。';
        else if (accuracy >= 70) advice = '表现良好，建议对错误的词汇进行针对性复习。';
        else if (accuracy >= 60) advice = '及格，基础尚可，但仍有较大的提升空间。';
        else if (accuracy >= 40) advice = '表现一般，需要投入更多时间在基础词汇上。';
        else if (accuracy >= 20) advice = '需要加强练习，不要灰心，多读多写是关键。';
        else advice = '建议重新复习本组词汇，从基础开始稳扎稳打。';
        setAiAdvice(advice);
        return;
      }

      const generateAdvice = async () => {
        setIsGeneratingAdvice(true);
        try {
          const response = await callGemini({
            model: "gemini-3-flash-preview",
            contents: `你是一位严谨的语言教练。用户刚刚完成了${currentGroup.length}个单词的词汇练习。
            表现：正确 ${correctCount} 个，错误 ${incorrectCount} 个。
            模式：${quizMode === 'EN_TO_CN' ? '英译中' : '中译英'}。
            
            请提供一段客观、冷静的分析，绝对不要包含任何安慰、鼓励或情感化的话语。
            字数必须严格控制在30字以内。不要使用任何Markdown格式，只需纯文本。`,
          });
          setAiAdvice(response.text?.trim() || `练习结束。正确率：${Math.round((correctCount / currentGroup.length) * 100)}%。`);
        } catch (error) {
          console.error('Advice generation error:', error);
          setAiAdvice(`分析生成失败。正确：${correctCount}，错误：${incorrectCount}。`);
        } finally {
          setIsGeneratingAdvice(false);
        }
      };
      generateAdvice();
    }
  }, [appState, correctCount, incorrectCount, quizMode, aiAdvice, isGeneratingAdvice]);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-50 flex overflow-hidden">
      <Sidebar 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        history={history}
        currentHistoryId={currentHistoryId}
        loadHistoryItem={loadHistoryItem}
        deleteHistoryItem={deleteHistoryItem}
        renameHistoryItem={renameHistoryItem}
        handleExportData={handleExportData}
        handleClearHistory={handleClearHistory}
        setAppState={setAppState}
        setCurrentHistoryId={setCurrentHistoryId}
        setWords={setWords}
        setRawInput={setRawInput}
        systemMode={systemMode}
        setSystemMode={setSystemMode}
        isDndMode={isDndMode}
        setIsDndMode={setIsDndMode}
        groups={groups}
        currentGroupIndex={currentGroupIndex}
        startGroupQuiz={startGroupQuiz}
      />

      <main className={cn(
        "flex-1 h-screen flex flex-col relative transition-colors duration-500",
        isVisualDnd ? "bg-white" : "bg-slate-50/50"
      )}>
        {!isVisualDnd && (
          <div className="p-4 md:p-6 flex items-center justify-between border-b border-slate-50 shrink-0 bg-white/50 backdrop-blur-md">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className={cn(
                "p-2 hover:bg-slate-100 rounded-xl transition-colors",
                isSidebarOpen && "lg:hidden"
              )}
            >
              <Menu size={20} />
            </button>

            <div className="flex items-center gap-3 absolute left-1/2 -translate-x-1/2 lg:relative lg:left-0 lg:translate-x-0">
              <motion.div 
                whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.1 }}
                className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-slate-200"
              >
                <BookOpen size={20} />
              </motion.div>
              <h1 className="text-xl font-display font-black tracking-tight text-slate-900">帷幕Φ</h1>
            </div>

            <div className="flex items-center gap-2">
              {/* Header actions can go here */}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-12 flex flex-col items-center justify-center">
          <div className="w-full max-w-3xl">
            <AnimatePresence mode="wait">
              {appState === 'START_SELECTION' && (
                <motion.div
                  key="start"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="modern-card p-12 text-center"
                >
                  <div className="w-20 h-20 bg-slate-900 text-white rounded-3xl flex items-center justify-center mx-auto mb-10 shadow-2xl shadow-slate-200">
                    <BookOpen size={32} />
                  </div>
                  <h2 className="text-4xl font-display font-black mb-4 text-slate-900 tracking-tight">开始进击</h2>
                  <p className="text-slate-500 mb-12 text-lg">选择您的练习模式，开启高效记词之旅。</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <motion.button
                      whileHover={{ scale: 1.02, y: -4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => { setSystemMode('STANDARD'); setAppState('INPUT'); }}
                      className="group p-10 bg-white border border-slate-100 rounded-5xl hover:border-slate-900 hover:shadow-2xl transition-all text-left"
                    >
                      <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-slate-900 group-hover:text-white transition-all">
                        <Square size={20} />
                      </div>
                      <h4 className="font-black text-2xl text-slate-900 mb-2">标准模式</h4>
                      <p className="text-slate-400 text-sm">机械匹配，无需联网。格式：单词: 翻译</p>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02, y: -4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => { setSystemMode('AI'); setAppState('INPUT'); }}
                      className="group p-10 bg-white border border-slate-100 rounded-5xl hover:border-slate-900 hover:shadow-2xl transition-all text-left"
                    >
                      <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-slate-900 group-hover:text-white transition-all">
                        <Sparkles size={20} />
                      </div>
                      <h4 className="font-black text-2xl text-slate-900 mb-2">AI 模式</h4>
                      <p className="text-slate-400 text-sm">智能分析，语义匹配。支持自动翻译。</p>
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {appState === 'INPUT' && (
                <InputSection 
                  rawInput={rawInput}
                  setRawInput={setRawInput}
                  handleProcessInput={handleProcessInput}
                  isLoading={isLoading}
                  isVisualDnd={isVisualDnd}
                  difficulty={difficulty}
                  setDifficulty={setDifficulty}
                  systemMode={systemMode}
                />
              )}

              {appState === 'LOADING' && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center"
                >
                  <Loader2 className="animate-spin mx-auto mb-8 text-slate-900" size={48} />
                  <h3 className="text-2xl font-display font-black text-slate-900">{loadingMessage}</h3>
                </motion.div>
              )}

              {appState === 'MODE_SELECTION' && (
                <ModeSelection 
                  startQuizWithMode={startQuizWithMode}
                  setAppState={setAppState}
                />
              )}

              {appState === 'LEARN' && (
                <LearnCard 
                  words={currentGroup}
                  onFinish={() => startGroupQuiz(currentGroupIndex)}
                  isVisualDnd={isVisualDnd}
                />
              )}

              {appState === 'QUIZ' && currentWord && (
                <QuizCard 
                  currentWord={currentWord}
                  quizMode={quizMode}
                  userAnswer={userAnswer}
                  setUserAnswer={setUserAnswer}
                  showResult={showResult}
                  isVerifying={isVerifying}
                  feedback={feedback}
                  handleSubmitAnswer={handleSubmitAnswer}
                  handleNextWord={handleNextWord}
                  isVisualDnd={isVisualDnd}
                />
              )}

              {appState === 'GROUP_SUMMARY' && (
                <SummarySection 
                  correctCount={correctCount}
                  incorrectCount={incorrectCount}
                  aiAdvice={aiAdvice}
                  isGeneratingAdvice={isGeneratingAdvice}
                  currentGroupIndex={currentGroupIndex}
                  groups={groups}
                  startGroupQuiz={startGroupQuiz}
                  setAppState={setAppState}
                  isVisualDnd={isVisualDnd}
                />
              )}
            </AnimatePresence>
          </div>
        </div>

        {!isVisualDnd && appState === 'QUIZ' && (
          <div className="p-8 border-t border-slate-50 bg-white/50 backdrop-blur-md shrink-0">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center justify-between mb-4 px-1">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Group {currentGroupIndex + 1} / {groups.length}
                </span>
                <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">
                  {currentIndexInGroup + 1} / {currentGroup.length}
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-slate-900"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentIndexInGroup + 1) / currentGroup.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Sidebar Toggle - Repositioned to bottom-left near progress bar */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className={cn(
          "fixed bottom-6 left-6 w-12 h-12 bg-white border-2 border-slate-900 hover:bg-slate-900 hover:text-white transition-all z-[60] flex items-center justify-center text-slate-900 group shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:shadow-[0px_0px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[4px] hover:translate-y-[4px]",
          isSidebarOpen && "lg:hidden"
        )}
        title={isSidebarOpen ? "关闭侧边栏" : "打开侧边栏"}
      >
        {isSidebarOpen ? <X size={20} strokeWidth={3} /> : <Menu size={20} strokeWidth={3} />}
      </button>

      {/* Fullscreen Toggle - Prominent in bottom-right corner */}
      {!isVisualDnd && (
        <button
          onClick={toggleFullscreen}
          className="fixed bottom-4 right-4 w-10 h-10 bg-white border-2 border-slate-900 hover:bg-slate-900 hover:text-white transition-all z-[60] flex items-center justify-center text-slate-900 group shadow-[-2px_2px_0px_0px_rgba(15,23,42,1)] hover:shadow-[0px_0px_0px_0px_rgba(15,23,42,1)] hover:-translate-x-[2px] hover:translate-y-[2px]"
          title={isFullscreen ? "退出全屏" : "全屏模式"}
        >
          {isFullscreen ? <Minimize2 size={18} strokeWidth={3} /> : <Maximize2 size={18} strokeWidth={3} />}
        </button>
      )}
    </div>
  );
}
