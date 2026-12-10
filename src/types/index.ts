export type ExpeditionCategory = 'all' | 'mobile' | 'ai-tools' | 'systems' | 'editorial';

export interface ExpeditionDossier {
  englishSummary: string;
  nature:
    | 'Self-initiated'
    | 'Class Assignment'
    | 'Course Capstone Project'
    | 'Work / Organizational Assignment'
    | 'Work'
    | 'Internship'
    | 'Community Initiative';
  isGroupProject: boolean;
  groupRole?: string;
  impact: string[];
  learnings: string[];
  mediaLinks?: { label: string; url: string }[];
}

export interface Expedition {
  id: string;
  indexNumber: string;
  title: string;
  tagline: string;
  category: 'mobile' | 'ai-tools' | 'systems' | 'editorial';
  categoryLabel: string;
  year: string;
  period?: string;
  role: string;
  status: 'Deployed' | 'Active' | 'Concluded';
  stack: string[];
  summary: string;
  featured?: boolean;
  link?: string;
  repoUrl?: string;
  image?: string;
  dossier: ExpeditionDossier;
}

export interface ArsenalSkill {
  name: string;
  spec?: string;
  highlight?: boolean;
}

export interface ArsenalPillar {
  id: string;
  pillarIndex: string;
  code: string;
  title: string;
  tagline: string;
  description: string;
  skills: ArsenalSkill[];
  tools: string[];
  image?: string;
}

export interface LogbookMemo {
  id: string;
  name: string;
  handle?: string | null;
  message: string;
  is_approved: boolean;
  is_pinned?: boolean;
  created_at: string;
}

export interface ResumeSpecItem {
  id: string;
  label: string;
  value: string;
}

export interface ResumeEntry {
  id: string;
  title: string;
  location: string;
  subtitle: string;
  period: string;
  bullets: string[];
}

export interface ResumeSkillGroup {
  id: string;
  category: string;
  items: string;
}

export type ResumePdfMode = 'ats-print' | 'custom-url';

export interface ResumeLinks {
  pdfMode: ResumePdfMode;
  customPdfUrl: string;
  pdfFileName: string;
  includeUpdatedDateInFileName: boolean;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
}

export interface ResumeData {
  headline: string;
  specStrip: ResumeSpecItem[];
  summary: string;
  education: ResumeEntry[];
  experience: ResumeEntry[];
  projects: ResumeEntry[];
  skills: ResumeSkillGroup[];
  links: ResumeLinks;
  updatedAt: string;
}
