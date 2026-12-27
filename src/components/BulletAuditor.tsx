import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, XOctagon, Wand2, Copy, Check } from 'lucide-react';
import { BulletAuditItem } from '../types/resume';

interface BulletAuditorProps {
  bullets: BulletAuditItem[];
  onApplyRewrite: (originalBullet: string, rewrittenBullet: string) => void;
}

type FilterMode = 'all' | 'needs_work' | 'strong';

export const BulletAuditor: React.FC<BulletAuditorProps> = ({ bullets, onApplyRewrite }) => {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = bullets.filter((b) => {
    if (filter === 'needs_work') return b.status !== 'strong';
    if (filter === 'strong') return b.status === 'strong';
    return true;
  });

  const strongCount = bullets.filter((b) => b.status === 'strong').length;
  const needsWorkCount = bullets.length - strongCount;

  const startRewrite = (item: BulletAuditItem) => {
    setEditingId(item.id);
    setDraftText(item.rewriteTemplate);
  };

  const copyBullet = (id: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Bullet Point Impact Auditor &amp; Rewriter
          </h3>
          <p className="text-xs text-slate-500">
            Checks every bullet for strong ownership verbs, concrete metrics, and scannable length
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-lg px-2.5 py-1 font-medium transition ${
              filter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            All ({bullets.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('needs_work')}
            className={`rounded-lg px-2.5 py-1 font-medium transition ${
              filter === 'needs_work' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            Needs Polish ({needsWorkCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('strong')}
            className={`rounded-lg px-2.5 py-1 font-medium transition ${
              filter === 'strong' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            Strong ({strongCount})
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500">
          {bullets.length === 0
            ? 'No bulleted lines (• or -) detected in your resume. Add bullet points under Experience or Projects to audit them.'
            : 'No bullets match this filter.'}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {filtered.map((item) => {
            const statusBadge =
              item.status === 'strong'
                ? {
                    icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />,
                    label: 'High Impact',
                    classes: 'border-emerald-200 bg-emerald-50 text-emerald-700',
                  }
                : item.status === 'improvable'
                  ? {
                      icon: <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />,
                      label: 'Add Metric / Verb',
                      classes: 'border-amber-200 bg-amber-50 text-amber-700',
                    }
                  : {
                      icon: <XOctagon className="h-3.5 w-3.5 text-rose-600" />,
                      label: 'Weak Phrasing',
                      classes: 'border-rose-200 bg-rose-50 text-rose-700',
                    };

            const isEditing = editingId === item.id;

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-4 transition hover:border-slate-300"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusBadge.classes}`}
                    >
                      {statusBadge.icon}
                      {statusBadge.label}
                    </span>
                    <span className="font-mono-metric text-[11px] text-slate-400">
                      {item.wordCount} words
                    </span>
                    {item.hasMetric && (
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                        Metrics: {item.metricsFound.join(', ')}
                      </span>
                    )}
                  </div>

                  {item.status !== 'strong' && !isEditing && (
                    <button
                      type="button"
                      onClick={() => startRewrite(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                    >
                      <Wand2 className="h-3 w-3" />
                      Rewrite Studio
                    </button>
                  )}
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-800">• {item.text}</p>

                {item.suggestions.length > 0 && (
                  <ul className="mt-2.5 space-y-1 border-t border-slate-200/70 pt-2.5">
                    {item.suggestions.map((tip, i) => (
                      <li key={i} className="text-xs text-slate-600">
                        → {tip}
                      </li>
                    ))}
                  </ul>
                )}

                {isEditing && (
                  <div className="mt-3 rounded-xl border border-indigo-200 bg-white p-3">
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                      XYZ / STAR Rewrite Draft (Replace placeholders with real numbers)
                    </label>
                    <textarea
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      rows={2}
                      className="w-full rounded-lg border border-slate-200 p-2 text-xs text-slate-800 focus:border-indigo-400 focus:outline-none"
                    />
                    <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => copyBullet(item.id, draftText)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onApplyRewrite(item.text, draftText);
                          setEditingId(null);
                        }}
                        className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Apply to Resume
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
