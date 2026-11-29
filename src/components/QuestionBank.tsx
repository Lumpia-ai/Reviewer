import React, { useState, useMemo } from 'react';
import {
  Database,
  Search,
  Download,
  Trash2,
  Plus,
  Filter,
  FileText,
  Folder,
  FolderOpen,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Layers,
  Clock,
  Sparkles,
  LayoutGrid,
  List
} from 'lucide-react';
import { Question, QuestionType } from '../types';

interface QuestionBankProps {
  questions: Question[];
  onDeleteQuestion: (id: string) => void;
  onDeleteGroup: (sourceFileName: string) => void;
  onClearAll: () => void;
  onAddQuestion: (q: Question) => void;
  onOpenGenerator: () => void;
  onPracticeGroup?: (sourceFileName: string) => void;
  onFlashcardsGroup?: (sourceFileName: string) => void;
  onExamGroup?: (sourceFileName: string) => void;
}

export const QuestionBank: React.FC<QuestionBankProps> = ({
  questions,
  onDeleteQuestion,
  onDeleteGroup,
  onClearAll,
  onAddQuestion,
  onOpenGenerator,
  onPracticeGroup,
  onFlashcardsGroup,
  onExamGroup
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [fileFilter, setFileFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grouped' | 'flat'>('grouped');
  const [collapsedGroups, setCollapsedGroups] = useState<{ [group: string]: boolean }>({});
  const [showAddModal, setShowAddModal] = useState(false);

  // New question form state
  const [newType, setNewType] = useState<QuestionType>('multiple_choice');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newCorrectAnswer, setNewCorrectAnswer] = useState('');
  const [newOptionsText, setNewOptionsText] = useState('');
  const [newExplanation, setNewExplanation] = useState('');
  const [newSourceFileName, setNewSourceFileName] = useState('');

  // Extract distinct source file names
  const sourceFileNames = useMemo(() => {
    const set = new Set<string>();
    questions.forEach(q => {
      set.add(q.sourceFileName || 'Uncategorized Notes');
    });
    return Array.from(set);
  }, [questions]);

  // Filtered questions
  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      const qSource = q.sourceFileName || 'Uncategorized Notes';
      const matchesSearch =
        q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.correctAnswer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (q.explanation && q.explanation.toLowerCase().includes(searchTerm.toLowerCase())) ||
        qSource.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = typeFilter === 'all' || q.type === typeFilter;
      const matchesFile = fileFilter === 'all' || qSource === fileFilter;

      return matchesSearch && matchesType && matchesFile;
    });
  }, [questions, searchTerm, typeFilter, fileFilter]);

  // Grouped questions by source file
  const groupedQuestions = useMemo(() => {
    const groups: { [key: string]: Question[] } = {};
    filteredQuestions.forEach(q => {
      const sourceKey = q.sourceFileName || 'Uncategorized Notes';
      if (!groups[sourceKey]) {
        groups[sourceKey] = [];
      }
      groups[sourceKey].push(q);
    });
    return groups;
  }, [filteredQuestions]);

  const toggleGroupCollapse = (groupName: string) => {
    setCollapsedGroups(prev => ({
      ...prev,
      [groupName]: !prev[groupName]
    }));
  };

  const expandAllGroups = () => {
    setCollapsedGroups({});
  };

  const collapseAllGroups = () => {
    const next: { [key: string]: boolean } = {};
    Object.keys(groupedQuestions).forEach(k => {
      next[k] = true;
    });
    setCollapsedGroups(next);
  };

  const handleExportJSON = (subset?: Question[], name?: string) => {
    const target = subset || questions;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(target, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    const filename = name ? `revio_${name.replace(/[^a-z0-9]/gi, '_')}.json` : `revio_question_bank_${Date.now()}.json`;
    downloadAnchor.setAttribute('download', filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportCSV = (subset?: Question[], name?: string) => {
    const target = subset || questions;
    const headers = ['Type', 'Question', 'CorrectAnswer', 'Options', 'Explanation', 'SourceFile'];
    const rows = target.map(q => [
      `"${q.type}"`,
      `"${q.question.replace(/"/g, '""')}"`,
      `"${q.correctAnswer.replace(/"/g, '""')}"`,
      `"${(q.options || []).join(' | ').replace(/"/g, '""')}"`,
      `"${(q.explanation || '').replace(/"/g, '""')}"`,
      `"${(q.sourceFileName || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', encodeURI(csvContent));
    const filename = name ? `revio_${name.replace(/[^a-z0-9]/gi, '_')}.csv` : `revio_questions_${Date.now()}.csv`;
    downloadAnchor.setAttribute('download', filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportAnki = (subset?: Question[], name?: string) => {
    const target = subset || questions;
    const lines = target.map(q => {
      const front = q.question.replace(/\n/g, '<br>').replace(/\t/g, ' ');
      const back = (q.correctAnswer + (q.explanation ? `<br><br><i>${q.explanation}</i>` : '')).replace(/\n/g, '<br>').replace(/\t/g, ' ');
      return `${front}\t${back}`;
    });

    const ankiContent = 'data:text/plain;charset=utf-8,' + encodeURIComponent(lines.join('\n'));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', ankiContent);
    const filename = name ? `anki_${name.replace(/[^a-z0-9]/gi, '_')}.txt` : `anki_deck_${Date.now()}.txt`;
    downloadAnchor.setAttribute('download', filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleSaveCustomQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim() || !newCorrectAnswer.trim()) return;

    let options: string[] | undefined = undefined;
    if (newType === 'multiple_choice') {
      const rawOpts = newOptionsText.split('\n').map(o => o.trim()).filter(Boolean);
      if (!rawOpts.includes(newCorrectAnswer.trim())) {
        rawOpts.unshift(newCorrectAnswer.trim());
      }
      options = rawOpts.slice(0, 4);
    } else if (newType === 'true_false') {
      options = ['True', 'False'];
    }

    const created: Question = {
      id: `custom-${Date.now()}`,
      type: newType,
      question: newQuestionText.trim(),
      correctAnswer: newCorrectAnswer.trim(),
      options,
      explanation: newExplanation.trim() || 'Custom user question.',
      sourceFileName: newSourceFileName.trim() || 'Custom Notes'
    };

    onAddQuestion(created);
    setShowAddModal(false);
    setNewQuestionText('');
    setNewCorrectAnswer('');
    setNewOptionsText('');
    setNewExplanation('');
    setNewSourceFileName('');
  };

  const renderQuestionCard = (q: Question, idx: number) => (
    <div
      key={q.id}
      className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-indigo-200 transition-colors space-y-3"
    >
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-400">#{idx + 1}</span>
          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-semibold uppercase text-[10px]">
            {q.type.replace(/_/g, ' ')}
          </span>
          {q.sourceFileName && viewMode === 'flat' && (
            <span className="text-slate-400 text-[11px] truncate max-w-xs">
              • {q.sourceFileName}
            </span>
          )}
        </div>

        <button
          onClick={() => onDeleteQuestion(q.id)}
          title="Delete this question"
          className="text-slate-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <p className="text-sm font-semibold text-slate-900 leading-snug whitespace-pre-wrap">
        {q.question}
      </p>

      {q.options && q.options.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
          {q.options.map((opt, oIdx) => (
            <div
              key={oIdx}
              className={`text-xs p-2 rounded-lg border ${
                opt === q.correctAnswer
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold'
                  : 'border-slate-100 bg-slate-50 text-slate-600'
              }`}
            >
              {String.fromCharCode(65 + oIdx)}. {opt}
            </div>
          ))}
        </div>
      )}

      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div>
          <span className="text-slate-400">Correct Answer: </span>
          <strong className="text-emerald-700">{q.correctAnswer}</strong>
        </div>
        {q.explanation && (
          <p className="text-slate-500 text-[11px] max-w-lg truncate" title={q.explanation}>
            {q.explanation}
          </p>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Top Banner & Action Controls */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-900">
              Question Bank ({questions.length})
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Questions organized and grouped by source file. Practice, review, or export individual sets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setViewMode('grouped')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'grouped' ? 'bg-white text-indigo-600 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Folder className="w-3.5 h-3.5" />
              <span>Grouped by File</span>
            </button>
            <button
              onClick={() => setViewMode('flat')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'flat' ? 'bg-white text-indigo-600 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>All Questions</span>
            </button>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Question</span>
          </button>

          <button
            onClick={() => handleExportCSV()}
            disabled={questions.length === 0}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          <button
            onClick={() => handleExportAnki()}
            disabled={questions.length === 0}
            title="Export for Anki Flashcard App"
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Anki</span>
          </button>

          <button
            onClick={() => handleExportJSON()}
            disabled={questions.length === 0}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>

          {questions.length > 0 && (
            <button
              onClick={onClearAll}
              className="px-3 py-2 text-red-600 hover:bg-red-50 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search questions, answers, concepts, or files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Source File Filter */}
        {sourceFileNames.length > 1 && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Folder className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={fileFilter}
              onChange={(e) => setFileFilter(e.target.value)}
              className="w-full sm:w-auto max-w-[220px] px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 truncate"
            >
              <option value="all">All File Sources</option>
              {sourceFileNames.map((name, i) => (
                <option key={i} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Type Filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Types</option>
            <option value="multiple_choice">Multiple Choice</option>
            <option value="true_false">True / False</option>
            <option value="fill_in_the_blank">Fill in the Blank</option>
            <option value="flashcard">Flashcards</option>
          </select>
        </div>

        {/* Expand / Collapse All buttons when in grouped view */}
        {viewMode === 'grouped' && Object.keys(groupedQuestions).length > 1 && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <button
              onClick={expandAllGroups}
              className="px-2 py-1 hover:text-indigo-600 font-medium"
            >
              Expand All
            </button>
            <span>/</span>
            <button
              onClick={collapseAllGroups}
              className="px-2 py-1 hover:text-indigo-600 font-medium"
            >
              Collapse
            </button>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {filteredQuestions.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs">
          <p className="text-sm text-slate-500 mb-4">No questions found matching your filter criteria.</p>
          <button
            onClick={onOpenGenerator}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            Generate Questions
          </button>
        </div>
      ) : viewMode === 'grouped' ? (
        /* GROUPED BY FILE VIEW */
        <div className="space-y-6">
          {Object.entries(groupedQuestions).map(([groupName, groupList]) => {
            const isCollapsed = Boolean(collapsedGroups[groupName]);

            return (
              <div
                key={groupName}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden transition-all"
              >
                {/* File Group Header */}
                <div className="p-4 sm:px-6 bg-slate-50/70 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div
                    onClick={() => toggleGroupCollapse(groupName)}
                    className="flex items-center gap-3 cursor-pointer select-none min-w-0"
                  >
                    <button className="text-slate-400 hover:text-slate-600 p-0.5">
                      {isCollapsed ? (
                        <ChevronRight className="w-5 h-5 text-indigo-600" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-indigo-600" />
                      )}
                    </button>

                    <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                      {isCollapsed ? <Folder className="w-4 h-4" /> : <FolderOpen className="w-4 h-4" />}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900 text-sm truncate max-w-md" title={groupName}>
                          {groupName}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-bold text-[11px] shrink-0">
                          {groupList.length} questions
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        Generated set from study source
                      </p>
                    </div>
                  </div>

                  {/* Actions for this specific file group */}
                  <div className="flex items-center gap-1.5 shrink-0 self-end md:self-auto">
                    {onPracticeGroup && (
                      <button
                        onClick={() => onPracticeGroup(groupName)}
                        title="Practice questions from this file"
                        className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Practice</span>
                      </button>
                    )}

                    {onFlashcardsGroup && (
                      <button
                        onClick={() => onFlashcardsGroup(groupName)}
                        title="Study flashcards for this file"
                        className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Cards</span>
                      </button>
                    )}

                    {onExamGroup && (
                      <button
                        onClick={() => onExamGroup(groupName)}
                        title="Take timed mock exam on this file"
                        className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Exam</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleExportCSV(groupList, groupName)}
                      title="Export this file's questions as CSV"
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => {
                        if (window.confirm(`Delete all ${groupList.length} questions generated from "${groupName}"?`)) {
                          onDeleteGroup(groupName);
                        }
                      }}
                      title="Delete all questions in this group"
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Group Questions List */}
                {!isCollapsed && (
                  <div className="p-4 sm:p-6 space-y-3 bg-slate-50/30">
                    {groupList.map((q, idx) => renderQuestionCard(q, idx))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* FLAT VIEW */
        <div className="space-y-3">
          {filteredQuestions.map((q, idx) => renderQuestionCard(q, idx))}
        </div>
      )}

      {/* Add Custom Question Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">Add Custom Question</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCustomQuestion} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Source / Group Name</label>
                <input
                  type="text"
                  value={newSourceFileName}
                  onChange={(e) => setNewSourceFileName(e.target.value)}
                  placeholder="e.g. Chapter 1 Notes, Custom Quiz..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Question Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as QuestionType)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                >
                  <option value="multiple_choice">Multiple Choice</option>
                  <option value="true_false">True / False</option>
                  <option value="fill_in_the_blank">Fill in the Blank</option>
                  <option value="flashcard">Flashcard</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Question / Prompt</label>
                <textarea
                  required
                  rows={3}
                  value={newQuestionText}
                  onChange={(e) => setNewQuestionText(e.target.value)}
                  placeholder="Enter the question text or prompt..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Correct Answer</label>
                <input
                  type="text"
                  required
                  value={newCorrectAnswer}
                  onChange={(e) => setNewCorrectAnswer(e.target.value)}
                  placeholder="The exact correct answer..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              {newType === 'multiple_choice' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Other Distractor Options (1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={newOptionsText}
                    onChange={(e) => setNewOptionsText(e.target.value)}
                    placeholder="Distractor 1&#10;Distractor 2&#10;Distractor 3"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Explanation / Notes</label>
                <textarea
                  rows={2}
                  value={newExplanation}
                  onChange={(e) => setNewExplanation(e.target.value)}
                  placeholder="Why is this answer correct?"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
