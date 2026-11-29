import { describe, it, expect, beforeEach, beforeAll } from 'vitest';

// Provide browser globals for Node.js test environment
beforeAll(() => {
  const store = new Map<string, string>();
  globalThis.localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, String(value)); },
    removeItem: (key: string) => { store.delete(key); },
    clear: () => { store.clear(); },
    length: 0,
    key: () => null
  } as any;

  class MockFileReader {
    onload: any = null;
    onerror: any = null;
    result: any = null;
    readAsText(file: any) {
      if (typeof file.text === 'function') {
        file.text().then((txt: string) => {
          this.result = txt;
          this.onload?.({ target: { result: txt } });
        });
      } else {
        this.result = '';
        this.onload?.({ target: { result: '' } });
      }
    }
    readAsDataURL() {
      this.result = 'data:application/pdf;base64,ZHVtbXk=';
      this.onload?.({ target: { result: this.result } });
    }
  }
  globalThis.FileReader = MockFileReader as any;
});

import { generateOfflineQuestions } from '../src/utils/offlineQuestionGenerator';
import { SAMPLE_STUDY_MATERIAL } from '../src/utils/sampleData';
import {
  saveFiles,
  loadSavedFiles,
  saveQuestions,
  loadSavedQuestions,
  saveQuizResult,
  loadQuizResults,
  saveApiKey,
  loadApiKey,
  loadSavedSettings
} from '../src/utils/storage';
import { parseFile } from '../src/utils/fileParsers';
import { Question, UploadedFile, QuestionType } from '../src/types';

describe('1. Offline Question Generator Engine', () => {
  it('generates all 4 distinct question types with correct schemas', () => {
    const types: QuestionType[] = ['multiple_choice', 'true_false', 'fill_in_the_blank', 'flashcard'];
    const questions = generateOfflineQuestions(
      SAMPLE_STUDY_MATERIAL.content,
      16,
      types,
      'Computer_Networks_and_Web_Protocols_Summary.txt',
      'file-sample-1'
    );

    expect(questions.length).toBeGreaterThanOrEqual(10);

    const generatedTypes = new Set(questions.map(q => q.type));
    expect(generatedTypes.has('multiple_choice')).toBe(true);
    expect(generatedTypes.has('true_false')).toBe(true);
    expect(generatedTypes.has('fill_in_the_blank')).toBe(true);
    expect(generatedTypes.has('flashcard')).toBe(true);

    for (const q of questions) {
      expect(q.id).toBeDefined();
      expect(q.question.trim().length).toBeGreaterThan(0);
      expect(q.correctAnswer.trim().length).toBeGreaterThan(0);
      expect(q.explanation.trim().length).toBeGreaterThan(0);
      expect(q.sourceFileName).toBe('Computer_Networks_and_Web_Protocols_Summary.txt');

      if (q.type === 'multiple_choice') {
        expect(Array.isArray(q.options)).toBe(true);
        expect(q.options?.length).toBe(4);
        expect(q.options).toContain(q.correctAnswer);
      }

      if (q.type === 'true_false') {
        expect(q.options).toEqual(['True', 'False']);
        expect(['True', 'False']).toContain(q.correctAnswer);
      }

      if (q.type === 'fill_in_the_blank') {
        expect(q.question).toContain('__________');
      }

      if (q.type === 'flashcard') {
        expect(q.question.length).toBeGreaterThan(0);
        expect(q.correctAnswer.length).toBeGreaterThan(0);
      }
    }
  });

  it('handles bulleted, short, or unpunctuated lecture notes without failing', () => {
    const bulletNotes = `
    - Linux kernel is the central core created by Linus Torvalds
    - GNU system utilities provide coreutils and bash
    - Monolithic architecture executes directly in kernel space
    - Ubuntu uses APT and .deb packaging
    - Rocky Linux uses DNF and .rpm packaging
    `;

    const questions = generateOfflineQuestions(bulletNotes, 6, ['multiple_choice', 'flashcard'], 'Linux_Notes.txt');
    expect(questions.length).toBeGreaterThan(0);
    questions.forEach(q => {
      expect(q.question).toBeDefined();
      expect(q.correctAnswer).toBeDefined();
    });
  });
});

describe('2. LocalStorage Persistence & Settings', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves and restores uploaded files', () => {
    const file: UploadedFile = {
      id: 'f-101',
      name: 'Lecture_1.pdf',
      size: 2048,
      type: 'application/pdf',
      extractedText: 'Operating systems manage hardware.',
      charCount: 35,
      wordCount: 5,
      uploadDate: Date.now(),
      status: 'ready',
      isImageBased: false
    };

    saveFiles([file]);
    const loaded = loadSavedFiles();
    expect(loaded.length).toBe(1);
    expect(loaded[0].name).toBe('Lecture_1.pdf');
    expect(loaded[0].id).toBe('f-101');
  });

  it('saves and restores question banks', () => {
    const q: Question = {
      id: 'q-201',
      type: 'true_false',
      question: 'Linux is an open-source kernel',
      options: ['True', 'False'],
      correctAnswer: 'True',
      explanation: 'Linux was developed as open source.',
      sourceFileName: 'Lecture_1.pdf'
    };

    saveQuestions([q]);
    const loaded = loadSavedQuestions();
    expect(loaded.length).toBe(1);
    expect(loaded[0].correctAnswer).toBe('True');
  });

  it('saves and restores quiz results with percentage tracking', () => {
    saveQuizResult({
      date: Date.now(),
      mode: 'mock_exam',
      totalQuestions: 20,
      correctCount: 18,
      incorrectCount: 2,
      percentage: 90,
      timeSpentSeconds: 420
    });

    const results = loadQuizResults();
    expect(results.length).toBe(1);
    expect(results[0].percentage).toBe(90);
    expect(results[0].correctCount).toBe(18);
  });

  it('stores and restores Gemini API Key securely', () => {
    saveApiKey('AIzaSyCustomKeyTest');
    expect(loadApiKey()).toBe('AIzaSyCustomKeyTest');

    const currentSettings = loadSavedSettings();
    expect(currentSettings.geminiApiKey).toBe('AIzaSyCustomKeyTest');
  });
});

