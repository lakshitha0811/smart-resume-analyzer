import {
  RESUME_CLICHES,
  SKILLS_TAXONOMY,
  STOP_WORDS,
  STRONG_ACTION_VERBS,
  WEAK_BULLET_PHRASES,
} from '../data/skillsTaxonomy';
import {
  ActionRecommendation,
  AnalysisResult,
  BulletAuditItem,
  CategorizedSkills,
  ContactInfo,
  JobMatchResult,
  ResumeStats,
  ScoreDimension,
  SectionDetection,
  SkillCategory,
} from '../types/resume';

const SECTION_RULES: { name: string; required: boolean; patterns: RegExp[] }[] = [
  {
    name: 'Summary / Objective',
    required: false,
    patterns: [/^(summary|profile|about(\s+me)?|objective|career\s+objective|professional\s+summary)\b/i],
  },
  {
    name: 'Experience',
    required: true,
    patterns: [/^(work\s+)?experience|employment(\s+history)?|internships?|professional\s+experience\b/i],
  },
  {
    name: 'Projects',
    required: false,
    patterns: [/^(key\s+|academic\s+|personal\s+|selected\s+)?projects?\b/i],
  },
  {
    name: 'Skills',
    required: true,
    patterns: [/^(technical\s+|core\s+)?(skills|competencies|technologies|tech\s+stack)\b/i],
  },
  {
    name: 'Education',
    required: true,
    patterns: [/^education(al\s+background)?|academic\s+qualifications?\b/i],
  },
  {
    name: 'Certifications & Awards',
    required: false,
    patterns: [/^(certifications?|licenses?|awards?|honors?|achievements?|publications?)\b/i],
  },
];

const CATEGORY_ORDER: SkillCategory[] = [
  'Languages',
  'Frameworks & Web',
  'AI, ML & Data',
  'Cloud & DevOps',
  'Databases',
  'Tools & Practices',
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasTermMatch(text: string, term: string): boolean {
  const escaped = escapeRegex(term.trim());
  // Handle symbols like C++, C#, .NET, Node.js cleanly using lookarounds
  const pattern = new RegExp(`(?<![A-Za-z0-9_])${escaped}(?![A-Za-z0-9_])`, 'i');
  return pattern.test(text);
}

export function extractSkills(text: string): {
  allDetectedSkills: string[];
  skillsByCategory: CategorizedSkills[];
} {
  const detected = new Set<string>();
  const categoryMap = new Map<SkillCategory, string[]>();

  for (const cat of CATEGORY_ORDER) {
    categoryMap.set(cat, []);
  }

  for (const entry of SKILLS_TAXONOMY) {
    const matched = entry.aliases.some((alias) => hasTermMatch(text, alias));
    if (matched && !detected.has(entry.canonical)) {
      detected.add(entry.canonical);
      categoryMap.get(entry.category)?.push(entry.canonical);
    }
  }

  const skillsByCategory: CategorizedSkills[] = CATEGORY_ORDER.map((category) => ({
    category,
    skills: categoryMap.get(category) ?? [],
  })).filter((group) => group.skills.length > 0);

  return {
    allDetectedSkills: Array.from(detected),
    skillsByCategory,
  };
}

export function detectContactInfo(text: string): ContactInfo {
  const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const phoneMatch = text.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,5}/);
  const linkedInMatch = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+/i);
  const portfolioMatch = text.match(
    /(?:https?:\/\/)?(?:www\.)?(?:github\.com\/[A-Za-z0-9_-]+|gitlab\.com\/[A-Za-z0-9_-]+|[a-z0-9-]+\.(?:dev|io|me|vercel\.app|netlify\.app|github\.io))/i,
  );

  return {
    hasEmail: Boolean(emailMatch),
    email: emailMatch?.[0],
    hasPhone: Boolean(phoneMatch),
    phone: phoneMatch?.[0]?.trim(),
    hasLinkedIn: Boolean(linkedInMatch),
    linkedInUrl: linkedInMatch?.[0],
    hasGitHubOrPortfolio: Boolean(portfolioMatch),
    portfolioUrl: portfolioMatch?.[0],
  };
}

