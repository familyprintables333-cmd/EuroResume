export type LanguageLevel = 'Native' | 'C2' | 'C1' | 'B2' | 'B1' | 'A2' | 'A1';
export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
export type CoverLetterTone = 'Professional' | 'Warm' | 'Confident';
export type CoverLetterLength = 'Short' | 'Standard' | 'Detailed';
export type CoverLetterCVSource = 'builder' | 'upload';
export type CVTemplateId = 'europass-classic' | 'navy-executive' | 'sky-modern' | 'gulf-clean';

export type CVSectionId =
  | 'personal'
  | 'summary'
  | 'experience'
  | 'education'
  | 'languages'
  | 'skills'
  | 'softSkills'
  | 'certifications'
  | 'projects'
  | 'publications'
  | 'awards'
  | 'volunteering'
  | 'memberships'
  | 'conferences'
  | 'drivingLicense'
  | 'references';

export interface PersonalDetails {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  nationality: string;
  linkedin: string;
  website: string;
  photoDataUrl: string; address?: string; dateOfBirth?: string; maritalStatus?: string; religion?: string;
}

export interface WorkExperienceItem {
  id: string;
  role: string;
  company: string;
  city: string;
  country: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  description: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  city: string;
  country: string;
  startDate: string;
  endDate: string;
  currentlyStudying: boolean;
  description: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: LanguageLevel;
}

export interface SkillItem {
  id: string;
  name: string;
  level: SkillLevel;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  date: string;
  description: string;
}

export interface SimpleEntryItem {
  id: string;
  title: string;
  organization: string;
  date: string;
  description: string;
}

export interface CVData {
  templateId: CVTemplateId;
  sectionOrder: CVSectionId[];
  hiddenSections: CVSectionId[];
  personal: PersonalDetails;
  summary: string;
  experience: WorkExperienceItem[];
  education: EducationItem[];
  languages: LanguageItem[];
  skills: SkillItem[];
  softSkills: SkillItem[];
  certifications: CertificationItem[];
  projects: ProjectItem[];
  publications: SimpleEntryItem[];
  awards: SimpleEntryItem[];
  volunteering: SimpleEntryItem[];
  memberships: SimpleEntryItem[];
  conferences: SimpleEntryItem[];
  drivingLicense: string;
  references: string;
}

export interface CoverLetterData {
  cvSource: CoverLetterCVSource;
  uploadedFileName: string;
  uploadedCvText: string;
  uploadedApplicantName: string;
  uploadedApplicantCity: string;
  uploadedApplicantCountry: string;
  jobTitle: string;
  companyName: string;
  recipientName: string;
  jobCity: string;
  jobCountry: string;
  tone: CoverLetterTone;
  length: CoverLetterLength;
  noticePeriod: string;
  relocationNote: string;
  letterDate: string;
  subject: string;
  salutation: string;
  body: string;
  closing: string;
}

export interface SavedResumeRecord {
  id: string;
  ownerId: string;
  title: string;
  data: CVData;
  updatedAt?: string;
}

export interface SavedCoverLetterRecord {
  id: string;
  ownerId: string;
  title: string;
  data: CoverLetterData;
  updatedAt?: string;
}
