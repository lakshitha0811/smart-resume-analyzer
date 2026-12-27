import React from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Mail,
  Phone,
  Linkedin,
  Globe,
  ListChecks,
} from 'lucide-react';
import { AnalysisResult } from '../types/resume';

interface ActionPlanProps {
  result: AnalysisResult;
}

export const ActionPlan: React.FC<ActionPlanProps> = ({ result }) => {
  const { recommendations, sections, contact, stats } = result;

  const priorityStyle = {
    high: 'border-rose-200 bg-rose-50 text-rose-700',
    medium: 'border-amber-200 bg-amber-50 text-amber-700',
    low: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  };

  return (
    <div className="space-y-5">
      {/* Prioritized Recommendations */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <ListChecks className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Prioritized Improvement Roadmap ({recommendations.length})
            </h3>
            <p className="text-xs text-slate-500">
              Ordered by estimated ATS score impact
            </p>
          </div>
        </div>

        {recommendations.length === 0 ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs font-medium text-emerald-800">
            No major blockers detected — your structure, metrics, and keyword alignment look strong!
          </div>
        ) : (
          <div className="space-y-3">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${priorityStyle[rec.priority]}`}
                    >
                      {rec.priority}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      {rec.category}
                    </span>
                  </div>
                  <span className="font-mono-metric rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                    {rec.estimatedGain}
                  </span>
                </div>
                <h4 className="mt-2 text-sm font-semibold text-slate-900">{rec.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{rec.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section & Contact Health Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600">
            ATS Section Checklist
          </h4>
          <div className="space-y-2">
            {sections.map((sec) => (
              <div
                key={sec.name}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  {sec.found ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <AlertCircle
                      className={`h-4 w-4 ${sec.required ? 'text-rose-500' : 'text-slate-400'}`}
                    />
                  )}
                  <span className="text-xs font-medium text-slate-800">{sec.name}</span>
                  {sec.required && (
                    <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                      Core
                    </span>
                  )}
                </div>
                <span className="font-mono-metric text-[11px] text-slate-500">
                  {sec.found ? `${sec.lineCount} lines` : 'Missing'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600">
            Contact &amp; Readability Diagnostics
          </h4>
          <div className="space-y-2">
            {[
              {
                label: 'Email Address',
                ok: contact.hasEmail,
                value: contact.email ?? 'Not detected',
                icon: <Mail className="h-3.5 w-3.5" />,
              },
              {
                label: 'Phone Number',
                ok: contact.hasPhone,
                value: contact.phone ?? 'Not detected',
                icon: <Phone className="h-3.5 w-3.5" />,
              },
              {
                label: 'LinkedIn Profile',
                ok: contact.hasLinkedIn,
                value: contact.linkedInUrl ?? 'Missing',
                icon: <Linkedin className="h-3.5 w-3.5" />,
              },
              {
                label: 'GitHub / Portfolio',
                ok: contact.hasGitHubOrPortfolio,
                value: contact.portfolioUrl ?? 'Missing',
                icon: <Globe className="h-3.5 w-3.5" />,
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2"
              >
                <span className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  {row.icon}
                  {row.label}
                </span>
                <span
                  className={`truncate text-xs font-medium ${
                    row.ok ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          {(stats.clichesFound.length > 0 || stats.repeatedWords.length > 0) && (
            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs text-amber-900">
              {stats.clichesFound.length > 0 && (
                <p>
                  <strong>Clichés detected:</strong> {stats.clichesFound.join(', ')}
                </p>
              )}
              {stats.repeatedWords.length > 0 && (
                <p className="mt-1">
                  <strong>Repeated words:</strong>{' '}
                  {stats.repeatedWords.map((r) => `${r.word} (${r.count}x)`).join(', ')}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
