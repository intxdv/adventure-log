import type {
  ResumeData,
  ResumeEntry,
  ResumeLinks,
  ResumePdfMode,
  ResumeSkillGroup,
  ResumeSpecItem,
} from '../types';

export const DEFAULT_RESUME_DATA: ResumeData = {
  headline: 'Software Engineer & Builder.',
  specStrip: [
    { id: 'spec-identity', label: 'IDENTITY', value: 'Syafiq Abiyyu Taqi (Taki)' },
    { id: 'spec-education', label: 'EDUCATION', value: 'Universitas Diponegoro (GPA 3.8/4.0)' },
    { id: 'spec-focus', label: 'FOCUS', value: 'Mobile · Fullstack Web · Applied AI' },
    { id: 'spec-location', label: 'LOCATION', value: 'Semarang, Central Java, Indonesia' },
  ],
  summary:
    'Computer Science student at Universitas Diponegoro and Software Engineer working across mobile (Flutter), fullstack web (TypeScript/React), and applied AI. Builds clean client-server architectures, offline-first mobile systems, and developer tools.',
  education: [
    {
      id: 'edu-undip',
      title: 'Universitas Diponegoro',
      location: 'Semarang, Indonesia',
      subtitle: 'Bachelor Degree in Computer Science · Cumulative GPA: 3.8/4.0',
      period: '2023 – Present',
      bullets: [
        'Relevant Coursework: Mobile Application Development, Software Architecture, Database Systems, Computer Networks, Operating Systems, Algorithms & Data Structures.',
      ],
    },
  ],
  experience: [
    {
      id: 'exp-dipofeed',
      title: 'DipoFeed (FPP Undip & ACIAR)',
      location: 'Semarang, Indonesia',
      subtitle: 'Mobile Engineer (Flutter)',
      period: 'Mar 2026 – Present',
      bullets: [
        'Built an offline-first mobile feed calculator for smallholder dairy farmers in Central Java, in partnership with ACIAR.',
        'Implemented on-device cattle feed formulation evaluating NRC nutrient targets (DM, CP, TDN, Ca, P) and 60:40 forage-to-concentrate ratios.',
        'Designed high-contrast layouts and large touch targets for outdoor sunlight visibility and one-handed field use.',
      ],
    },
    {
      id: 'exp-dbs',
      title: 'Coding Camp powered by DBS Foundation',
      location: 'Remote',
      subtitle: 'AI Engineer Cohort · Top 15 Best Capstone Project',
      period: 'Feb – Jun 2026',
      bullets: [
        'Selected among Top 15 Best Capstone Projects (AWARE) for building a real-time computer vision fatigue screening tool using MediaPipe facial landmarks (EAR/MAR).',
        'Ran in-browser webcam inference with a responsive interface to flag signs of worker drowsiness in under 30 seconds.',
      ],
    },
    {
      id: 'exp-up2ti',
      title: 'UP2TI Universitas Diponegoro',
      location: 'Semarang, Indonesia',
      subtitle: 'Mobile Engineer (Flutter)',
      period: 'Jan – Mar 2026',
      bullets: [
        'Built Lapor FSM, a mobile incident reporting app for students and campus staff to submit facility repair tickets directly to maintenance teams.',
        'Implemented offline draft caching, authenticated REST APIs with token refresh, and client-side photo compression for unreliable campus Wi-Fi.',
      ],
    },
    {
      id: 'exp-ta-undip',
      title: 'Universitas Diponegoro',
      location: 'Semarang, Indonesia',
      subtitle: 'Practicum Teaching Assistant (Algorithms, Data Structures, OOP)',
      period: 'Mar 2025 – Jun 2026',
      bullets: [
        'Instructed 70+ undergraduate students across three core CS practicum courses using C and Java (Algorithms & Programming, Data Structures, Object-Oriented Programming).',
      ],
    },
  ],
  projects: [
    {
      id: 'proj-xhtml',
      title: 'XHTML Reader Previewer',
      location: 'Open Source',
      subtitle: 'VS Code & Antigravity Extension',
      period: 'Nov 2026 – Present',
      bullets: [
        'Created an open-source VS Code and Antigravity extension to preview EPUB and XHTML publications directly inside the editor.',
        'Built continuous vertical scroll and paginated multi-column reading modes with a live table of contents drawer.',
        'Handled in-memory ZIP extraction with JSZip and anchored footnote popovers with zero runtime dependencies.',
      ],
    },
    {
      id: 'proj-notecraft',
      title: 'NoteCraft',
      location: 'Android',
      subtitle: 'Interactive Music Education Mobile Game',
      period: 'Mar 2026',
      bullets: [
        'Developed a Flutter mobile game for ear training with pitch recognition drills and interactive rhythm exercises.',
        'Implemented low-latency audio playback and touch handling for responsive note feedback across Android devices.',
      ],
    },
    {
      id: 'proj-kagu',
      title: 'Kagu Voice AI',
      location: 'Firefox & Chrome',
      subtitle: 'BYOK Browser Voice Assistant Extension',
      period: 'Aug – Sep 2026',
      bullets: [
        'Built a browser extension for Firefox and Chrome using WXT with a Bring-Your-Own-Key (BYOK) architecture for Gemini Live and OpenAI Whisper APIs.',
        'Published on Firefox Add-ons with live speech-to-text transcription directly into active web fields and local API key storage.',
      ],
    },
  ],
  skills: [
    {
      id: 'skill-lang',
      category: 'LANGUAGES',
      items: 'TypeScript, Dart, Python, Java, C, JavaScript, HTML5/CSS3, SQL',
    },
    {
      id: 'skill-frameworks',
      category: 'FRAMEWORKS & TOOLS',
      items:
        'Flutter, React 19, Vite, Elysia (Bun), FastAPI, PostgreSQL, SQLite, MediaPipe, OpenCV, WXT (Web Extensions), VS Code API, Git',
    },
    {
      id: 'skill-arch',
      category: 'ARCHITECTURE',
      items:
        'Clean Architecture, Offline-First Systems, Client-Server Architecture, REST APIs, WebSockets, State Management (BLoC / Riverpod)',
    },
    {
      id: 'skill-spoken',
      category: 'SPOKEN LANGUAGES',
      items: 'Indonesian (Native), English (Professional Working Proficiency)',
    },
  ],
  links: {
    pdfMode: 'ats-print',
    customPdfUrl: '/resume-syafiq-abiyyu-taqi.pdf',
    pdfFileName: 'Resume_Syafiq_Abiyyu_Taqi.pdf',
    includeUpdatedDateInFileName: true,
    email: 'selvagant@gmail.com',
    githubUrl: 'https://github.com/intxdv',
    linkedinUrl: 'https://linkedin.com/in/syafiq-abiyyu-taqi',
  },
  updatedAt: '2026-12-06T00:00:00.000Z',
};