export function detectSections(lines: string[]): SectionDetection[] {
  const headingIndices: { name: string; lineIndex: number }[] = [];

  lines.forEach((rawLine, idx) => {
    const clean = rawLine.replace(/[:|\-_=]+$/g, '').trim();
    if (!clean || clean.length > 48 || /^[•\-*]/.test(clean)) return;

    for (const rule of SECTION_RULES) {
      if (rule.patterns.some((re) => re.test(clean))) {
        if (!headingIndices.some((h) => h.name === rule.name)) {
          headingIndices.push({ name: rule.name, lineIndex: idx });
        }
        break;
      }
    }
  });

  return SECTION_RULES.map((rule) => {
    const match = headingIndices.find((h) => h.name === rule.name);
    if (!match) {
      return {
        name: rule.name,
        found: false,
        required: rule.required,
        lineCount: 0,
      };
    }

    const nextHeading = headingIndices
      .filter((h) => h.lineIndex > match.lineIndex)
      .sort((a, b) => a.lineIndex - b.lineIndex)[0];

    const endIndex = nextHeading ? nextHeading.lineIndex : lines.length;
    const contentLines = lines
      .slice(match.lineIndex + 1, endIndex)
      .filter((l) => l.trim().length > 0).length;

    return {
      name: rule.name,
      found: true,
      required: rule.required,
      lineCount: contentLines,
    };
  });
}

function extractMetrics(line: string): string[] {
  const patterns = [
    /\b\d+(?:\.\d+)?%/g,
    /(?:\$|€|£|₹)\s?\d+(?:[.,]\d+)?(?:\s?[KMBkmb]|k|m|b|\+)?/g,
    /\b\d+(?:\.\d+)?x\b/gi,
    /\b\d+(?:,\d{3})+\+?/g,
    /\b\d+(?:\.\d+)?\s?(?:ms|sec|secs|seconds|mins|minutes|hrs|hours|days|users|requests|pdfs|records|models|endpoints)\b/gi,
    /\bfrom\s+\d+(?:\.\d+)?%?\s+to\s+\d+(?:\.\d+)?%?/gi,
  ];

  const found = new Set<string>();
  for (const pattern of patterns) {
    const matches = line.match(pattern);
    if (matches) {
      for (const m of matches) {
        found.add(m.trim());
      }
    }
  }
  return Array.from(found);
}

function buildRewriteTemplate(cleanBullet: string, hasMetric: boolean, weakPhrase?: string): string {
  const stripped = weakPhrase
    ? cleanBullet.replace(new RegExp(`^${escapeRegex(weakPhrase)}\\s*`, 'i'), '')
    : cleanBullet;
  const trimmed = stripped.charAt(0).toLowerCase() + stripped.slice(1).replace(/\.$/, '');

  if (weakPhrase && !hasMetric) {
    return `Engineered and delivered ${trimmed}, reducing manual effort by [X%] and improving throughput for [N+ users/records].`;
  }
  if (weakPhrase) {
    return `Spearheaded ${trimmed} to drive measurable reliability and speed gains.`;
  }
  if (!hasMetric) {
    return `${cleanBullet.replace(/\.$/, '')}, achieving [X% faster execution / N+ active users / $Y saved].`;
  }
  return cleanBullet;
}

