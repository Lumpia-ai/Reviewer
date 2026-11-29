import { Question, QuestionType } from '../types';

interface DefinitionMatch {
  term: string;
  definition: string;
  sentence: string;
}

export function generateOfflineQuestions(
  text: string,
  requestedCount: number,
  types: QuestionType[],
  sourceFileName: string = 'Uploaded File',
  sourceFileId: string = ''
): Question[] {
  if (!text || text.trim().length === 0) return [];

  const sentences = extractCleanSentences(text);
  const definitions = extractDefinitions(sentences);
  const keywords = extractKeywords(text);

  const questions: Question[] = [];
  const selectedTypes = types.length > 0 ? types : (['multiple_choice', 'flashcard', 'true_false', 'fill_in_the_blank'] as QuestionType[]);

  let index = 0;
  const maxAttempts = Math.max(requestedCount * 4, 60);
  let attempts = 0;

  while (questions.length < requestedCount && attempts < maxAttempts) {
    attempts++;
    const type = selectedTypes[index % selectedTypes.length];
    index++;

    let q: Question | null = null;

    switch (type) {
      case 'multiple_choice':
        q = createMultipleChoiceQuestion(definitions, sentences, keywords, questions.length + 1, sourceFileName, sourceFileId);
        break;
      case 'flashcard':
        q = createFlashcard(definitions, sentences, questions.length + 1, sourceFileName, sourceFileId);
        break;
      case 'true_false':
        q = createTrueFalseQuestion(sentences, definitions, questions.length + 1, sourceFileName, sourceFileId);
        break;
      case 'fill_in_the_blank':
        q = createFillInTheBlankQuestion(sentences, keywords, questions.length + 1, sourceFileName, sourceFileId);
        break;
    }

    if (q && !questions.some(existing => existing.question === q?.question)) {
      questions.push(q);
    }
  }

  // Fallback: If still under count, fill in from any available sentences
  if (questions.length < requestedCount && sentences.length > 0) {
    for (let i = 0; i < sentences.length && questions.length < requestedCount; i++) {
      const s = sentences[i];
      const fallbackQ: Question = {
        id: `q-fallback-${questions.length + 1}-${Date.now()}`,
        type: 'true_false',
        question: `True or False: "${s}"`,
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: `Stated in document: "${s}"`,
        sourceFileName,
        sourceFileId
      };
      if (!questions.some(existing => existing.question === fallbackQ.question)) {
        questions.push(fallbackQ);
      }
    }
  }

  return shuffleArray(questions);
}

