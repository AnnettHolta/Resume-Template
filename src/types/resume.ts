export interface ContactInfo {
  email: string;
  phone: string;
  location: string;
  website?: string;
  linkedin?: string;
  github?: string;
}

export interface ResumeProfile {
  name: string;
  headline: string;
  summary: string;
  watermark?: string;
  contact: ContactInfo;
}

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  companyImageUrl: string;
  employmentType: string;
  location: string;
  startDate: string;
  endDate: string;
  bullets: string[];
  skills?: string[];
  allowPageBreak?: boolean;
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
}

export type SkillsDisplayMode = "all" | "per-role" | "skills";

export interface ResumeData {
  resumeId?: string;
  profile: ResumeProfile;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  skillsDisplay?: SkillsDisplayMode;
}
