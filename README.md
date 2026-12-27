# Smart Resume Analyzer

A privacy-first, 100% client-side **Smart Resume Analyzer & ATS Job Match Studio** built with React, TypeScript, Vite, and Tailwind CSS. Upload a **PDF, DOCX, TXT, or Markdown** resume (or test instantly with built-in sample profiles) to get an executive ATS readiness score, job-description skill gap matrix, bullet-by-bullet impact audit, and interactive XYZ/STAR bullet rewriter.

> **Zero data leaves your browser.** PDF/DOCX extraction (`pdfjs-dist` + `mammoth`) and all NLP/ATS scoring run locally on your device.

## Key Features

- **Multi-Format Local Parsing**: Drag-and-drop `.pdf`, `.docx`, `.txt`, and `.md` files with PDF line-reconstruction so bullet points remain intact.
- **5-Dimension Weighted ATS Score (0–100)**:
  1. **ATS Structure & Contact (20%)** — Core sections (`Experience`, `Skills`, `Education`) and header signals (email, phone, LinkedIn, GitHub/portfolio).
  2. **Impact & Quantification (25%)** — Ratio of quantified bullets (`%`, `$`, latency `ms`, `x` multipliers, scale) and strong past-tense ownership verbs.
  3. **Job Description Alignment (30%)** — Weighted skill & domain-keyword overlap when a target JD is supplied.
  4. **Technical & Domain Depth (15%)** — Alias-normalized skill detection across 6 categories (`Languages`, `Frameworks & Web`, `AI, ML & Data`, `Cloud & DevOps`, `Databases`, `Tools & Practices`).
  5. **Clarity & Conciseness (10%)** — Cliché detection, word repetition diagnostics, and optimal bullet length checks.
- **Bullet Impact Auditor & Rewriter Studio**: Flags passive phrases (`"responsible for"`, `"worked on"`, `"helped with"`) and unquantified bullets, offering an editable XYZ/STAR rewrite draft that applies straight back to your resume.
- **Export & Print**: Download structured `.md` or `.json` audit reports, or print/save cleanly as PDF.
- **GitHub Pages Ready**: Includes `.github/workflows/deploy.yml` for automatic test + build + GitHub Pages deployment.

## Local Development

```bash
npm install
npm run dev
```

## Testing & Production Build

```bash
npm test          # Run Vitest unit tests
npm run lint      # Strict TypeScript check
npm run build     # Build production bundle into dist/
```