export function auditBullets(lines: string[]): BulletAuditItem[] {
  const bulletLines = lines
    .map((line) => line.trim())
    .filter((line) => /^[•\-*▪◦‣]|\d+[.)]\s/.test(line))
    .map((line) => line.replace(/^[•\-*▪◦‣]\s*|\d+[.)]\s*/, '').trim())
    .filter((line) => line.split(/\s+/).length >= 4);

  return bulletLines.map((text, index) => {
    const words = text.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const firstWordClean = (words[0] ?? '').toLowerCase().replace(/[^a-z-]/g, '');
    const startsWithStrongVerb = STRONG_ACTION_VERBS.has(firstWordClean);

    const lower = text.toLowerCase();
    const weakPhraseFound = WEAK_BULLET_PHRASES.find((phrase) => lower.includes(phrase));
    const hasWeakPhrase = Boolean(weakPhraseFound);

    const metricsFound = extractMetrics(text);
    const hasMetric = metricsFound.length > 0;

    const suggestions: string[] = [];
    if (hasWeakPhrase && weakPhraseFound) {
      suggestions.push(`Replace passive phrase "${weakPhraseFound}" with a decisive ownership verb (e.g., Architected, Engineered, Automated).`);
    } else if (!startsWithStrongVerb) {
      suggestions.push(`Start directly with a strong past-tense action verb instead of "${words[0] ?? 'this word'}".`);
    }

    if (!hasMetric) {
      suggestions.push('Add a concrete metric (%, latency ms, scale, revenue/time saved, or accuracy lift).');
    }

    if (wordCount < 9) {
      suggestions.push('Bullet is brief — expand with technical stack + business outcome (XYZ/STAR pattern).');
    } else if (wordCount > 36) {
      suggestions.push('Bullet is dense (>36 words) — trim filler words or split into two crisp points.');
    }

    let status: BulletAuditItem['status'] = 'strong';
    if (hasWeakPhrase || (!startsWithStrongVerb && !hasMetric)) {
      status = 'weak';
    } else if (!hasMetric || !startsWithStrongVerb || wordCount < 9 || wordCount > 36) {
      status = 'improvable';
    }

    return {
      id: `bullet-${index + 1}`,
      text,
      wordCount,
      startsWithStrongVerb,
      detectedVerb: startsWithStrongVerb ? words[0] : undefined,
      hasWeakPhrase,
      weakPhraseFound,
      hasMetric,
      metricsFound,
      status,
      suggestions,
      rewriteTemplate: buildRewriteTemplate(text, hasMetric, weakPhraseFound),
    };
  });
}

function extractDomainKeywords(text: string): string[] {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9+.#/\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((t) => t.length >= 4 && !STOP_WORDS.has(t) && !/^\d+$/.test(t));

  const counts = new Map<string, number>();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 18)
    .map(([word]) => word);
}

export function computeJobMatch(
  resumeText: string,
  resumeSkills: string[],
  jobDescription: string,
): JobMatchResult {
  const cleanJd = jobDescription.trim();
  if (!cleanJd) {
    return {
      hasJobDescription: false,
      matchScore: 0,
      jdSkillCount: 0,
      matchedSkills: [],
      missingSkills: [],
      bonusSkills: resumeSkills,
      matchedKeywords: [],
      missingKeywords: [],
    };
  }

  const jdExtracted = extractSkills(cleanJd);
  const resumeSkillSet = new Set(resumeSkills);
  const jdSkillSet = new Set(jdExtracted.allDetectedSkills);

  const matchedSkills = jdExtracted.allDetectedSkills.filter((s) => resumeSkillSet.has(s));
  const missingSkills = jdExtracted.allDetectedSkills.filter((s) => !resumeSkillSet.has(s));
  const bonusSkills = resumeSkills.filter((s) => !jdSkillSet.has(s));

  const jdKeywords = extractDomainKeywords(cleanJd);
  const resumeLower = resumeText.toLowerCase();
  const matchedKeywords = jdKeywords.filter((kw) => hasTermMatch(resumeLower, kw));
  const missingKeywords = jdKeywords.filter((kw) => !hasTermMatch(resumeLower, kw));

  const skillRatio =
    jdExtracted.allDetectedSkills.length > 0
      ? matchedSkills.length / jdExtracted.allDetectedSkills.length
      : 0.7;
  const keywordRatio =
    jdKeywords.length > 0 ? matchedKeywords.length / jdKeywords.length : 0.7;

  const matchScore = Math.round((skillRatio * 0.72 + keywordRatio * 0.28) * 100);

  return {
    hasJobDescription: true,
    matchScore: Math.min(100, Math.max(0, matchScore)),
    jdSkillCount: jdExtracted.allDetectedSkills.length,
    matchedSkills,
    missingSkills,
    bonusSkills,
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 10),
  };
}

