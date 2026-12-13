export interface OverlapFacts {
  matchedSkills: string[];
  matchedDomains: string[];
  matchedProjects: string[];
  matchedExperiences: string[];
  locationMatch: string | null;
  founderHighlight: string | null;
  semanticSimilarity: number;
}

export interface MatchResult {
  totalScore: number;
  skillScore: number;
  domainScore: number;
  experienceScore: number;
  roleScore: number;
  locationStageScore: number;
  semanticScore: number;
  primaryConnection: string;
  reasons: string[];
  overlapFacts: OverlapFacts;
}

export interface GeneratedEmailResult {
  subject: string;
  body: string;
  highlightedLine: string;
  factsUsed: string[];
  generationEngine: "ollama" | "deterministic";
  wordCount: number;
}

export interface ParsedResumeData {
  rawText: string;
  engine: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  headline: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  bio: string | null;
  educations: Array<{
    institution: string;
    degree: string;
    fieldOfStudy: string | null;
    graduationYear: number | null;
    cgpa: string | null;
  }>;
  skills: Array<{
    name: string;
    category: string;
  }>;
  experiences: Array<{
    company: string;
    role: string;
    duration: string | null;
    description: string | null;
    isInternship: boolean;
  }>;
  projects: Array<{
    name: string;
    description: string | null;
    techStack: string[];
  }>;
  certifications: string[];
  achievements: string[];
  careerInterests: string[];
  suggestedInterests: string[];
  preferredRoles: string[];
  suggestedRoles: string[];
  suggestedDomains: string[];
  reviewFlags: string[];
}

export type OutreachStatus =
  | "Draft"
  | "Reviewed"
  | "Test Sent"
  | "Ready to Send"
  | "Contacted"
  | "Replied"
  | "Follow-up Needed"
  | "Not Interested";

export const OUTREACH_STATUSES: OutreachStatus[] = [
  "Draft",
  "Reviewed",
  "Test Sent",
  "Ready to Send",
  "Contacted",
  "Replied",
  "Follow-up Needed",
  "Not Interested",
];

export type EmailVerificationStatus =
  | "Verified"
  | "Publicly listed, not independently verified"
  | "Inferred"
  | "Invalid"
  | "Unknown";
