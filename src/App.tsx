import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { FileUploadHub } from './components/FileUploadHub';
import { PracticeQuiz } from './components/PracticeQuiz';
import { MockExam } from './components/MockExam';
import { FlashcardDeck } from './components/FlashcardDeck';
import { QuestionBank } from './components/QuestionBank';
import { QuestionGeneratorModal } from './components/QuestionGeneratorModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { UploadedFile, Question, ReviewMode, QuizResult } from './types';
import {
  loadSavedFiles,
  saveFiles,
  loadSavedQuestions,
  saveQuestions,
  loadSavedSettings,
  saveSettings,
  saveQuizResult
} from './utils/storage';
import { Folder, X } from 'lucide-react';

export default function App() {
  const [files, setFiles] = useState<UploadedFile[]>(() => loadSavedFiles());
  const [questions, setQuestions] = useState<Question[]>(() => loadSavedQuestions());
  const [settings, setSettings] = useState(() => loadSavedSettings());
  const [currentMode, setCurrentMode] = useState<ReviewMode>('upload');
  const [selectedFileFilter, setSelectedFileFilter] = useState<string>('all');
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  // Sync to local storage
  useEffect(() => {
    saveFiles(files);
  }, [files]);

  useEffect(() => {
    saveQuestions(questions);
  }, [questions]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const handleAddFiles = (newFiles: UploadedFile[]) => {
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const handleRemoveFile = (fileId: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleQuestionsGenerated = (newQuestions: Question[]) => {
    setQuestions((prev) => [...newQuestions, ...prev]);
    // If a new set is generated, focus on that set
    if (newQuestions.length > 0 && newQuestions[0].sourceFileName) {
      setSelectedFileFilter(newQuestions[0].sourceFileName);
    }
    // Switch to Practice Quiz or Question Bank
    if (currentMode === 'upload') {
      setCurrentMode('practice');
    }
  };

  const handleToggleFlag = (qId: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === qId ? { ...q, flagged: !q.flagged } : q))
    );
  };

  const handleDeleteQuestion = (qId: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== qId));
  };

  const handleDeleteGroup = (sourceFileName: string) => {
    setQuestions((prev) => prev.filter((q) => (q.sourceFileName || 'Uncategorized Notes') !== sourceFileName));
    if (selectedFileFilter === sourceFileName) {
      setSelectedFileFilter('all');
    }
  };

  const handleClearAllQuestions = () => {
    if (window.confirm('Are you sure you want to delete all generated questions?')) {
      setQuestions([]);
      setSelectedFileFilter('all');
    }
  };

  const handleAddCustomQuestion = (q: Question) => {
    setQuestions((prev) => [q, ...prev]);
  };

  const handleSaveApiKey = (key: string, model: string) => {
    setSettings((prev) => ({
      ...prev,
      geminiApiKey: key,
      geminiModel: model
    }));
  };

  const handleSaveQuizResult = (result: QuizResult) => {
    saveQuizResult(result);
  };

  const handlePracticeGroup = (sourceFileName: string) => {
    setSelectedFileFilter(sourceFileName);
    setCurrentMode('practice');
  };

  const handleFlashcardsGroup = (sourceFileName: string) => {
    setSelectedFileFilter(sourceFileName);
    setCurrentMode('flashcards');
  };

  const handleExamGroup = (sourceFileName: string) => {
    setSelectedFileFilter(sourceFileName);
    setCurrentMode('mock_exam');
  };

  // Filter questions for active study mode
  const activeStudyQuestions = useMemo(() => {
    if (selectedFileFilter === 'all') return questions;
    return questions.filter((q) => (q.sourceFileName || 'Uncategorized Notes') === selectedFileFilter);
  }, [questions, selectedFileFilter]);

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans">
      <Navbar
        currentMode={currentMode}
        onSelectMode={(mode) => setCurrentMode(mode)}
        fileCount={files.length}
        questionCount={questions.length}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        hasApiKey={Boolean(settings.geminiApiKey)}
        onOpenGenerator={() => setIsGeneratorOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Active File Filter Banner (when in Practice, Mock Exam, or Flashcards) */}
        {selectedFileFilter !== 'all' && currentMode !== 'upload' && currentMode !== 'question_bank' && (
          <div className="mb-6 flex items-center justify-between bg-indigo-50/80 border border-indigo-200/80 rounded-2xl px-5 py-2.5 text-xs text-indigo-900">
            <div className="flex items-center gap-2 truncate">
              <Folder className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>Studying questions from group:</span>
              <strong className="truncate max-w-sm">{selectedFileFilter}</strong>
              <span className="px-2 py-0.5 rounded-full bg-indigo-200/60 font-semibold text-[11px]">
                {activeStudyQuestions.length} questions
              </span>
            </div>

            <button
              onClick={() => setSelectedFileFilter('all')}
              className="flex items-center gap-1 font-semibold text-indigo-700 hover:text-indigo-950 px-2 py-1 rounded-lg hover:bg-indigo-100 transition-colors cursor-pointer shrink-0"
            >
              <span>Study All Files</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {currentMode === 'upload' && (
          <FileUploadHub
            files={files}
            onAddFiles={handleAddFiles}
            onRemoveFile={handleRemoveFile}
            onOpenGenerator={() => setIsGeneratorOpen(true)}
            questionCount={questions.length}
          />
        )}

        {currentMode === 'practice' && (
          <PracticeQuiz
            questions={activeStudyQuestions}
            onToggleFlag={handleToggleFlag}
            onOpenGenerator={() => setIsGeneratorOpen(true)}
          />
        )}

        {currentMode === 'mock_exam' && (
          <MockExam
            questions={activeStudyQuestions}
            timeLimitMinutes={settings.examTimeMinutes || 15}
            onSaveResult={handleSaveQuizResult}
            onOpenGenerator={() => setIsGeneratorOpen(true)}
          />
        )}

        {currentMode === 'flashcards' && (
          <FlashcardDeck
            questions={activeStudyQuestions}
            onOpenGenerator={() => setIsGeneratorOpen(true)}
          />
        )}

        {currentMode === 'question_bank' && (
          <QuestionBank
            questions={questions}
            onDeleteQuestion={handleDeleteQuestion}
            onDeleteGroup={handleDeleteGroup}
            onClearAll={handleClearAllQuestions}
            onAddQuestion={handleAddCustomQuestion}
            onOpenGenerator={() => setIsGeneratorOpen(true)}
            onPracticeGroup={handlePracticeGroup}
            onFlashcardsGroup={handleFlashcardsGroup}
            onExamGroup={handleExamGroup}
          />
        )}
      </main>

      {/* Generator Modal */}
      <QuestionGeneratorModal
        isOpen={isGeneratorOpen}
        onClose={() => setIsGeneratorOpen(false)}
        files={files}
        apiKey={settings.geminiApiKey}
        selectedModel={settings.geminiModel}
        onQuestionsGenerated={handleQuestionsGenerated}
      />

      {/* Gemini API Key Modal */}
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        apiKey={settings.geminiApiKey}
        selectedModel={settings.geminiModel}
        onSaveApiKey={handleSaveApiKey}
      />
    </div>
  );
}
