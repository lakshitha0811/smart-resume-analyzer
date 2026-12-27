import React from 'react';
import { Award, Clock, FileStack, Zap } from 'lucide-react';
import { AnalysisResult } from '../types/resume';

interface ScoreDashboardProps {
  result: AnalysisResult;
}

export const ScoreDashboard: React.FC<ScoreDashboardProps> = ({ result }) => {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const progress = (result.overallScore / 100) * circumference;

  const scoreTone =
    result.overallScore >= 80
      ? {
          stroke: '#10b981',
          badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
          bar: 'bg-emerald-500',
        }
      : result.overallScore >= 65
        ? {
            stroke: '#4f46e5',
            badge: 'border-indigo-200 bg-indigo-50 text-indigo-700',
            bar: 'bg-indigo-500',
          }
        : {
            stroke: '#f59e0b',
            badge: 'border-amber-200 bg-amber-50 text-amber-700',
            bar: 'bg-amber-500',
          };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-6 md:flex-row md:items-center">
        {/* Radial Gauge */}
        <div className="flex shrink-0 items-center gap-5">
          <div className="relative h-32 w-32">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 128 128">
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="10"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke={scoreTone.stroke}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference - progress}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono-metric text-3xl font-bold tracking-tight text-slate-900">
                {result.overallScore}
              </span>
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                ATS Score
              </span>
            </div>
          </div>

          <div className="space-y-2 md:hidden">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${scoreTone.badge}`}
            >
              <Award className="h-3.5 w-3.5" />
              Grade {result.grade}
            </span>
            <p className="text-xs leading-relaxed text-slate-600">{result.verdict}</p>
          </div>
        </div>

        {/* Verdict & Quick Metrics */}
        <div className="flex-1 space-y-4">
          <div className="hidden items-start justify-between gap-3 md:flex">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-serif-display text-2xl text-slate-900">
                  Executive Readiness Audit
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${scoreTone.badge}`}
                >
                  Grade {result.grade}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{result.verdict}</p>
            </div>
          </div>

          {/* 4 Snapshot Pills */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <FileStack className="h-3.5 w-3.5 text-indigo-500" />
                Length
              </div>
              <div className="font-mono-metric mt-0.5 text-sm font-semibold text-slate-900">
                {result.stats.wordCount} words
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <Clock className="h-3.5 w-3.5 text-emerald-500" />
                Scan Time
              </div>
              <div className="font-mono-metric mt-0.5 text-sm font-semibold text-slate-900">
                ~{result.stats.estimatedReadingSeconds}s ({result.stats.pageEstimate}p)
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                Quantified
              </div>
              <div className="font-mono-metric mt-0.5 text-sm font-semibold text-slate-900">
                {result.stats.quantifiedBulletCount}/{result.stats.bulletCount} bullets
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <Award className="h-3.5 w-3.5 text-violet-500" />
                Skills Found
              </div>
              <div className="font-mono-metric mt-0.5 text-sm font-semibold text-slate-900">
                {result.allDetectedSkills.length} verified
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Dimension Breakdown Bars */}
      <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-5">
        {result.dimensions.map((dim) => {
          const pct = Math.round((dim.score / dim.maxScore) * 100);
          const barColor =
            pct >= 80 ? 'bg-emerald-500' : pct >= 60 ? 'bg-indigo-500' : 'bg-amber-500';
          return (
            <div key={dim.key} className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">{dim.label}</span>
                <span className="font-mono-metric text-xs font-bold text-slate-900">
                  {dim.score}/{dim.maxScore}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] leading-snug text-slate-500">{dim.summary}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