function extractCleanSentences(text: string): string[] {
  // Strip page/slide headers
  const cleaned = text.replace(/\[(Page|Slide)\s+\d+\]/gi, '\n');

  // Split on periods followed by space/capital OR on newlines/bullet points
  const rawSegments = cleaned.split(/(?:\r?\n|(?<=[.?!])\s+(?=[A-Z0-9]))/g);

  const sentences = rawSegments
    .map(s => s.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter(s => s.length >= 15 && s.length <= 400 && !s.startsWith('http') && !s.startsWith('---'));

  return sentences.length > 0 ? sentences : [text.slice(0, 200).trim()];
}

function extractDefinitions(sentences: string[]): DefinitionMatch[] {
  const results: DefinitionMatch[] = [];

  const patterns = [
    /^([A-Z0-9][A-Za-z0-9\s\-()]{1,40})\s+(?:is defined as|refers to|is characterized by|is known as|describes)\s+(.+)$/i,
    /^([A-Z0-9][A-Za-z0-9\s\-()]{1,40})\s+(?:is a|is an|is the|are the|are)\s+([a-z0-9].{10,})$/i,
    /^([A-Z0-9][A-Za-z0-9\s\-()]{1,40}):\s+([A-Za-z0-9].{10,})$/,
    /^([A-Z0-9][A-Za-z0-9\s\-()]{1,40})\s*-\s*([A-Za-z0-9].{10,})$/
  ];

  for (const sentence of sentences) {
    for (const pattern of patterns) {
      const match = sentence.match(pattern);
      if (match) {
        const term = match[1].trim();
        let definition = match[2].trim();
        if (!definition.endsWith('.')) definition += '.';
        if (term.split(' ').length <= 6 && !term.toLowerCase().startsWith('this') && !term.toLowerCase().startsWith('it')) {
          results.push({ term, definition, sentence });
          break;
        }
      }
    }
  }

  return results;
}

function extractKeywords(text: string): string[] {
  const words = text.match(/\b[A-Za-z][a-z]{3,20}\b/g) || [];
  const stopWords = new Set([
    'about', 'above', 'across', 'after', 'again', 'against', 'almost', 'along',
    'already', 'also', 'although', 'always', 'among', 'another', 'because',
    'before', 'between', 'both', 'could', 'during', 'either', 'every', 'first',
    'following', 'great', 'however', 'important', 'include', 'including',
    'into', 'like', 'many', 'might', 'more', 'most', 'much', 'never', 'often',
    'other', 'several', 'should', 'since', 'some', 'still', 'such', 'than',
    'that', 'their', 'them', 'then', 'there', 'these', 'they', 'this', 'those',
    'through', 'under', 'until', 'upon', 'used', 'using', 'very', 'what',
    'when', 'where', 'which', 'while', 'with', 'within', 'without', 'would'
  ]);

  const freqMap: { [word: string]: number } = {};
  for (const w of words) {
    const lower = w.toLowerCase();
    if (!stopWords.has(lower)) {
      freqMap[lower] = (freqMap[lower] || 0) + 1;
    }
  }

  return Object.keys(freqMap)
    .sort((a, b) => freqMap[b] - freqMap[a])
    .map(k => k.charAt(0).toUpperCase() + k.slice(1));
}

function createMultipleChoiceQuestion(
  definitions: DefinitionMatch[],
  sentences: string[],
  keywords: string[],
  index: number,
  sourceFileName: string,
  sourceFileId: string
): Question | null {
  if (definitions.length > 0 && Math.random() > 0.35) {
    const def = definitions[Math.floor(Math.random() * definitions.length)];
    const correctAnswer = def.term;
    
    const otherTerms = definitions
      .map(d => d.term)
      .filter(t => t !== correctAnswer);
    
    const distractors = otherTerms.length >= 3 
      ? shuffleArray(otherTerms).slice(0, 3) 
      : shuffleArray(keywords.filter(k => k !== correctAnswer)).slice(0, 3);

    while (distractors.length < 3) {
      distractors.push(`Alternative Concept ${distractors.length + 1}`);
    }

    const options = shuffleArray([correctAnswer, ...distractors]);

    return {
      id: `q-mcq-${index}-${Date.now()}-${Math.random()}`,
      type: 'multiple_choice',
      question: `Which concept or term matches the description: "${def.definition}"?`,
      options,
      correctAnswer,
      explanation: `Reference: ${def.term} is described as "${def.definition}"`,
      sourceFileName,
      sourceFileId
    };
  }

  if (sentences.length > 0) {
    const sentence = sentences[Math.floor(Math.random() * sentences.length)];
    const wordsInSentence = sentence.match(/\b[A-Za-z]{4,}\b/g) || [];
    
    if (wordsInSentence.length > 0) {
      // Pick a prominent word
      const targetWord = wordsInSentence.find(w => keywords.some(k => k.toLowerCase() === w.toLowerCase())) || wordsInSentence[0];
      const masked = sentence.replace(new RegExp(`\\b${escapeRegExp(targetWord)}\\b`, 'i'), '__________');
      const distractors = shuffleArray(keywords.filter(k => k.toLowerCase() !== targetWord.toLowerCase())).slice(0, 3);
      
      while (distractors.length < 3) {
        distractors.push(`Factor ${distractors.length + 1}`);
      }

      const options = shuffleArray([targetWord, ...distractors]);

      return {
        id: `q-mcq-${index}-${Date.now()}-${Math.random()}`,
        type: 'multiple_choice',
        question: `Complete the sentence: "${masked}"`,
        options,
        correctAnswer: targetWord,
        explanation: `Original statement: "${sentence}"`,
        sourceFileName,
        sourceFileId
      };
    }
  }

  return null;
}

function createFlashcard(
  definitions: DefinitionMatch[],
  sentences: string[],
  index: number,
  sourceFileName: string,
  sourceFileId: string
): Question | null {
  if (definitions.length > 0) {
    const def = definitions[Math.floor(Math.random() * definitions.length)];
    return {
      id: `q-fc-${index}-${Date.now()}-${Math.random()}`,
      type: 'flashcard',
      question: def.term,
      correctAnswer: def.definition,
      explanation: `Source context: ${def.sentence}`,
      sourceFileName,
      sourceFileId
    };
  }

  if (sentences.length > 0) {
    const sentence = sentences[Math.floor(Math.random() * sentences.length)];
    const parts = sentence.split(/,|;|-|:/);
    if (parts.length >= 2 && parts[0].length >= 10 && parts[1].length >= 10) {
      return {
        id: `q-fc-${index}-${Date.now()}-${Math.random()}`,
        type: 'flashcard',
        question: parts[0].trim(),
        correctAnswer: parts.slice(1).join(', ').trim(),
        explanation: `Source sentence: "${sentence}"`,
        sourceFileName,
        sourceFileId
      };
    }
  }

  return null;
}

function createTrueFalseQuestion(
  sentences: string[],
  definitions: DefinitionMatch[],
  index: number,
  sourceFileName: string,
  sourceFileId: string
): Question | null {
  const isTrue = Math.random() > 0.45;

  if (isTrue && sentences.length > 0) {
    const sentence = sentences[Math.floor(Math.random() * sentences.length)];
    return {
      id: `q-tf-${index}-${Date.now()}-${Math.random()}`,
      type: 'true_false',
      question: `True or False: "${sentence}"`,
      options: ['True', 'False'],
      correctAnswer: 'True',
      explanation: `True. From your study material: "${sentence}"`,
      sourceFileName,
      sourceFileId
    };
  } else if (!isTrue && definitions.length >= 2) {
    const idx1 = Math.floor(Math.random() * definitions.length);
    let idx2 = (idx1 + 1) % definitions.length;
    const def1 = definitions[idx1];
    const def2 = definitions[idx2];

    const alteredStatement = `${def1.term} refers to ${def2.definition}`;

    return {
      id: `q-tf-${index}-${Date.now()}-${Math.random()}`,
      type: 'true_false',
      question: `True or False: "${alteredStatement}"`,
      options: ['True', 'False'],
      correctAnswer: 'False',
      explanation: `False. In reality, ${def1.term} is "${def1.definition}", whereas "${def2.definition}" refers to ${def2.term}.`,
      sourceFileName,
      sourceFileId
    };
  } else if (sentences.length > 0) {
    const sentence = sentences[Math.floor(Math.random() * sentences.length)];
    return {
      id: `q-tf-${index}-${Date.now()}-${Math.random()}`,
      type: 'true_false',
      question: `True or False: "${sentence}"`,
      options: ['True', 'False'],
      correctAnswer: 'True',
      explanation: `True. This is stated in your uploaded material.`,
      sourceFileName,
      sourceFileId
    };
  }

  return null;
}

function createFillInTheBlankQuestion(
  sentences: string[],
  keywords: string[],
  index: number,
  sourceFileName: string,
  sourceFileId: string
): Question | null {
  if (sentences.length === 0) return null;

  const eligibleSentences = sentences.filter(s => s.length >= 25 && s.length <= 250);
  const sentence = eligibleSentences[Math.floor(Math.random() * (eligibleSentences.length || 1))] || sentences[0];
  
  const words = sentence.match(/\b[A-Za-z]{4,}\b/g) || [];
  const keywordCandidates = words.filter(w => 
    keywords.some(k => k.toLowerCase() === w.toLowerCase()) || (w.length >= 5 && /^[A-Z]/.test(w))
  );

  const targetWord = keywordCandidates.length > 0 
    ? keywordCandidates[0] 
    : (words.length > 0 ? words[Math.floor(words.length / 2)] : '');

  if (!targetWord) return null;

  const maskedSentence = sentence.replace(new RegExp(`\\b${escapeRegExp(targetWord)}\\b`, 'i'), '__________');

  return {
    id: `q-fib-${index}-${Date.now()}-${Math.random()}`,
    type: 'fill_in_the_blank',
    question: `Fill in the missing word:\n\n"${maskedSentence}"`,
    correctAnswer: targetWord,
    explanation: `The missing word is "${targetWord}". Full statement: "${sentence}"`,
    sourceFileName,
    sourceFileId
  };
}

function shuffleArray<T>(array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeRegExp(string: string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