export function createResumeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createEmptySpecItem(): ResumeSpecItem {
  return {
    id: createResumeId('spec'),
    label: '',
    value: '',
  };
}

export function createEmptyResumeEntry(prefix = 'entry'): ResumeEntry {
  return {
    id: createResumeId(prefix),
    title: '',
    location: '',
    subtitle: '',
    period: '',
    bullets: [''],
  };
}

export function createEmptySkillGroup(): ResumeSkillGroup {
  return {
    id: createResumeId('skill'),
    category: '',
    items: '',
  };
}

export function cloneResumeData(data: ResumeData): ResumeData {
  return {
    headline: data.headline,
    specStrip: data.specStrip.map((item) => ({ ...item })),
    summary: data.summary,
    education: data.education.map((entry) => ({
      ...entry,
      bullets: [...entry.bullets],
    })),
    experience: data.experience.map((entry) => ({
      ...entry,
      bullets: [...entry.bullets],
    })),
    projects: data.projects.map((entry) => ({
      ...entry,
      bullets: [...entry.bullets],
    })),
    skills: data.skills.map((group) => ({ ...group })),
    links: { ...data.links },
    updatedAt: data.updatedAt,
  };
}

export function sanitizeExternalUrl(url: string, allowRelative = false): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Reject malformed or dangerous schemes (e.g. javascript:, data:)
  }
  return '';
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function normalizeSpecList(raw: unknown, fallback: ResumeSpecItem[]): ResumeSpecItem[] {
  if (!Array.isArray(raw)) return fallback.map((item) => ({ ...item }));
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item, idx) => ({
      id: asString(item.id).trim() || `spec-${idx}`,
      label: asString(item.label),
      value: asString(item.value),
    }));
}

