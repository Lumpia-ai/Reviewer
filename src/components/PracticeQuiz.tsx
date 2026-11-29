import React, { useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight, ArrowLeft, RotateCcw, Shuffle, Bookmark, Info, HelpCircle } from 'lucide-react';
import { Question } from '../types';

interface PracticeQuizProps {
  questions: Question[];
  onToggleFlag: (id: string) => void;
  onOpenGenerator: () => void;
}

export const PracticeQuiz: React.FC<PracticeQuizProps> = ({
  questions,
  onToggleFlag,
  onOpenGenerator
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [id: string]: string }>({});
  const [showExplanation, setShowExplanation] = useState<{ [id: string]: boolean }>({});
  const [fillInput, setFillInput] = useState('');
  const [shuffledList, setShuffledList] = useState<Question[]>(questions);

  React.useEffect(() => {
    setShuffledList(questions);
    setCurrentIndex(0);
    setAnswers({});
    setShowExplanation({});
    setFillInput('');
  }, [questions]);

  if (shuffledList.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs max-w-xl mx-auto my-8">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 mx-auto mb-4">
          <HelpCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">No Questions Ready Yet</h2>
        <p className="text-sm text-slate-500 mb-6">
          Upload your files and click "Generate Questions" to begin your interactive practice session.
        </p>
        <button
          onClick={onOpenGenerator}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-xs transition-all cursor-pointer"
        >
          Generate Questions Now
        </button>
      </div>
    );
  }

  const currentQ = shuffledList[currentIndex];
  const currentAnswer = answers[currentQ.id];
  const isAnswered = currentAnswer !== undefined;

  const handleSelectOption = (option: string) => {
    if (isAnswered) return;
    setAnswers(prev => ({ ...prev, [currentQ.id]: option }));
    setShowExplanation(prev => ({ ...prev, [currentQ.id]: true }));
  };

  const handleFillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fillInput.trim() || isAnswered) return;
    setAnswers(prev => ({ ...prev, [currentQ.id]: fillInput.trim() }));
    setShowExplanation(prev => ({ ...prev, [currentQ.id]: true }));
  };

  const handleShuffle = () => {
    const copy = [...shuffledList];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setShuffledList(copy);
    setCurrentIndex(0);
  };

  const handleRestart = () => {
    setAnswers({});
    setShowExplanation({});
    setFillInput('');
    setCurrentIndex(0);
  };

  // Determine correctness
  const isCorrect = (q: Question, ans: string): boolean => {
    if (!ans) return false;
    if (q.type === 'fill_in_the_blank') {
      return ans.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim();
    }
    return ans.trim() === q.correctAnswer.trim();
  };

  const answeredCount = Object.keys(answers).length;
  const correctCount = Object.keys(answers).filter(id => {
    const q = shuffledList.find(item => item.id === id);
    return q && isCorrect(q, answers[id]);
  }).length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header bar */}
      <div className="flex items-center justify-between bg-white rounded-2xl px-6 py-3.5 border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700">
            Question {currentIndex + 1} of {shuffledList.length}
          </span>
          <span className="text-xs text-slate-500 hidden sm:inline">
            Score: <strong className="text-emerald-600">{correctCount}</strong> / {answeredCount} answered
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleShuffle}
            title="Shuffle Questions"
            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
          </button>
          <button
            onClick={handleRestart}
            title="Reset Quiz"
            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => onToggleFlag(currentQ.id)}
            title="Bookmark / Flag question"
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              currentQ.flagged ? 'text-amber-500 bg-amber-50' : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${currentQ.flagged ? 'fill-amber-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
        <div
          className="bg-indigo-600 h-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / shuffledList.length) * 100}%` }}
        />
      </div>

      {/* Main Question Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-100">
          <span className="uppercase tracking-wider font-semibold text-slate-500">
            {currentQ.type.replace(/_/g, ' ')}
          </span>
          {currentQ.sourceFileName && (
            <span className="truncate max-w-[200px]" title={currentQ.sourceFileName}>
              Source: {currentQ.sourceFileName}
            </span>
          )}
        </div>

        {/* Question Text */}
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug whitespace-pre-wrap">
          {currentQ.question}
        </h3>

        {/* Options / Answer Input */}
        <div className="space-y-3 pt-2">
          {/* Multiple Choice Options */}
          {currentQ.type === 'multiple_choice' && currentQ.options && (
            <div className="space-y-2.5">
              {currentQ.options.map((opt, i) => {
                const isSelected = currentAnswer === opt;
                const isTargetCorrect = opt === currentQ.correctAnswer;
                let optionStyle = 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50 text-slate-800';

                if (isAnswered) {
                  if (isTargetCorrect) {
                    optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold ring-2 ring-emerald-500/20';
                  } else if (isSelected && !isTargetCorrect) {
                    optionStyle = 'border-red-400 bg-red-50 text-red-950';
                  } else {
                    optionStyle = 'border-slate-200 opacity-60 text-slate-500';
                  }
                }

                return (
                  <button
                    key={i}
                    onClick={() => handleSelectOption(opt)}
                    disabled={isAnswered}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${optionStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="text-sm">{opt}</span>
                    </div>

                    {isAnswered && isTargetCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    )}
                    {isAnswered && isSelected && !isTargetCorrect && (
                      <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* True / False Options */}
          {currentQ.type === 'true_false' && (
            <div className="grid grid-cols-2 gap-4">
              {['True', 'False'].map((tf) => {
                const isSelected = currentAnswer === tf;
                const isTargetCorrect = tf === currentQ.correctAnswer;
                let style = 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50 text-slate-800';

                if (isAnswered) {
                  if (isTargetCorrect) {
                    style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold ring-2 ring-emerald-500/20';
                  } else if (isSelected && !isTargetCorrect) {
                    style = 'border-red-400 bg-red-50 text-red-900';
                  } else {
                    style = 'border-slate-200 opacity-50';
                  }
                }

                return (
                  <button
                    key={tf}
                    onClick={() => handleSelectOption(tf)}
                    disabled={isAnswered}
                    className={`py-4 rounded-2xl border text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${style}`}
                  >
                    <span>{tf}</span>
                    {isAnswered && isTargetCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    {isAnswered && isSelected && !isTargetCorrect && <XCircle className="w-4 h-4 text-red-500" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Fill in the blank input */}
          {currentQ.type === 'fill_in_the_blank' && (
            <form onSubmit={handleFillSubmit} className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type the missing word or phrase..."
                  value={fillInput}
                  onChange={(e) => setFillInput(e.target.value)}
                  disabled={isAnswered}
                  className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                />
                {!isAnswered && (
                  <button
                    type="submit"
                    className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-2xl shadow-xs transition-colors cursor-pointer"
                  >
                    Submit
                  </button>
                )}
              </div>
              {isAnswered && (
                <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                  isCorrect(currentQ, currentAnswer)
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-medium'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}>
                  {isCorrect(currentQ, currentAnswer) ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Correct! Target answer: <strong>{currentQ.correctAnswer}</strong></span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                      <span>Incorrect. Your answer: "{currentAnswer}". Correct answer: <strong>{currentQ.correctAnswer}</strong></span>
                    </>
                  )}
                </div>
              )}
            </form>
          )}

          {/* Flashcard in practice mode */}
          {currentQ.type === 'flashcard' && (
            <div className="p-5 rounded-2xl bg-indigo-50/50 border border-indigo-100 text-center space-y-3">
              {!isAnswered ? (
                <button
                  onClick={() => {
                    setAnswers(prev => ({ ...prev, [currentQ.id]: 'revealed' }));
                    setShowExplanation(prev => ({ ...prev, [currentQ.id]: true }));
                  }}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs cursor-pointer"
                >
                  Reveal Flashcard Answer
                </button>
              ) : (
                <div className="space-y-2 text-left">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">Answer:</span>
                  <p className="text-sm text-slate-900 font-medium">{currentQ.correctAnswer}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Explanation Card */}
        {showExplanation[currentQ.id] && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 space-y-1.5 animate-in fade-in duration-200">
            <div className="flex items-center gap-1.5 font-bold text-slate-900">
              <Info className="w-4 h-4 text-indigo-600" />
              <span>Explanation & Reference</span>
            </div>
            <p className="leading-relaxed">{currentQ.explanation}</p>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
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
          onClick={() => setCurrentIndex(prev => Math.min(shuffledList.length - 1, prev + 1))}
          disabled={currentIndex === shuffledList.length - 1}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-xs font-semibold text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
        >
          <span>Next</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