function computeStats(resumeText: string, lines: string[], bullets: BulletAuditItem[]): ResumeStats {
  const words = resumeText.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const quantifiedBulletCount = bullets.filter((b) => b.hasMetric).length;
  const strongVerbBulletCount = bullets.filter((b) => b.startsWithStrongVerb).length;
  const avgBulletWords =
    bullets.length > 0
      ? Math.round(bullets.reduce((acc, b) => acc + b.wordCount, 0) / bullets.length)
      : 0;

  // Detect over-repeated action/content words
  const freq = new Map<string, number>();
  for (const w of words) {
    const clean = w.toLowerCase().replace(/[^a-z]/g, '');
    if (clean.length >= 5 && !STOP_WORDS.has(clean)) {
      freq.set(clean, (freq.get(clean) ?? 0) + 1);
    }
  }
  const repeatedWords = Array.from(freq.entries())
    .filter(([, count]) => count >= 5)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }));

  const lower = resumeText.toLowerCase();
  const clichesFound = RESUME_CLICHES.filter((c) => lower.includes(c));

  return {
    wordCount,
    lineCount: lines.length,
    bulletCount: bullets.length,
    quantifiedBulletCount,
    strongVerbBulletCount,
    avgBulletWords,
    estimatedReadingSeconds: Math.max(10, Math.round((wordCount / 225) * 60)),
    pageEstimate: Math.max(1, Math.ceil(wordCount / 480)),
    repeatedWords,
    clichesFound,
  };
}

function gradeFromScore(score: number): AnalysisResult['grade'] {
  if (score >= 92) return 'A+';
  if (score >= 84) return 'A';
  if (score >= 76) return 'B+';
  if (score >= 66) return 'B';
  if (score >= 52) return 'C';
  return 'D';
}

