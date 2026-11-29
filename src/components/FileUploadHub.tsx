import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, Trash2, Eye, Sparkles, AlertCircle, CheckCircle2, BookOpen, Layers, Loader2, Edit3, Save } from 'lucide-react';
import { UploadedFile } from '../types';
import { parseFile } from '../utils/fileParsers';
import { SAMPLE_STUDY_MATERIAL } from '../utils/sampleData';

interface FileUploadHubProps {
  files: UploadedFile[];
  onAddFiles: (newFiles: UploadedFile[]) => void;
  onRemoveFile: (fileId: string) => void;
  onOpenGenerator: () => void;
  questionCount: number;
}

export const FileUploadHub: React.FC<FileUploadHubProps> = ({
  files,
  onAddFiles,
  onRemoveFile,
  onOpenGenerator,
  questionCount
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentProgress, setCurrentProgress] = useState<string>('');
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);
  const [editingText, setEditingText] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await processFiles(Array.from(e.target.files));
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const processFiles = async (fileList: File[]) => {
    setIsProcessing(true);
    const parsedFiles: UploadedFile[] = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const fileId = `file-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      setCurrentProgress(`Processing ${file.name} (${i + 1}/${fileList.length})...`);

      try {
        const output = await parseFile(file, (msg) => {
          setCurrentProgress(`${file.name}: ${msg}`);
        });

        const words = output.text.trim() ? output.text.trim().split(/\s+/).length : 0;
        parsedFiles.push({
          id: fileId,
          name: file.name,
          size: file.size,
          type: file.type || file.name.split('.').pop() || 'unknown',
          extractedText: output.text,
          charCount: output.text.length,
          wordCount: words,
          uploadDate: Date.now(),
          status: 'ready',
          isImageBased: output.isImageBased,
          base64Data: output.base64Data,
          pageCount: output.pageCount
        });
      } catch (err: any) {
        parsedFiles.push({
          id: fileId,
          name: file.name,
          size: file.size,
          type: file.type || 'unknown',
          extractedText: '',
          charCount: 0,
          wordCount: 0,
          uploadDate: Date.now(),
          status: 'error',
          errorMessage: err.message || 'Failed to extract text from file.'
        });
      }
    }

    onAddFiles(parsedFiles);
    setIsProcessing(false);
    setCurrentProgress('');
  };

  const loadSampleNotes = () => {
    const fileId = `sample-${Date.now()}`;
    const text = SAMPLE_STUDY_MATERIAL.content;
    const words = text.trim().split(/\s+/).length;
    const sampleFile: UploadedFile = {
      id: fileId,
      name: SAMPLE_STUDY_MATERIAL.name,
      size: new Blob([text]).size,
      type: 'text/plain',
      extractedText: text,
      charCount: text.length,
      wordCount: words,
      uploadDate: Date.now(),
      status: 'ready'
    };
    onAddFiles([sampleFile]);
  };

  const openPreview = (file: UploadedFile) => {
    setPreviewFile(file);
    setEditingText(file.extractedText);
    setIsEditing(false);
  };

  const saveEditedText = () => {
    if (!previewFile) return;
    previewFile.extractedText = editingText;
    previewFile.wordCount = editingText.trim() ? editingText.trim().split(/\s+/).length : 0;
    previewFile.charCount = editingText.length;
    setIsEditing(false);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Banner / Header */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-medium text-indigo-100">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Turn Any Study Material Into Smart Quizzes</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Upload Review Materials & Notes
          </h1>
          <p className="text-sm text-indigo-100 leading-relaxed">
            Upload presentation slide decks (.pptx, .pdf), study guides (.docx), plain text notes (.txt, .md), or image notes (.png, .jpg). Includes automated OCR and slide analysis!
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <button
            onClick={loadSampleNotes}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>Try Sample Notes</span>
          </button>
          
          <button
            onClick={onOpenGenerator}
            disabled={files.length === 0}
            className={`w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg ${
              files.length > 0
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer shadow-amber-500/20 hover:scale-[1.02]'
                : 'bg-white/20 text-white/50 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate Quiz ({questionCount} created)</span>
          </button>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleFileDrop}
        onClick={() => !isProcessing && fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center transition-all ${
          isProcessing
            ? 'border-indigo-400 bg-indigo-50/50 cursor-wait'
            : isDragging
            ? 'border-indigo-500 bg-indigo-50/70 scale-[0.99] cursor-pointer'
            : 'border-slate-300 hover:border-indigo-400 bg-white hover:bg-slate-50/50 cursor-pointer'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.pptx,.txt,.md,.markdown,.png,.jpg,.jpeg,.webp"
          onChange={handleFileInputChange}
          className="hidden"
          disabled={isProcessing}
        />

        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner">
            {isProcessing ? (
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            ) : (
              <UploadCloud className="w-8 h-8" />
            )}
          </div>

          <div className="space-y-1">
            <p className="text-base font-semibold text-slate-800">
              {isProcessing ? currentProgress || 'Processing documents...' : 'Click to upload files, or drag & drop multiple files here'}
            </p>
            <p className="text-xs text-slate-500">
              Supports <strong className="text-slate-700">PDF (.pdf)</strong> (including scanned/image presentations), <strong className="text-slate-700">Word (.docx)</strong>, <strong className="text-slate-700">PowerPoint (.pptx)</strong>, and <strong className="text-slate-700">Notes/Images (.txt, .md, .png, .jpg)</strong>
            </p>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-600">
              Batch processing supported
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700">
              Slide Deck & Image Support
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700">
              100% Client-Side Privacy
            </span>
          </div>
        </div>
      </div>

      {/* Uploaded Files List */}
      {files.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">
                Uploaded Study Files ({files.length})
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              Total Words: {files.reduce((acc, f) => acc + f.wordCount, 0).toLocaleString()}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {files.map((file) => (
              <div
                key={file.id}
                className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                    <FileText className="w-5 h-5 text-indigo-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate" title={file.name}>
                      {file.name}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>{formatFileSize(file.size)}</span>
                      <span>•</span>
                      {file.pageCount ? (
                        <span>{file.pageCount} slides/pages</span>
                      ) : (
                        <span>{file.wordCount.toLocaleString()} words</span>
                      )}
                      <span>•</span>
                      {file.status === 'ready' && (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {file.isImageBased ? 'Visual Deck Ready' : 'Parsed'}
                        </span>
                      )}
                      {file.status === 'error' && (
                        <span className="inline-flex items-center gap-1 text-red-500 font-medium" title={file.errorMessage}>
                          <AlertCircle className="w-3.5 h-3.5" />
                          {file.errorMessage || 'Error'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {file.extractedText && (
                    <button
                      onClick={() => openPreview(file)}
                      title="Preview / Edit extracted text"
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => onRemoveFile(file.id)}
                    title="Remove file"
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* File Text Preview / Edit Modal */}
      {previewFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-100">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <h3 className="font-semibold text-slate-900 text-sm truncate max-w-md">
                  {previewFile.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {previewFile.wordCount.toLocaleString()} words ({previewFile.charCount.toLocaleString()} characters)
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Notes</span>
                  </button>
                ) : (
                  <button
                    onClick={saveEditedText}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </button>
                )}
                <button
                  onClick={() => setPreviewFile(null)}
                  className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1 font-mono text-xs text-slate-700 bg-slate-50/70 leading-relaxed select-text">
              {isEditing ? (
                <textarea
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  className="w-full h-full min-h-[300px] bg-white border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-xs leading-relaxed"
                />
              ) : (
                <pre className="whitespace-pre-wrap font-sans text-xs">{previewFile.extractedText}</pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
