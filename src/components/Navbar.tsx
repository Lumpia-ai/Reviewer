import React from 'react';
import { BookOpen, HelpCircle, Layers, Clock, Database, Sparkles, Key, FileText } from 'lucide-react';
import { ReviewMode } from '../types';

interface NavbarProps {
  currentMode: ReviewMode;
  onSelectMode: (mode: ReviewMode) => void;
  fileCount: number;
  questionCount: number;
  onOpenApiKeyModal: () => void;
  hasApiKey: boolean;
  onOpenGenerator: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMode,
  onSelectMode,
  fileCount,
  questionCount,
  onOpenApiKeyModal,
  hasApiKey,
  onOpenGenerator,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectMode('upload')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xl tracking-tight text-slate-900">Revio</span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-600 border border-indigo-200">
                  AI Reviewer
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">Upload files & generate interactive review quizzes</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => onSelectMode('upload')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                currentMode === 'upload'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Files</span>
              {fileCount > 0 && (
                <span className="text-xs px-1.5 py-0.2 rounded-full bg-indigo-100 text-indigo-700 font-semibold">
                  {fileCount}
                </span>
              )}
            </button>

            <button
              onClick={() => onSelectMode('practice')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                currentMode === 'practice'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              <span>Practice Quiz</span>
            </button>

            <button
              onClick={() => onSelectMode('mock_exam')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                currentMode === 'mock_exam'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Mock Exam</span>
            </button>

            <button
              onClick={() => onSelectMode('flashcards')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                currentMode === 'flashcards'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Flashcards</span>
            </button>

            <button
              onClick={() => onSelectMode('question_bank')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                currentMode === 'question_bank'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Question Bank</span>
              {questionCount > 0 && (
                <span className="text-xs px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700 font-semibold">
                  {questionCount}
                </span>
              )}
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenApiKeyModal}
              title="Configure Gemini API Key"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                hasApiKey
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{hasApiKey ? 'Gemini AI Active' : 'Set Gemini Key'}</span>
              <span className={`w-2 h-2 rounded-full ${hasApiKey ? 'bg-emerald-500' : 'bg-slate-300'}`} />
            </button>

            <button
              onClick={onOpenGenerator}
              disabled={fileCount === 0}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white shadow-xs transition-all ${
                fileCount > 0
                  ? 'bg-indigo-600 hover:bg-indigo-700 cursor-pointer shadow-indigo-100'
                  : 'bg-slate-300 cursor-not-allowed opacity-70'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate Questions</span>
            </button>
          </div>
        </div>

        {/* Mobile Submenu */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-100 text-xs">
          <button
            onClick={() => onSelectMode('upload')}
            className={`p-1.5 flex flex-col items-center gap-1 ${currentMode === 'upload' ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}
          >
            <FileText className="w-4 h-4" />
            <span>Files ({fileCount})</span>
          </button>
          <button
            onClick={() => onSelectMode('practice')}
            className={`p-1.5 flex flex-col items-center gap-1 ${currentMode === 'practice' ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Practice</span>
          </button>
          <button
            onClick={() => onSelectMode('mock_exam')}
            className={`p-1.5 flex flex-col items-center gap-1 ${currentMode === 'mock_exam' ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}
          >
            <Clock className="w-4 h-4" />
            <span>Exam</span>
          </button>
          <button
            onClick={() => onSelectMode('flashcards')}
            className={`p-1.5 flex flex-col items-center gap-1 ${currentMode === 'flashcards' ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}
          >
            <Layers className="w-4 h-4" />
            <span>Cards</span>
          </button>
          <button
            onClick={() => onSelectMode('question_bank')}
            className={`p-1.5 flex flex-col items-center gap-1 ${currentMode === 'question_bank' ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}
          >
            <Database className="w-4 h-4" />
            <span>Bank ({questionCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
};
