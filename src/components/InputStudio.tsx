import React, { useRef, useState } from 'react';
import { Upload, FileText, Briefcase, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { parseResumeFile } from '../utils/fileParser';

interface InputStudioProps {
  resumeText: string;
  jobDescription: string;
  uploadedFileName: string | null;
  onResumeChange: (text: string) => void;
  onJobDescriptionChange: (text: string) => void;
  onFileParsed: (text: string, fileName: string) => void;
  onAnalyze: () => void;
}

export const InputStudio: React.FC<InputStudioProps> = ({
  resumeText,
  jobDescription,
  uploadedFileName,
  onResumeChange,
  onJobDescriptionChange,
  onFileParsed,
  onAnalyze,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setParseError(null);
    setIsParsing(true);
    try {
      const parsed = await parseResumeFile(file);
      if (!parsed.text.trim()) {
        throw new Error(
          'No selectable text found in this file. If it is a scanned image PDF, paste the text directly below.',
        );
      }
      onFileParsed(parsed.text, parsed.fileName);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Unable to parse file.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const wordCount = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0;

  return (
    <section className="no-print space-y-4">
      {/* File Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`group cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/70'
            : 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50/80'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,.md"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = '';
          }}
        />

        <div className="mx-auto flex flex-col items-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:scale-105 group-hover:bg-indigo-100">
            {isParsing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">
              {isParsing
                ? 'Extracting text locally in your browser...'
                : 'Drop your resume here or click to upload'}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Supports <span className="font-medium text-slate-700">PDF, DOCX, TXT, MD</span> • Processed 100% locally
            </p>
          </div>
          {uploadedFileName && (
            <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-medium text-indigo-700">
              <FileText className="h-3.5 w-3.5" />
              Loaded: {uploadedFileName}
            </span>
          )}
        </div>
      </div>

      {parseError && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{parseError}</span>
        </div>
      )}

      {/* Resume Text Editor */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="resume-input" className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <FileText className="h-3.5 w-3.5 text-indigo-600" />
            Resume Content
          </label>
          <span className="font-mono-metric text-[11px] text-slate-500">
            {wordCount} words
          </span>
        </div>
        <textarea
          id="resume-input"
          value={resumeText}
          onChange={(e) => onResumeChange(e.target.value)}
          rows={11}
          placeholder="Paste your resume text here, or upload a PDF/DOCX above..."
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
        />
      </div>

      {/* Job Description Editor */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="jd-input" className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <Briefcase className="h-3.5 w-3.5 text-emerald-600" />
            Target Job Description
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium normal-case text-slate-500">
              Optional
            </span>
          </label>
        </div>
        <textarea
          id="jd-input"
          value={jobDescription}
          onChange={(e) => onJobDescriptionChange(e.target.value)}
          rows={6}
          placeholder="Paste the job description to unlock keyword gap analysis & tailored ATS match scoring..."
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
        />
      </div>

      <button
        type="button"
        onClick={onAnalyze}
        disabled={!resumeText.trim()}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
      >
        <Sparkles className="h-4 w-4" />
        Run Deep Resume Audit
      </button>
    </section>
  );
};
