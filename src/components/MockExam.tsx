import React, { useState, useEffect } from 'react';
import { Clock, AlertCircle, Award, CheckCircle2, XCircle, RotateCcw, Bookmark, ArrowRight, ArrowLeft } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Question, QuizResult } from '../types';

interface MockExamProps {
  questions: Question[];
  timeLimitMinutes?: number;
  onSaveResult?: (result: QuizResult) => void;
  onOpenGenerator: () => void;
}

export const MockExam: React.FC<MockExamProps> = ({
  questions,
  timeLimitMinutes = 15,
  onSaveResult,
  onOpenGenerator
}) => {
  const [examStarted, setExamStarted] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<{ [id: string]: string }>({});
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(new Set());
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(timeLimitMinutes * 60);
  const [filterMode, setFilterMode] = useState<'all' | 'incorrect'>('all');

  // Timer countdown
  useEffect(() => {
    if (!examStarted || examSubmitted) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examStarted, examSubmitted]);

  const handleStartExam = () => {
    setExamStarted(true);
    setExamSubmitted(false);
    setUserAnswers({});
    setFlaggedIds(new Set());
    setCurrentIndex(0);
    setTimeLeftSeconds(timeLimitMinutes * 60);
  };

  const handleSelectAnswer = (qId: string, ans: string) => {
    if (examSubmitted) return;
    setUserAnswers(prev => ({ ...prev, [qId]: ans }));
  };

  const toggleFlag = (qId: string) => {
    setFlaggedIds(prev => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const handleSubmitExam = () => {
    setExamSubmitted(true);
    
    // Check score
    let correct = 0;
    questions.forEach(q => {
      const userAns = userAnswers[q.id];
      if (userAns && userAns.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim()) {
        correct++;
      }
    });

    const percentage = Math.round((correct / (questions.length || 1)) * 100);

    if (percentage >= 80) {
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {}
    }

    if (onSaveResult) {
      onSaveResult({
        date: Date.now(),
        mode: 'mock_exam',
        totalQuestions: questions.length,
        correctCount: correct,
        incorrectCount: questions.length - correct,
        percentage,
        timeSpentSeconds: timeLimitMinutes * 60 - timeLeftSeconds
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (questions.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs max-w-xl mx-auto my-8">
        <Clock className="w-16 h-16 text-indigo-600 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-900 mb-2">No Exam Questions Available</h2>
        <p className="text-sm text-slate-500 mb-6">
          Upload your notes or syllabus to simulate a timed examination.
        </p>
        <button
          onClick={onOpenGenerator}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-xs transition-all cursor-pointer"
        >
          Generate Exam Questions
        </button>
      </div>
    );
  }

  // Pre-exam start screen
  if (!examStarted) {
    return (
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-xs max-w-2xl mx-auto space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 mx-auto">
          <Award className="w-8 h-8" />
        </div>

        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">Timed Mock Examination</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Simulate a real test environment with strict timing, question navigation palette, and comprehensive final performance report.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center">
          <div>
            <span className="text-xs text-slate-500 block">Questions</span>
            <span className="text-lg font-bold text-slate-900">{questions.length}</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Time Limit</span>
            <span className="text-lg font-bold text-slate-900">{timeLimitMinutes} mins</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Passing Score</span>
            <span className="text-lg font-bold text-emerald-600">75%</span>
          </div>
        </div>

        <ul className="text-xs text-slate-600 space-y-2 max-w-md mx-auto">
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
            Answer feedback and rationales are revealed after exam submission.
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
            You can bookmark/flag questions to easily review them before submitting.
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
            The exam will automatically submit when the timer reaches zero.
          </li>
        </ul>

        <button
          onClick={handleStartExam}
          className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-indigo-100 transition-all cursor-pointer"
        >
          Begin Mock Exam
        </button>
      </div>
    );
  }

  // Calculate results for score report
  let correctCount = 0;
  questions.forEach(q => {
    const userAns = userAnswers[q.id];
    if (userAns && userAns.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim()) {
      correctCount++;
    }
  });
  const scorePercent = Math.round((correctCount / (questions.length || 1)) * 100);

  // Filtered questions for review
  const displayQuestions = filterMode === 'incorrect'
    ? questions.filter(q => {
        const ans = userAnswers[q.id];
        return !ans || ans.toLowerCase().trim() !== q.correctAnswer.toLowerCase().trim();
      })
    : questions;

  const currentQ = displayQuestions[currentIndex] || questions[0];
  const isTimeCritical = timeLeftSeconds <= 120;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Exam Header */}
      <div className="bg-white rounded-2xl p-4 sm:px-6 border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700">
            {examSubmitted ? 'Exam Review' : `Question ${currentIndex + 1} of ${displayQuestions.length}`}
          </span>
          {!examSubmitted && (
            <span className="text-xs text-slate-500 hidden sm:inline">
              Answered: {Object.keys(userAnswers).length} / {questions.length}
            </span>
          )}
        </div>

        {/* Timer or Finish state */}
        {!examSubmitted ? (
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1.5 font-mono text-sm font-bold px-3 py-1.5 rounded-xl border ${
              isTimeCritical
                ? 'bg-red-50 text-red-600 border-red-200 animate-pulse'
                : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}>
              <Clock className="w-4 h-4" />
              <span>{formatTime(timeLeftSeconds)}</span>
            </div>

            <button
              onClick={handleSubmitExam}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
            >
              Submit Exam
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterMode(prev => prev === 'all' ? 'incorrect' : 'all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                filterMode === 'incorrect'
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {filterMode === 'incorrect' ? 'Show All Questions' : 'Review Mistakes Only'}
            </button>
            <button
              onClick={handleStartExam}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Exam</span>
            </button>
          </div>
        )}
      </div>

      {/* Submitted Exam Score Card */}
      {examSubmitted && (
        <div className="bg-gradient-to-r from-indigo-700 to-violet-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-xs uppercase font-bold tracking-widest text-indigo-200">
              Exam Results Summary
            </span>
            <h3 className="text-3xl font-extrabold">
              {scorePercent >= 75 ? 'Congratulations! You Passed! 🎉' : 'Needs Review - Keep Practicing! 📚'}
            </h3>
            <p className="text-xs text-indigo-100">
              You answered {correctCount} out of {questions.length} questions correctly.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-center bg-white/10 backdrop-blur-xs px-5 py-3 rounded-2xl border border-white/20">
              <span className="text-3xl font-black block">{scorePercent}%</span>
              <span className="text-[11px] text-indigo-200 uppercase font-semibold">Final Score</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Question & Navigation Layout */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Question Palette Sidebar */}
        <div className="md:col-span-1 bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs h-fit space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Question Palette
          </h4>

          <div className="grid grid-cols-5 gap-2">
            {displayQuestions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const hasAnswered = userAnswers[q.id] !== undefined;
              const isFlagged = flaggedIds.has(q.id);

              let btnStyle = 'bg-slate-100 text-slate-700 hover:bg-slate-200';

              if (examSubmitted) {
                const userAns = userAnswers[q.id];
                const isRight = userAns && userAns.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim();
                btnStyle = isRight ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800';
              } else if (hasAnswered) {
                btnStyle = 'bg-indigo-600 text-white';
              }

              if (isCurrent) {
                btnStyle += ' ring-2 ring-indigo-500 ring-offset-2 font-bold';
              }

              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`relative h-9 rounded-xl text-xs font-medium flex items-center justify-center transition-all cursor-pointer ${btnStyle}`}
                >
                  <span>{idx + 1}</span>
                  {isFlagged && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full border border-white" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded bg-indigo-600" />
              <span>Answered</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded bg-slate-200" />
              <span>Unanswered</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span>Flagged for review</span>
            </div>
          </div>
        </div>

        {/* Question Detail View */}
        <div className="md:col-span-3 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-100">
              <span className="uppercase tracking-wider font-semibold text-slate-500">
                {currentQ.type.replace(/_/g, ' ')}
              </span>
              <button
                onClick={() => toggleFlag(currentQ.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  flaggedIds.has(currentQ.id) ? 'bg-amber-50 text-amber-600 font-medium' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${flaggedIds.has(currentQ.id) ? 'fill-amber-400' : ''}`} />
                <span>{flaggedIds.has(currentQ.id) ? 'Flagged' : 'Flag Question'}</span>
              </button>
            </div>

            <h3 className="text-lg font-bold text-slate-900 leading-snug whitespace-pre-wrap">
              {currentQ.question}
            </h3>

            {/* Answer Options */}
            <div className="space-y-3 pt-2">
              {currentQ.type === 'multiple_choice' && currentQ.options && (
                <div className="space-y-2.5">
                  {currentQ.options.map((opt, i) => {
                    const isSelected = userAnswers[currentQ.id] === opt;
                    const isCorrect = opt === currentQ.correctAnswer;
                    let style = 'border-slate-200 hover:bg-slate-50 text-slate-800';

                    if (examSubmitted) {
                      if (isCorrect) style = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                      else if (isSelected && !isCorrect) style = 'border-red-400 bg-red-50 text-red-950';
                      else style = 'border-slate-200 opacity-60 text-slate-500';
                    } else if (isSelected) {
                      style = 'border-indigo-600 bg-indigo-50/70 text-indigo-950 ring-2 ring-indigo-500/20 font-semibold';
                    }

                    return (
                      <button
                        key={i}
                        onClick={() => handleSelectAnswer(currentQ.id, opt)}
                        disabled={examSubmitted}
                        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${style}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                            {String.fromCharCode(65 + i)}
                          </span>
                          <span className="text-sm">{opt}</span>
                        </div>
                        {examSubmitted && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                        {examSubmitted && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-500" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQ.type === 'true_false' && (
                <div className="grid grid-cols-2 gap-4">
                  {['True', 'False'].map((tf) => {
                    const isSelected = userAnswers[currentQ.id] === tf;
                    const isCorrect = tf === currentQ.correctAnswer;
                    let style = 'border-slate-200 hover:bg-slate-50 text-slate-800';

                    if (examSubmitted) {
                      if (isCorrect) style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                      else if (isSelected && !isCorrect) style = 'border-red-400 bg-red-50 text-red-900';
                      else style = 'border-slate-200 opacity-60';
                    } else if (isSelected) {
                      style = 'border-indigo-600 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-500/20 font-bold';
                    }

                    return (
                      <button
                        key={tf}
                        onClick={() => handleSelectAnswer(currentQ.id, tf)}
                        disabled={examSubmitted}
                        className={`py-4 rounded-2xl border text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${style}`}
                      >
                        <span>{tf}</span>
                        {examSubmitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                        {examSubmitted && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-500" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {(currentQ.type === 'fill_in_the_blank' || currentQ.type === 'flashcard') && (
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Enter your answer..."
                    value={userAnswers[currentQ.id] || ''}
                    onChange={(e) => handleSelectAnswer(currentQ.id, e.target.value)}
                    disabled={examSubmitted}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  />
                  {examSubmitted && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                      Correct target answer: <strong>{currentQ.correctAnswer}</strong>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Explanation box after submission */}
            {examSubmitted && (
              <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 text-xs text-slate-700 space-y-1">
                <span className="font-bold text-indigo-950">Explanation & Context:</span>
                <p className="leading-relaxed">{currentQ.explanation}</p>
              </div>
            )}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              onClick={() => setCurrentIndex(prev => Math.min(displayQuestions.length - 1, prev + 1))}
              disabled={currentIndex === displayQuestions.length - 1}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-xs font-semibold text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
