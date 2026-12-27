import { useMemo, useState } from 'react';
import { BarChart3, Sparkles, ListChecks, Layers } from 'lucide-react';
import { Header } from './components/Header';
import { InputStudio } from './components/InputStudio';
import { ScoreDashboard } from './components/ScoreDashboard';
import { SkillsGapPanel } from './components/SkillsGapPanel';
import { BulletAuditor } from './components/BulletAuditor';
import { ActionPlan } from './components/ActionPlan';
import { PRESET_SAMPLES } from './data/presets';
import { analyzeResume } from './engine/analyzer';
import { PresetSample } from './types/resume';
import { buildMarkdownReport, downloadTextFile } from './utils/exportReport';

type ResultTab = 'action_plan' | 'skills_gap' | 'bullets';

export function App() {
  const defaultPreset = PRESET_SAMPLES[0];
  const [activePresetId, setActivePresetId] = useState<string | null>(defaultPreset.id);
  const [resumeText, setResumeText] = useState<string>(defaultPreset.resumeText);
  const [jobDescription, setJobDescription] = useState<string>(defaultPreset.jobDescription);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>('action_plan');

  // Auto-run analysis whenever valid resume content is active, plus explicit Analyze trigger
  const [analyzedSnapshot, setAnalyzedSnapshot] = useState<{
    resume: string;
    jd: string;
  }>({
    resume: defaultPreset.resumeText,
    jd: defaultPreset.jobDescription,
  });

  const analysisResult = useMemo(() => {
    if (!analyzedSnapshot.resume.trim()) return null;
    return analyzeResume(analyzedSnapshot.resume, analyzedSnapshot.jd);
  }, [analyzedSnapshot]);

  const handleSelectPreset = (preset: PresetSample) => {
    setActivePresetId(preset.id);
    setUploadedFileName(null);
    setResumeText(preset.resumeText);
    setJobDescription(preset.jobDescription);
    setAnalyzedSnapshot({
      resume: preset.resumeText,
      jd: preset.jobDescription,
    });
  };

  const handleFileParsed = (text: string, fileName: string) => {
    setActivePresetId(null);
    setUploadedFileName(fileName);
    setResumeText(text);
    setAnalyzedSnapshot({
      resume: text,
      jd: jobDescription,
    });
  };

  const handleAnalyze = () => {
    if (!resumeText.trim()) return;
    setAnalyzedSnapshot({
      resume: resumeText,
      jd: jobDescription,
    });
  };

  const handleApplyBulletRewrite = (originalBullet: string, rewrittenBullet: string) => {
    const updatedResume = resumeText.replace(originalBullet, rewrittenBullet);
    setResumeText(updatedResume);
    setActivePresetId(null);
    setAnalyzedSnapshot({
      resume: updatedResume,
      jd: jobDescription,
    });
  };

  const handleReset = () => {
    setActivePresetId(null);
    setUploadedFileName(null);
    setResumeText('');
    setJobDescription('');
    setAnalyzedSnapshot({ resume: '', jd: '' });
  };

  const handleExportMarkdown = () => {
    if (!analysisResult) return;
    const md = buildMarkdownReport(analysisResult);
    downloadTextFile(md, 'smart-resume-audit.md', 'text/markdown;charset=utf-8');
  };

  const handleExportJson = () => {
    if (!analysisResult) return;
    downloadTextFile(
      JSON.stringify(analysisResult, null, 2),
      'smart-resume-audit.json',
      'application/json;charset=utf-8',
    );
  };

  const isDirty =
    resumeText !== analyzedSnapshot.resume || jobDescription !== analyzedSnapshot.jd;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        activePresetId={activePresetId}
        onSelectPreset={handleSelectPreset}
        onExportMarkdown={handleExportMarkdown}
        onExportJson={handleExportJson}
        onPrint={() => window.print()}
        onReset={handleReset}
        hasResult={Boolean(analysisResult)}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Left Column: Upload & Editors */}
          <div className="lg:col-span-5 xl:col-span-4">
            <InputStudio
              resumeText={resumeText}
              jobDescription={jobDescription}
              uploadedFileName={uploadedFileName}
              onResumeChange={(val) => {
                setActivePresetId(null);
                setResumeText(val);
              }}
              onJobDescriptionChange={setJobDescription}
              onFileParsed={handleFileParsed}
              onAnalyze={handleAnalyze}
            />
            {isDirty && resumeText.trim() && (
              <p className="mt-2 text-center text-xs font-medium text-indigo-600">
                Edits detected — click &ldquo;Run Deep Resume Audit&rdquo; to refresh scores.
              </p>
            )}
          </div>

          {/* Right Column: Diagnostics Dashboard */}
          <div className="space-y-5 lg:col-span-7 xl:col-span-8">
            {analysisResult ? (
              <>
                <ScoreDashboard result={analysisResult} />

                {/* Sub-navigation Tabs */}
                <div className="no-print flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab('action_plan')}
                    className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition sm:flex-none ${
                      activeTab === 'action_plan'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <ListChecks className="h-4 w-4" />
                    Action Plan &amp; Structure ({analysisResult.recommendations.length})
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('skills_gap')}
                    className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition sm:flex-none ${
                      activeTab === 'skills_gap'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Layers className="h-4 w-4" />
                    Skills &amp; JD Match
                    {analysisResult.jobMatch.hasJobDescription && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                          activeTab === 'skills_gap'
                            ? 'bg-white/20 text-white'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {analysisResult.jobMatch.matchScore}%
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('bullets')}
                    className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition sm:flex-none ${
                      activeTab === 'bullets'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Sparkles className="h-4 w-4" />
                    Bullet Impact &amp; Rewriter ({analysisResult.bullets.length})
                  </button>
                </div>

                {activeTab === 'action_plan' && <ActionPlan result={analysisResult} />}
                {activeTab === 'skills_gap' && <SkillsGapPanel result={analysisResult} />}
                {activeTab === 'bullets' && (
                  <BulletAuditor
                    bullets={analysisResult.bullets}
                    onApplyRewrite={handleApplyBulletRewrite}
                  />
                )}
              </>
            ) : (
              <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <BarChart3 className="h-7 w-7" />
                </div>
                <h2 className="font-serif-display mt-4 text-2xl text-slate-900">
                  Ready for Your Resume Audit
                </h2>
                <p className="mt-2 max-w-md text-sm text-slate-500">
                  Upload a PDF, DOCX, or TXT resume on the left — or pick one of the sample
                  profiles in the top bar to explore ATS scoring, skill gaps, and bullet
                  rewrites instantly.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