export function analyzeResume(resumeText: string, jobDescription = ''): AnalysisResult {
  const cleanText = resumeText.trim();
  const lines = cleanText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const contact = detectContactInfo(cleanText);
  const sections = detectSections(lines);
  const { allDetectedSkills, skillsByCategory } = extractSkills(cleanText);
  const bullets = auditBullets(lines);
  const stats = computeStats(cleanText, lines, bullets);
  const jobMatch = computeJobMatch(cleanText, allDetectedSkills, jobDescription);

  // 1. Structure & Formatting (out of 20)
  let structureScore = 0;
  if (contact.hasEmail) structureScore += 3;
  if (contact.hasPhone) structureScore += 2;
  if (contact.hasLinkedIn) structureScore += 2;
  if (contact.hasGitHubOrPortfolio) structureScore += 2;

  const requiredFound = sections.filter((s) => s.required && s.found).length;
  structureScore += Math.round((requiredFound / 3) * 6);
  const optionalFound = sections.filter((s) => !s.required && s.found).length;
  structureScore += Math.min(2, optionalFound);

  if (stats.wordCount >= 260 && stats.wordCount <= 900) {
    structureScore += 3;
  } else if (stats.wordCount >= 160) {
    structureScore += 1;
  }
  structureScore = Math.min(20, structureScore);

  // 2. Impact & Quantification (out of 25)
  let impactScore = 0;
  if (bullets.length > 0) {
    const metricRatio = stats.quantifiedBulletCount / bullets.length;
    const verbRatio = stats.strongVerbBulletCount / bullets.length;
    const weakCount = bullets.filter((b) => b.hasWeakPhrase).length;
    const weakPenalty = Math.min(5, weakCount * 2);

    impactScore = Math.round(metricRatio * 14 + verbRatio * 11) - weakPenalty;
    if (bullets.length >= 4) impactScore += 2;
  } else if (stats.wordCount > 120) {
    impactScore = 7; // Narrative resume without clear bullets
  }
  impactScore = Math.max(0, Math.min(25, impactScore));

  // 3. JD Alignment or Role Readiness (out of 30)
  let alignmentScore = 0;
  if (jobMatch.hasJobDescription) {
    alignmentScore = Math.round((jobMatch.matchScore / 100) * 30);
  } else {
    // Baseline readiness if no JD supplied
    const skillCoverage = Math.min(1, allDetectedSkills.length / 12);
    const categoryBreadth = Math.min(1, skillsByCategory.length / 4);
    alignmentScore = Math.round(skillCoverage * 18 + categoryBreadth * 12);
  }

  // 4. Technical & Domain Depth (out of 15)
  const skillDepthScore = Math.min(
    15,
    Math.round(Math.min(1, allDetectedSkills.length / 14) * 10 + Math.min(1, skillsByCategory.length / 4) * 5),
  );

  // 5. Clarity & Readability (out of 10)
  let clarityScore = 10;
  clarityScore -= Math.min(4, stats.clichesFound.length * 2);
  clarityScore -= Math.min(3, stats.repeatedWords.length);
  if (bullets.length > 0 && (stats.avgBulletWords < 9 || stats.avgBulletWords > 34)) {
    clarityScore -= 2;
  }
  clarityScore = Math.max(1, Math.min(10, clarityScore));

  const dimensions: ScoreDimension[] = [
    {
      key: 'structure',
      label: 'ATS Structure & Contact',
      score: structureScore,
      maxScore: 20,
      weightPct: 20,
      summary: `${requiredFound}/3 core sections • ${[contact.hasEmail, contact.hasPhone, contact.hasLinkedIn, contact.hasGitHubOrPortfolio].filter(Boolean).length}/4 contact signals`,
    },
    {
      key: 'impact',
      label: 'Impact & Quantification',
      score: impactScore,
      maxScore: 25,
      weightPct: 25,
      summary:
        bullets.length > 0
          ? `${stats.quantifiedBulletCount}/${bullets.length} quantified • ${stats.strongVerbBulletCount}/${bullets.length} strong verbs`
          : 'No bullet points detected (add • bullets)',
    },
    {
      key: 'alignment',
      label: jobMatch.hasJobDescription ? 'Job Description Match' : 'Market Readiness',
      score: alignmentScore,
      maxScore: 30,
      weightPct: 30,
      summary: jobMatch.hasJobDescription
        ? `${jobMatch.matchedSkills.length}/${Math.max(1, jobMatch.jdSkillCount)} JD skills matched`
        : `${allDetectedSkills.length} verified skills (paste a JD for targeted match)`,
    },
    {
      key: 'skills',
      label: 'Technical & Domain Depth',
      score: skillDepthScore,
      maxScore: 15,
      weightPct: 15,
      summary: `${allDetectedSkills.length} skills across ${skillsByCategory.length} categories`,
    },
    {
      key: 'clarity',
      label: 'Clarity & Conciseness',
      score: clarityScore,
      maxScore: 10,
      weightPct: 10,
      summary:
        stats.clichesFound.length > 0
          ? `${stats.clichesFound.length} cliché(s) flagged`
          : 'Clean phrasing, zero clichés',
    },
  ];

  const overallScore = Math.min(
    100,
    Math.max(
      0,
      dimensions.reduce((sum, dim) => sum + dim.score, 0),
    ),
  );
  const grade = gradeFromScore(overallScore);

  const verdict =
    overallScore >= 85
      ? 'Recruiter & ATS Ready — high keyword relevance and measurable impact.'
      : overallScore >= 70
        ? 'Competitive Baseline — sharpen bullet quantification and close targeted skill gaps.'
        : overallScore >= 55
          ? 'Needs Focused Revision — add measurable outcomes, strong verbs, and missing JD terms.'
          : 'Early Draft — add standard ATS sections, bulleted achievements, and explicit technical skills.';

  // Build prioritized recommendations
  const recommendations: ActionRecommendation[] = [];

  if (jobMatch.hasJobDescription && jobMatch.missingSkills.length > 0) {
    recommendations.push({
      id: 'rec-jd-skills',
      priority: 'high',
      title: `Close ${jobMatch.missingSkills.length} Missing Job Description Skill Gap${jobMatch.missingSkills.length > 1 ? 's' : ''}`,
      description: `The target JD explicitly asks for: ${jobMatch.missingSkills.slice(0, 6).join(', ')}. Incorporate authentic experience with these tools into your Skills and Experience bullets.`,
      estimatedGain: '+8 to +15 pts',
      category: 'JD Alignment',
    });
  }

  const unquantifiedCount = bullets.length - stats.quantifiedBulletCount;
  if (bullets.length > 0 && unquantifiedCount > 0) {
    recommendations.push({
      id: 'rec-metrics',
      priority: unquantifiedCount >= 3 ? 'high' : 'medium',
      title: `Quantify ${unquantifiedCount} Bullet Point${unquantifiedCount > 1 ? 's' : ''} with Outcomes`,
      description:
        'ATS screeners and hiring managers prioritize measurable impact. Add latency, accuracy, percentage improvement, user scale, or time/cost saved.',
      estimatedGain: '+6 to +10 pts',
      category: 'Impact',
    });
  } else if (bullets.length === 0) {
    recommendations.push({
      id: 'rec-add-bullets',
      priority: 'high',
      title: 'Convert Narrative Text into Scannable Action Bullets',
      description:
        'Use concise bullet points (•) starting with past-tense action verbs so ATS parsers and 6-second recruiter scans extract achievements effortlessly.',
      estimatedGain: '+12 pts',
      category: 'Impact',
    });
  }

  const weakBullets = bullets.filter((b) => b.hasWeakPhrase);
  if (weakBullets.length > 0) {
    recommendations.push({
      id: 'rec-weak-verbs',
      priority: 'high',
      title: `Replace Passive Phrasing in ${weakBullets.length} Bullet${weakBullets.length > 1 ? 's' : ''}`,
      description: `Avoid "${weakBullets[0].weakPhraseFound}" — replace with decisive ownership verbs like Architected, Automated, Engineered, or Reduced.`,
      estimatedGain: '+4 to +7 pts',
      category: 'Impact',
    });
  }

  const missingRequiredSections = sections.filter((s) => s.required && !s.found);
  if (missingRequiredSections.length > 0) {
    recommendations.push({
      id: 'rec-sections',
      priority: 'high',
      title: `Add Standard Heading${missingRequiredSections.length > 1 ? 's' : ''}: ${missingRequiredSections.map((s) => s.name).join(', ')}`,
      description:
        'Applicant Tracking Systems rely on predictable section headings to classify work history, education, and skills accurately.',
      estimatedGain: '+5 pts',
      category: 'Structure',
    });
  }

  if (!contact.hasLinkedIn || !contact.hasGitHubOrPortfolio) {
    const missingLinks = [
      !contact.hasLinkedIn ? 'LinkedIn' : null,
      !contact.hasGitHubOrPortfolio ? 'GitHub / Portfolio' : null,
    ].filter(Boolean);
    recommendations.push({
      id: 'rec-links',
      priority: 'low',
      title: `Include ${missingLinks.join(' & ')} Link in Header`,
      description:
        'Technical recruiters frequently verify code repositories and professional profiles right from the resume header.',
      estimatedGain: '+2 to +4 pts',
      category: 'Contact',
    });
  }

  if (stats.clichesFound.length > 0) {
    recommendations.push({
      id: 'rec-cliches',
      priority: 'medium',
      title: `Remove Subjective Clichés (${stats.clichesFound.join(', ')})`,
      description:
        'Replace generic self-descriptions with concrete proof of ownership, delivered features, or quantified metrics.',
      estimatedGain: '+3 pts',
      category: 'Clarity',
    });
  }

  if (stats.wordCount < 250) {
    recommendations.push({
      id: 'rec-length-short',
      priority: 'medium',
      title: 'Expand Project & Experience Depth',
      description: `At ${stats.wordCount} words, the resume is sparse. Target 400–750 words for a rich, single-page technical profile.`,
      estimatedGain: '+4 pts',
      category: 'Structure',
    });
  } else if (stats.wordCount > 950) {
    recommendations.push({
      id: 'rec-length-long',
      priority: 'low',
      title: 'Trim Redundant Details for Scannability',
      description: `At ${stats.wordCount} words (~${stats.pageEstimate} pages), tighten older bullets to keep the most relevant impact above the fold.`,
      estimatedGain: '+2 pts',
      category: 'Clarity',
    });
  }

  return {
    overallScore,
    grade,
    verdict,
    dimensions,
    contact,
    sections,
    skillsByCategory,
    allDetectedSkills,
    jobMatch,
    bullets,
    stats,
    recommendations,
    analyzedAt: new Date().toISOString(),
  };
}
