import React, { useState, useEffect } from 'react';
import { X, Sparkles, CheckSquare, Settings2, Cpu, AlertTriangle, Layers, CheckCircle2, FileText } from 'lucide-react';
import { QuestionType, UploadedFile, Question } from '../types';
import { generateOfflineQuestions } from '../utils/offlineQuestionGenerator';
import { generateGeminiQuestions } from '../utils/geminiQuestionGenerator';

interface QuestionGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: UploadedFile[];
  apiKey: string;
  selectedModel: string;
  onQuestionsGenerated: (newQuestions: Question[]) => void;
}

export const QuestionGeneratorModal: React.FC<QuestionGeneratorModalProps> = ({
  isOpen,
  onClose,
  files,
  apiKey,
  selectedModel,
  onQuestionsGenerated
}) => {
  const [count, setCount] = useState<number>(10);
  const [useAI, setUseAI] = useState<boolean>(Boolean(apiKey));
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>([
    'multiple_choice',
    'true_false',
    'fill_in_the_blank',
    'flashcard'
  ]);
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync selected files whenever modal opens or files list updates
  useEffect(() => {
    if (isOpen) {
      const readyFiles = files.filter(f => f.status === 'ready' && f.extractedText && f.extractedText.trim().length > 0);
      setSelectedFileIds(readyFiles.map(f => f.id));
      setErrorMessage(null);
    }
  }, [isOpen, files]);

  if (!isOpen) return null;

  const readyFiles = files.filter(f => f.status === 'ready' && f.extractedText && f.extractedText.trim().length > 0);

  const toggleType = (type: QuestionType) => {
    if (selectedTypes.includes(type)) {
      if (selectedTypes.length > 1) {
        setSelectedTypes(selectedTypes.filter(t => t !== type));
      }
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const toggleFile = (id: string) => {
    if (selectedFileIds.includes(id)) {
      setSelectedFileIds(selectedFileIds.filter(fId => fId !== id));
    } else {
      setSelectedFileIds([...selectedFileIds, id]);
    }
  };

  const selectAllFiles = () => {
    setSelectedFileIds(readyFiles.map(f => f.id));
  };

  const deselectAllFiles = () => {
    setSelectedFileIds([]);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setErrorMessage(null);

    if (files.length === 0) {
      setErrorMessage('No files found. Please upload at least one study file or click "Try Sample Notes".');
      setIsGenerating(false);
      return;
    }

    if (readyFiles.length === 0) {
      const errorFiles = files.filter(f => f.status === 'error');
      if (errorFiles.length > 0) {
        setErrorMessage(`Error parsing "${errorFiles[0].name}": ${errorFiles[0].errorMessage || 'Could not extract text'}. Please try a .txt, .docx, or readable .pdf file.`);
      } else {
        setErrorMessage('The uploaded files contain no readable text. Please check the document contents.');
      }
      setIsGenerating(false);
      return;
    }

    // Determine target files: either user-selected, or all ready files if none explicitly selected
    let effectiveFileIds = selectedFileIds;
    if (effectiveFileIds.length === 0) {
      effectiveFileIds = readyFiles.map(f => f.id);
      setSelectedFileIds(effectiveFileIds);
    }

    const targetFiles = readyFiles.filter(f => effectiveFileIds.includes(f.id));
    if (targetFiles.length === 0) {
      setErrorMessage('Please check at least one valid file in the "Include Files" list below.');
      setIsGenerating(false);
      return;
    }

    // Combine texts
    const combinedText = targetFiles
      .map(f => `--- SOURCE FILE: ${f.name} ---\n${f.extractedText}`)
      .join('\n\n');

    try {
      let generated: Question[] = [];
      const primaryFileName = targetFiles.length === 1 ? targetFiles[0].name : `${targetFiles.length} Selected Files`;
      const pdfBase64 = targetFiles.find(f => f.base64Data)?.base64Data;

      if (useAI && apiKey) {
        generated = await generateGeminiQuestions(
          combinedText,
          count,
          selectedTypes,
          apiKey,
          selectedModel,
          primaryFileName,
          targetFiles[0]?.id || '',
          pdfBase64
        );
      } else {
        generated = generateOfflineQuestions(
          combinedText,
          count,
          selectedTypes,
          primaryFileName
        );
      }

      if (generated.length === 0) {
        throw new Error('Could not generate questions. The file may contain too little structured text.');
      }

      onQuestionsGenerated(generated);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Generation failed. Try using the Smart Offline Extractor mode.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Sparkles className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Question Generator</h3>
              <p className="text-xs text-slate-500">Configure quiz formats and question counts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {errorMessage && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMessage}</span>
            </div>
          )}

          {/* Engine Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Generation Engine
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setUseAI(false)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  !useAI
                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold text-xs text-slate-900 mb-0.5">
                  <Cpu className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Smart Offline Extractor</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Instant, 100% offline, extracts definitions & cloze deletions directly
                </p>
              </button>

              <button
                type="button"
                onClick={() => setUseAI(true)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  useAI
                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold text-xs text-slate-900 mb-0.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Gemini AI Engine</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Deep conceptual questions, distractors & rationales
                </p>
              </button>
            </div>
            {useAI && !apiKey && (
              <p className="mt-2 text-[11px] text-amber-600 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                No API key set yet. Click "Set Gemini Key" on top bar, or use the offline mode!
              </p>
            )}
          </div>

          {/* Target File Sources */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Source Files ({files.length})
              </label>
              {readyFiles.length > 1 && (
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={selectAllFiles}
                    className="text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer"
                  >
                    Select All
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={deselectAllFiles}
                    className="text-slate-500 hover:text-slate-700 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {files.length === 0 ? (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
                No files uploaded yet. Please upload files or load sample notes first.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {files.map((file) => {
                  const isReady = file.status === 'ready' && file.extractedText?.trim().length > 0;
                  const isChecked = selectedFileIds.includes(file.id);

                  return (
                    <label
                      key={file.id}
                      className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                        !isReady
                          ? 'bg-red-50/50 border-red-200 text-red-700 opacity-80'
                          : isChecked
                          ? 'bg-indigo-50/60 border-indigo-200 text-indigo-950 font-medium'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 pr-2">
                        <input
                          type="checkbox"
                          disabled={!isReady}
                          checked={isChecked}
                          onChange={() => toggleFile(file.id)}
                          className="rounded text-indigo-600 focus:ring-indigo-500 shrink-0 cursor-pointer"
                        />
                        <FileText className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        <span className="truncate">{file.name}</span>
                      </div>

                      <div className="shrink-0 flex items-center gap-2 text-[10px]">
                        {isReady ? (
                          <span className="px-1.5 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                            {file.wordCount.toLocaleString()} words
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 font-semibold">
                            Parse Error
                          </span>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Question Count Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Number of Questions
              </label>
              <span className="text-xs font-bold px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md">
                {count} questions
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="40"
              step="5"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>5</span>
              <span>15</span>
              <span>25</span>
              <span>40</span>
            </div>
          </div>

          {/* Question Types */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Question Types Included
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => toggleType('multiple_choice')}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                  selectedTypes.includes('multiple_choice')
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CheckSquare className="w-4 h-4 text-indigo-600" />
                <span>Multiple Choice</span>
              </button>

              <button
                type="button"
                onClick={() => toggleType('true_false')}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                  selectedTypes.includes('true_false')
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CheckSquare className="w-4 h-4 text-indigo-600" />
                <span>True / False</span>
              </button>

              <button
                type="button"
                onClick={() => toggleType('fill_in_the_blank')}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                  selectedTypes.includes('fill_in_the_blank')
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CheckSquare className="w-4 h-4 text-indigo-600" />
                <span>Fill in the Blank</span>
              </button>

              <button
                type="button"
                onClick={() => toggleType('flashcard')}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                  selectedTypes.includes('flashcard')
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CheckSquare className="w-4 h-4 text-indigo-600" />
                <span>Flashcards</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 p-4 px-6 bg-slate-50/70 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 rounded-xl cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating || (useAI && !apiKey)}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-sm font-semibold rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Generating {count} Questions...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Questions</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
