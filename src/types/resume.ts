export type IssueSeverity = 'high' | 'medium' | 'low';

export type SkillCategory =
  | 'Languages'
  | 'Frameworks & Web'
  | 'AI, ML & Data'
  | 'Cloud & DevOps'
  | 'Databases'
  | 'Tools & Practices';

export interface SkillEntry {
  canonical: string;
  category: SkillCategory;
  aliases: string[];
}

export interface ContactInfo {
  hasEmail: boolean;
  email?: string;
  hasPhone: boolean;
  phone?: string;
  hasLinkedIn: boolean;
  linkedInUrl?: string;
  hasGitHubOrPortfolio: boolean;
  portfolioUrl?: string;
}

export interface SectionDetection {
  name: string;
  found: boolean;
  required: boolean;
  lineCount: number;
}

export interface BulletAuditItem {
  id: string;
  text: string;
  wordCount: number;
  startsWithStrongVerb: boolean;
  detectedVerb?: string;
  hasWeakPhrase: boolean;
  weakPhraseFound?: string;
  hasMetric: boolean;
  metricsFound: string[];
  status: 'strong' | 'improvable' | 'weak';
  suggestions: string[];
  rewriteTemplate: string;
}

export interface CategorizedSkills {
  category: SkillCategory;
  skills: string[];
}

export interface JobMatchResult {
  hasJobDescription: boolean;
  matchScore: number;
  jdSkillCount: number;
  matchedSkills: string[];
  missingSkills: string[];
  bonusSkills: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
}

export interface ScoreDimension {
  key: 'structure' | 'impact' | 'alignment' | 'skills' | 'clarity';
  label: string;
  score: number;
  maxScore: number;
  weightPct: number;
  summary: string;
}

export interface ActionRecommendation {
  id: string;
  priority: IssueSeverity;
  title: string;
  description: string;
  estimatedGain: string;
  category: string;
}

export interface ResumeStats {
  wordCount: number;
  lineCount: number;
  bulletCount: number;
  quantifiedBulletCount: number;
  strongVerbBulletCount: number;
  avgBulletWords: number;
  estimatedReadingSeconds: number;
  pageEstimate: number;
  repeatedWords: { word: string; count: number }[];
  clichesFound: string[];
}

export interface AnalysisResult {
  overallScore: number;
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D';
  verdict: string;
  dimensions: ScoreDimension[];
  contact: ContactInfo;
  sections: SectionDetection[];
  skillsByCategory: CategorizedSkills[];
  allDetectedSkills: string[];
  jobMatch: JobMatchResult;
  bullets: BulletAuditItem[];
  stats: ResumeStats;
  recommendations: ActionRecommendation[];
  analyzedAt: string;
}

export interface PresetSample {
  id: string;
  label: string;
  role: string;
  resumeText: string;
  jobDescription: string;
}
