import React, { useState } from 'react';
import { CheckCircle2, XCircle, Layers, Copy, Check, Target } from 'lucide-react';
import { AnalysisResult } from '../types/resume';

interface SkillsGapPanelProps {
  result: AnalysisResult;
}

export const SkillsGapPanel: React.FC<SkillsGapPanelProps> = ({ result }) => {
  const [copiedMissing, setCopiedMissing] = useState(false);
  const { jobMatch, skillsByCategory } = result;

  const copyMissingSkills = () => {
    if (!jobMatch.missingSkills.length) return;
    void navigator.clipboard.writeText(jobMatch.missingSkills.join(', '));
    setCopiedMissing(true);
    setTimeout(() => setCopiedMissing(false), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Job Description Match Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Target className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Target Job Description Alignment
              </h3>
              <p className="text-xs text-slate-500">
                {jobMatch.hasJobDescription
                  ? `Comparing ${jobMatch.jdSkillCount} technical requirements & domain terms against your resume`
                  : 'Paste a target Job Description on the left to unlock exact skill-gap diagnostics'}
              </p>
            </div>
          </div>

          {jobMatch.hasJobDescription && (
            <div className="flex items-center gap-2">
              <span className="font-mono-metric rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-bold text-indigo-700">
                {jobMatch.matchScore}% Match
              </span>
            </div>
          )}
        </div>

        {jobMatch.hasJobDescription && (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {/* Matched Skills */}
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Matched Skills ({jobMatch.matchedSkills.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {jobMatch.matchedSkills.length > 0 ? (
                  jobMatch.matchedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-medium text-emerald-800"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">No direct JD skill matches yet.</p>
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-800">
                  <XCircle className="h-4 w-4 text-rose-600" />
                  Missing JD Skills ({jobMatch.missingSkills.length})
                </span>
                {jobMatch.missingSkills.length > 0 && (
                  <button
                    type="button"
                    onClick={copyMissingSkills}
                    className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-2 py-0.5 text-[11px] font-medium text-rose-700 hover:bg-rose-50"
                  >
                    {copiedMissing ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedMissing ? 'Copied' : 'Copy all'}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {jobMatch.missingSkills.length > 0 ? (
                  jobMatch.missingSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-700"
                    >
                      + {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs font-medium text-emerald-700">
                    All detected technical JD skills are covered!
                  </p>
                )}
              </div>

              {jobMatch.missingKeywords.length > 0 && (
                <div className="mt-3 border-t border-rose-100 pt-2.5">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Additional JD domain terms to weave in:
                  </span>
                  <p className="mt-1 text-xs text-slate-600">
                    {jobMatch.missingKeywords.join(' • ')}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Categorized Resume Skills */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Layers className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Categorized Skill Inventory ({result.allDetectedSkills.length})
            </h3>
            <p className="text-xs text-slate-500">
              Normalized across aliases (e.g., k8s → Kubernetes, TF → TensorFlow)
            </p>
          </div>
        </div>

        {skillsByCategory.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {skillsByCategory.map((group) => (
              <div
                key={group.category}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">{group.category}</span>
                  <span className="font-mono-metric text-[11px] text-slate-400">
                    {group.skills.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
            No recognized technical skills found yet. Add a dedicated Technical Skills section.
          </p>
        )}
      </div>
    </div>
  );
};
