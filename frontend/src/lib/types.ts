export interface ContactInfo {
  full_name: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedin: string | null;
  website: string | null;
  github: string | null;
}

export interface ExperienceEntry {
  job_title: string;
  company: string;
  location: string | null;
  start_date: string;
  end_date: string | null;
  bullets: string[];
}

export interface EducationEntry {
  degree: string;
  institution: string;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  gpa: string | null;
  details: string[];
}

export interface CertificationEntry {
  name: string;
  issuer: string | null;
  date: string | null;
}

export interface CVSections {
  contact: ContactInfo;
  summary: string;
  skills: string[];
  experience: ExperienceEntry[];
  education: EducationEntry[];
  certifications: CertificationEntry[];
  languages: string[];
  additional: string | null;
}

export interface SectionFeedback {
  section_name: string;
  score: number;
  feedback: string;
  suggestions: string[];
}

export interface KeywordAnalysis {
  found_keywords: string[];
  missing_keywords: string[];
  keyword_density_score: number;
}

export interface ATSAnalysis {
  score: number;
  issues: string[];
  passed_checks: string[];
}

export interface CVScore {
  overall: number;
  section_scores: SectionFeedback[];
  ats: ATSAnalysis;
  keywords: KeywordAnalysis;
  top_suggestions: string[];
}

export interface CVAnalysis {
  language: string;
  original: CVSections;
  optimized: CVSections;
  optimized_translations: Record<string, CVSections>;
  score: CVScore;
}

export interface AnalyzeResponse {
  success: boolean;
  data: CVAnalysis | null;
  error: string | null;
}

export interface TemplateInfo {
  id: string;
  name: string;
  description: string;
  preview_url: string | null;
}

export type Step = "upload" | "analyzing" | "editing" | "generating" | "complete";
