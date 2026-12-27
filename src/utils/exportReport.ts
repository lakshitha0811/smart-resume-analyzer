import { AnalysisResult } from '../types/resume';

export function buildMarkdownReport(result: AnalysisResult): string {
  const lines: string[] = [
    `# Smart Resume Analyzer — Audit Report`,
    ``,
    `- **Generated:** ${new Date(result.analyzedAt).toLocaleString()}`,
    `- **Overall ATS Score:** **${result.overallScore}/100 (${result.grade})**`,
    `- **Verdict:** ${result.verdict}`,
    ``,
    `## Dimension Breakdown`,
    ...result.dimensions.map(
      (d) => `- **${d.label}:** ${d.score}/${d.maxScore} (${d.summary})`,
    ),
    ``,
    `## Resume Snapshot`,
    `- **Word Count:** ${result.stats.wordCount} words (~${result.stats.estimatedReadingSeconds}s recruiter scan)`,
    `- **Bullets Audited:** ${result.stats.bulletCount} (${result.stats.quantifiedBulletCount} quantified, ${result.stats.strongVerbBulletCount} strong action verbs)`,
    `- **Detected Skills (${result.allDetectedSkills.length}):** ${result.allDetectedSkills.join(', ') || 'None detected'}`,
  ];

  if (result.jobMatch.hasJobDescription) {
    lines.push(
      ``,
      `## Job Description Match (${result.jobMatch.matchScore}%)`,
      `- **Matched Skills:** ${result.jobMatch.matchedSkills.join(', ') || 'None'}`,
      `- **Missing Skills:** ${result.jobMatch.missingSkills.join(', ') || 'None'}`,
      `- **Missing Domain Keywords:** ${result.jobMatch.missingKeywords.join(', ') || 'None'}`,
    );
  }

  lines.push(
    ``,
    `## Prioritized Action Plan`,
    ...result.recommendations.map(
      (rec, i) =>
        `${i + 1}. **[${rec.priority.toUpperCase()}] ${rec.title}** (${rec.estimatedGain})\n   ${rec.description}`,
    ),
  );

  return lines.join('\n');
}

export function downloadTextFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
