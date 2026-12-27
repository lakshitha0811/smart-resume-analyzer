import { describe, expect, it } from 'vitest';
import { analyzeResume, auditBullets, computeJobMatch, extractSkills } from './analyzer';
import { PRESET_SAMPLES } from '../data/presets';

describe('Smart Resume Analyzer Engine', () => {
  it('normalizes skill aliases into canonical names', () => {
    const { allDetectedSkills } = extractSkills(
      'Built microservices with k8s, Postgres, ReactJS, TF, and FastAPI.',
    );
    expect(allDetectedSkills).toContain('Kubernetes');
    expect(allDetectedSkills).toContain('PostgreSQL');
    expect(allDetectedSkills).toContain('React');
    expect(allDetectedSkills).toContain('TensorFlow');
    expect(allDetectedSkills).toContain('FastAPI');
  });

  it('audits bullet points for strong action verbs, weak phrases, and metrics', () => {
    const bullets = auditBullets([
      '• Architected a RAG pipeline using FastAPI, cutting latency by 42% across 10,000+ docs.',
      '• Responsible for testing the login page.',
    ]);
    expect(bullets).toHaveLength(2);
    expect(bullets[0].status).toBe('strong');
    expect(bullets[0].hasMetric).toBe(true);
    expect(bullets[0].startsWithStrongVerb).toBe(true);

    expect(bullets[1].status).toBe('weak');
    expect(bullets[1].hasWeakPhrase).toBe(true);
    expect(bullets[1].hasMetric).toBe(false);
  });

  it('computes accurate job description skill match and identifies missing skills', () => {
    const match = computeJobMatch(
      'Experienced in Python, React, and PostgreSQL.',
      ['Python', 'React', 'PostgreSQL'],
      'We require Python, React, Docker, and Kubernetes.',
    );
    expect(match.hasJobDescription).toBe(true);
    expect(match.matchedSkills).toEqual(expect.arrayContaining(['Python', 'React']));
    expect(match.missingSkills).toEqual(expect.arrayContaining(['Docker', 'Kubernetes']));
    expect(match.matchScore).toBeGreaterThan(0);
    expect(match.matchScore).toBeLessThan(100);
  });

  it('scores a strong sample resume significantly higher than a weak draft', () => {
    const strongSample = PRESET_SAMPLES[0];
    const weakSample = PRESET_SAMPLES[2];

    const strongResult = analyzeResume(strongSample.resumeText, strongSample.jobDescription);
    const weakResult = analyzeResume(weakSample.resumeText, weakSample.jobDescription);

    expect(strongResult.overallScore).toBeGreaterThan(75);
    expect(weakResult.overallScore).toBeLessThan(65);
    expect(strongResult.overallScore).toBeGreaterThan(weakResult.overallScore + 20);
    expect(weakResult.recommendations.length).toBeGreaterThan(2);
  });
});
