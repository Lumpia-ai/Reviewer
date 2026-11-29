import { UploadedFile, Question, QuizResult, QuizSettings } from '../types';

const STORAGE_KEYS = {
  FILES: 'revio_uploaded_files_v1',
  QUESTIONS: 'revio_questions_v1',
  RESULTS: 'revio_quiz_results_v1',
  SETTINGS: 'revio_settings_v1',
  API_KEY: 'revio_gemini_api_key_v1'
};

export const defaultSettings: QuizSettings = {
  questionCount: 10,
  selectedTypes: ['multiple_choice', 'flashcard', 'true_false', 'fill_in_the_blank'],
  selectedFileIds: [],
  useAI: false,
  geminiApiKey: '',
  geminiModel: 'gemini-1.5-flash',
  examTimeMinutes: 15,
  shuffle: true
};

export function loadSavedFiles(): UploadedFile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FILES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveFiles(files: UploadedFile[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.FILES, JSON.stringify(files));
  } catch (e) {
    console.warn('LocalStorage limit reached for files storage', e);
  }
}

export function loadSavedQuestions(): Question[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveQuestions(questions: Question[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(questions));
  } catch (e) {
    console.warn('LocalStorage limit reached for questions storage', e);
  }
}

export function loadQuizResults(): QuizResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RESULTS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveQuizResult(result: QuizResult): void {
  try {
    const existing = loadQuizResults();
    existing.unshift(result);
    localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify(existing.slice(0, 50)));
  } catch (e) {
    console.warn('Could not save quiz result', e);
  }
}

export function loadSavedSettings(): QuizSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    const key = localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...defaultSettings, ...parsed, geminiApiKey: key || parsed.geminiApiKey };
    }
    return { ...defaultSettings, geminiApiKey: key };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: QuizSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    if (settings.geminiApiKey !== undefined) {
      localStorage.setItem(STORAGE_KEYS.API_KEY, settings.geminiApiKey);
    }
  } catch {}
}

export function loadApiKey(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
  } catch {
    return '';
  }
}

export function saveApiKey(key: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.API_KEY, key);
  } catch {}
}
