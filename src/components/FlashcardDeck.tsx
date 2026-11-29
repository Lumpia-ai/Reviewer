import React, { useState } from 'react';
import { RotateCw, Check, X, Shuffle, RotateCcw, Sparkles, BookOpen } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Question } from '../types';

interface FlashcardDeckProps {
  questions: Question[];
  onOpenGenerator: () => void;
}

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({
  questions,
  onOpenGenerator
}) => {
  const [cards, setCards] = useState<Question[]>(questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCards, setKnownCards] = useState<Set<string>>(new Set());
  const [reviewAgainCards, setReviewAgainCards] = useState<Set<string>>(new Set());

  React.useEffect(() => {
    setCards(questions);
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnownCards(new Set());
    setReviewAgainCards(new Set());
  }, [questions]);

  if (cards.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs max-w-xl mx-auto my-8">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 mx-auto mb-4">
          <BookOpen className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">No Flashcards Available</h2>
        <p className="text-sm text-slate-500 mb-6">
          Upload documents and generate flashcards to start active recall memorization.
        </p>
        <button
          onClick={onOpenGenerator}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-xs transition-all cursor-pointer"
        >
          Generate Flashcards
        </button>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Completed round
      if (knownCards.size >= cards.length * 0.7) {
        try {
          confetti({ particleCount: 70, spread: 60 });
        } catch {}
      }
    }
  };

  const markKnown = () => {
    setKnownCards(prev => new Set(prev).add(currentCard.id));
    setReviewAgainCards(prev => {
      const next = new Set(prev);
      next.delete(currentCard.id);
      return next;
    });
    handleNext();
  };

  const markReviewAgain = () => {
    setReviewAgainCards(prev => new Set(prev).add(currentCard.id));
    setKnownCards(prev => {
      const next = new Set(prev);
      next.delete(currentCard.id);
      return next;
    });
    handleNext();
  };

  const handleShuffle = () => {
    const copy = [...cards];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setCards(copy);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnownCards(new Set());
    setReviewAgainCards(new Set());
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between bg-white rounded-2xl px-6 py-3.5 border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700">
            Card {currentIndex + 1} of {cards.length}
          </span>
          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="text-emerald-600 font-semibold">✓ {knownCards.size} Mastered</span>
            <span>•</span>
            <span className="text-amber-600 font-semibold">↻ {reviewAgainCards.size} Needs Review</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleShuffle}
            title="Shuffle Cards"
            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
          </button>
          <button
            onClick={handleRestart}
            title="Restart Deck"
            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
        <div
          className="bg-indigo-600 h-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
        />
      </div>

      {/* 3D Flashcard Flip Card */}
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="w-full min-h-[340px] cursor-pointer perspective-1000 select-none"
      >
        <div
          className={`relative w-full min-h-[340px] rounded-3xl p-8 border border-slate-200/80 shadow-md transition-all duration-300 flex flex-col justify-between ${
            isFlipped
              ? 'bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 text-white'
              : 'bg-white text-slate-900 hover:shadow-lg'
          }`}
        >
          {/* Card Top Label */}
          <div className="flex items-center justify-between text-xs opacity-70">
            <span className="uppercase tracking-widest font-bold">
              {isFlipped ? 'Answer / Explanation' : 'Question / Concept'}
            </span>
            <div className="flex items-center gap-1">
              <RotateCw className="w-3.5 h-3.5" />
              <span>Click to flip</span>
            </div>
          </div>

          {/* Main Card Content */}
          <div className="my-auto py-6 text-center space-y-4">
            <h3 className="text-xl sm:text-2xl font-bold leading-relaxed whitespace-pre-wrap">
              {isFlipped ? currentCard.correctAnswer : currentCard.question}
            </h3>

            {isFlipped && currentCard.explanation && (
              <p className="text-xs text-indigo-200 max-w-lg mx-auto leading-relaxed pt-2 border-t border-indigo-700/50">
                {currentCard.explanation}
              </p>
            )}
          </div>

          {/* Card Bottom Meta */}
          <div className="text-center text-[11px] opacity-60 truncate">
            {currentCard.sourceFileName ? `Source: ${currentCard.sourceFileName}` : 'Review Card'}
          </div>
        </div>
      </div>

      {/* Self-Rating Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={markReviewAgain}
          className="py-3.5 px-4 rounded-2xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
          <span>Still Learning (Review Again)</span>
        </button>

        <button
          onClick={markKnown}
          className="py-3.5 px-4 rounded-2xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>Got It! (Mastered)</span>
        </button>
      </div>
    </div>
  );
};
