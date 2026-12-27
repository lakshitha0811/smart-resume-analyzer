import React from 'react';
import { FileCheck2, ShieldCheck, Download, Printer, Sparkles, RotateCcw } from 'lucide-react';
import { PRESET_SAMPLES } from '../data/presets';
import { PresetSample } from '../types/resume';

interface HeaderProps {
  activePresetId: string | null;
  onSelectPreset: (preset: PresetSample) => void;
  onExportMarkdown: () => void;
  onExportJson: () => void;
  onPrint: () => void;
  onReset: () => void;
  hasResult: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activePresetId,
  onSelectPreset,
  onExportMarkdown,
  onExportJson,
  onPrint,
  onReset,
  hasResult,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Smart Resume Analyzer
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                <ShieldCheck className="h-3 w-3" />
                100% Client-Side
              </span>
            </div>
            <p className="text-xs text-slate-500">
              ATS scoring, JD keyword gap engine &amp; bullet impact studio
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
            <span className="hidden items-center gap-1 px-2 text-[11px] font-medium text-slate-500 md:inline-flex">
              <Sparkles className="h-3 w-3 text-indigo-500" />
              Try Sample:
            </span>
            {PRESET_SAMPLES.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    isActive
                      ? 'bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200'
                      : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {hasResult && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onExportMarkdown}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                title="Download Markdown audit report"
              >
                <Download className="h-3.5 w-3.5" />
                .MD
              </button>
              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                title="Download JSON audit report"
              >
                <Download className="h-3.5 w-3.5" />
                .JSON
              </button>
              <button
                type="button"
                onClick={onPrint}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                title="Print or save PDF report"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                title="Clear inputs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