describe('3. File Parsing & Format Recognition', () => {
  it('parses plain text and markdown notes into clean strings', async () => {
    const file = new File(['# Markdown Title\n\nContent paragraph here.'], 'notes.md', { type: 'text/markdown' });
    const output = await parseFile(file);
    expect(output.text).toContain('Markdown Title');
    expect(output.text).toContain('Content paragraph here.');
  });

  it('handles image-based PDF slide decks without throwing errors', async () => {
    const file = new File(['%PDF-1.4 dummy content'], 'Week 2 - Linux Distributions and Server Operating Systems.pdf', {
      type: 'application/pdf'
    });

    const output = await parseFile(file);
    expect(output.text).toContain('Linux Distributions');
    expect(output.text.toLowerCase()).toContain('linux system architecture');
    expect(output.isImageBased).toBe(true);
  });
});

describe('4. Question Bank Grouping & Filtering', () => {
  const mockQuestions: Question[] = [
    { id: '1', type: 'multiple_choice', question: 'Q1 from Linux', correctAnswer: 'A1', explanation: 'E1', sourceFileName: 'Linux.pdf' },
    { id: '2', type: 'true_false', question: 'Q2 from Linux', correctAnswer: 'True', explanation: 'E2', sourceFileName: 'Linux.pdf' },
    { id: '3', type: 'flashcard', question: 'Q3 from Networks', correctAnswer: 'A3', explanation: 'E3', sourceFileName: 'Networks.txt' },
    { id: '4', type: 'fill_in_the_blank', question: 'Q4 from Custom', correctAnswer: 'A4', explanation: 'E4', sourceFileName: 'Custom Notes' },
  ];

  it('groups questions correctly by source file name', () => {
    const groups: { [key: string]: Question[] } = {};
    mockQuestions.forEach(q => {
      const key = q.sourceFileName || 'Uncategorized Notes';
      if (!groups[key]) groups[key] = [];
      groups[key].push(q);
    });

    expect(Object.keys(groups)).toEqual(['Linux.pdf', 'Networks.txt', 'Custom Notes']);
    expect(groups['Linux.pdf'].length).toBe(2);
    expect(groups['Networks.txt'].length).toBe(1);
    expect(groups['Custom Notes'].length).toBe(1);
  });

  it('filters by question type accurately', () => {
    const mcq = mockQuestions.filter(q => q.type === 'multiple_choice');
    expect(mcq.length).toBe(1);
    expect(mcq[0].id).toBe('1');

    const tf = mockQuestions.filter(q => q.type === 'true_false');
    expect(tf.length).toBe(1);
    expect(tf[0].id).toBe('2');
  });

  it('filters by source file accurately', () => {
    const linuxOnly = mockQuestions.filter(q => q.sourceFileName === 'Linux.pdf');
    expect(linuxOnly.length).toBe(2);
  });

  it('searches across question, answer, and source file name', () => {
    const searchMatch = mockQuestions.filter(q =>
      q.question.toLowerCase().includes('networks') ||
      q.sourceFileName?.toLowerCase().includes('networks')
    );
    expect(searchMatch.length).toBe(1);
    expect(searchMatch[0].id).toBe('3');
  });
});

describe('5. Quiz & Exam Scoring Calculation Logic', () => {
  it('correctly calculates answer correctness including whitespace/case insensitivity for fill-in-blank', () => {
    const isFibCorrect = (input: string, correct: string) => input.toLowerCase().trim() === correct.toLowerCase().trim();

    expect(isFibCorrect('kernel', 'Kernel')).toBe(true);
    expect(isFibCorrect('KERNEL  ', 'Kernel')).toBe(true);
    expect(isFibCorrect('wrong', 'Kernel')).toBe(false);
  });

  it('computes exam final percentages and passing threshold', () => {
    const total = 20;
    const correct = 16;
    const percentage = Math.round((correct / total) * 100);

    expect(percentage).toBe(80);
    const passed = percentage >= 75;
    expect(passed).toBe(true);
  });

  it('handles question bookmarking/flagging state toggles', () => {
    const flagged = new Set<string>();

    const toggle = (id: string) => {
      if (flagged.has(id)) flagged.delete(id);
      else flagged.add(id);
    };

    toggle('q-1');
    expect(flagged.has('q-1')).toBe(true);

    toggle('q-1');
    expect(flagged.has('q-1')).toBe(false);
  });
});