function normalizeEntryList(
  raw: unknown,
  fallback: ResumeEntry[],
  prefix: string
): ResumeEntry[] {
  if (!Array.isArray(raw)) {
    return fallback.map((entry) => ({ ...entry, bullets: [...entry.bullets] }));
  }
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item, idx) => ({
      id: asString(item.id).trim() || `${prefix}-${idx}`,
      title: asString(item.title),
      location: asString(item.location),
      subtitle: asString(item.subtitle),
      period: asString(item.period),
      bullets: Array.isArray(item.bullets)
        ? item.bullets.filter((b): b is string => typeof b === 'string')
        : [],
    }));
}

function normalizeSkillList(raw: unknown, fallback: ResumeSkillGroup[]): ResumeSkillGroup[] {
  if (!Array.isArray(raw)) return fallback.map((group) => ({ ...group }));
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item, idx) => ({
      id: asString(item.id).trim() || `skill-${idx}`,
      category: asString(item.category),
      items: asString(item.items),
    }));
}

function normalizeLinks(raw: unknown, fallback: ResumeLinks): ResumeLinks {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const record = raw as Record<string, unknown>;
  const pdfMode: ResumePdfMode =
    record.pdfMode === 'custom-url' || record.pdfMode === 'ats-print'
      ? record.pdfMode
      : fallback.pdfMode;

  return {
    pdfMode,
    customPdfUrl: asString(record.customPdfUrl, fallback.customPdfUrl),
    pdfFileName: asString(record.pdfFileName, fallback.pdfFileName) || fallback.pdfFileName,
    includeUpdatedDateInFileName:
      typeof record.includeUpdatedDateInFileName === 'boolean'
        ? record.includeUpdatedDateInFileName
        : fallback.includeUpdatedDateInFileName,
    email: asString(record.email, fallback.email),
    githubUrl: asString(record.githubUrl, fallback.githubUrl),
    linkedinUrl: asString(record.linkedinUrl, fallback.linkedinUrl),
  };
}

export function formatResumeUpdatedDate(updatedAt: string): string {
  const parsed = new Date(updatedAt);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return parsed.toISOString().slice(0, 10);
}

export function resolveResumePdfFileName(
  data: Pick<ResumeData, 'links' | 'updatedAt'>
): string {
  const rawName = data.links.pdfFileName.trim() || DEFAULT_RESUME_DATA.links.pdfFileName;
  const stem = rawName.toLowerCase().endsWith('.pdf') ? rawName.slice(0, -4) : rawName;

  if (!data.links.includeUpdatedDateInFileName) {
    return `${stem}.pdf`;
  }

  const dateStamp = formatResumeUpdatedDate(data.updatedAt);
  if (!dateStamp || stem.endsWith(`_${dateStamp}`) || stem.endsWith(`-${dateStamp}`)) {
    return `${stem}.pdf`;
  }

  return `${stem}_${dateStamp}.pdf`;
}

export function normalizeResumeData(raw: unknown): ResumeData {
  if (!raw || typeof raw !== 'object') {
    return cloneResumeData(DEFAULT_RESUME_DATA);
  }
  const record = raw as Record<string, unknown>;
  const updatedAtRaw = record.updatedAt;
  let updatedAt = DEFAULT_RESUME_DATA.updatedAt;
  if (typeof updatedAtRaw === 'string' && updatedAtRaw.trim()) {
    updatedAt = updatedAtRaw;
  } else if (
    updatedAtRaw &&
    typeof updatedAtRaw === 'object' &&
    'toDate' in updatedAtRaw &&
    typeof (updatedAtRaw as { toDate: () => Date }).toDate === 'function'
  ) {
    updatedAt = (updatedAtRaw as { toDate: () => Date }).toDate().toISOString();
  }

  return {
    headline: asString(record.headline, DEFAULT_RESUME_DATA.headline),
    specStrip: normalizeSpecList(record.specStrip, DEFAULT_RESUME_DATA.specStrip),
    summary: asString(record.summary, DEFAULT_RESUME_DATA.summary),
    education: normalizeEntryList(record.education, DEFAULT_RESUME_DATA.education, 'edu'),
    experience: normalizeEntryList(record.experience, DEFAULT_RESUME_DATA.experience, 'exp'),
    projects: normalizeEntryList(record.projects, DEFAULT_RESUME_DATA.projects, 'proj'),
    skills: normalizeSkillList(record.skills, DEFAULT_RESUME_DATA.skills),
    links: normalizeLinks(record.links, DEFAULT_RESUME_DATA.links),
    updatedAt,
  };
}
