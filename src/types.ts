export type QuestionType = 'multiple_choice' | 'true_false' | 'fill_in_the_blank' | 'flashcard';

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  extractedText: string;
  charCount: number;
  wordCount: number;
  uploadDate: number;
  status: 'idle' | 'parsing' | 'ready' | 'error';
  errorMessage?: string;
  isImageBased?: boolean;
  base64Data?: string;
  pageCount?: number;
}

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[]; // 4 options for multiple choice
  correctAnswer: string; // "True"/"False" for TF, option text for MCQ, target word for fill-in-blank, back text for flashcard
  explanation: string;
  sourceFileId?: string;
  sourceFileName?: string;
  userAnswer?: string;
  isCorrect?: boolean;
  flagged?: boolean;
  notes?: string;
}

export type ReviewMode = 'upload' | 'practice' | 'mock_exam' | 'flashcards' | 'question_bank';

export interface QuizSettings {
  questionCount: number;
  selectedTypes: QuestionType[];
  selectedFileIds: string[];
  useAI: boolean;
  geminiApiKey: string;
  geminiModel: string;
  examTimeMinutes: number;
  shuffle: boolean;
}

export interface QuizResult {
  date: number;
  mode: 'practice' | 'mock_exam';
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  percentage: number;
  timeSpentSeconds: number;
}
