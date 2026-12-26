import {
  type CertificationItem,
  type CoverLetterData,
  type CVData,
  type CVSectionId,
  type CVTemplateId,
  type EducationItem,
  type LanguageItem,
  type ProjectItem,
  type SimpleEntryItem,
  type SkillItem,
  type WorkExperienceItem,
} from '../types/resume';

export const DEFAULT_SECTION_ORDER: CVSectionId[] = [
  'personal',
  'summary',
  'experience',
  'education',
  'languages',
  'skills',
  'softSkills',
  'certifications',
  'projects',
  'publications',
  'awards',
  'volunteering',
  'memberships',
  'conferences',
  'drivingLicense',
  'references',
];

export const SECTION_LABELS: Record<CVSectionId, string> = {
  personal: 'Personal Details',
  summary: 'Profile Summary',
  experience: 'Work Experience',
  education: 'Education & Training',
  languages: 'Language Skills',
  skills: 'Digital & Technical Skills',
  softSkills: 'Communication & Soft Skills',
  certifications: 'Certifications & Licenses',
  projects: 'Key Projects',
  publications: 'Publications & Research',
  awards: 'Honors & Awards',
  volunteering: 'Volunteering & Leadership',
  memberships: 'Professional Memberships',
  conferences: 'Conferences & Seminars',
  drivingLicense: 'Driving License',
  references: 'References',
};

export interface TemplateOption {
  id: CVTemplateId;
  name: string;
  subtitle: string;
  accentHex: string;
  headerBgHex: string;
}

export const CV_TEMPLATES: TemplateOption[] = [
  {
    id: 'europass-classic',
    name: 'Europass Classic',
    subtitle: 'Traditional European layout with structured dividers',
    accentHex: '#184A76',
    headerBgHex: '#0B2A4A',
  },
  {
    id: 'navy-executive',
    name: 'Navy Executive',
    subtitle: 'Bold deep navy banner for senior & management roles',
    accentHex: '#0B2A4A',
    headerBgHex: '#0B2A4A',
  },
  {
    id: 'sky-modern',
    name: 'Sky Modern',
    subtitle: 'Crisp sky-blue accents for tech & engineering',
    accentHex: '#0EA5E9',
    headerBgHex: '#184A76',
  },
  {
    id: 'gulf-clean',
    name: 'Gulf Compact',
    subtitle: 'High-density clean A4 sheet for UAE & Saudi portals',
    accentHex: '#184A76',
    headerBgHex: '#184A76',
  },
];

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getUserLocalDate(): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

export function stripBracketPlaceholders(text: string): string {
  return text
    .replace(/\[[^\]\n]{1,80}\]/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function createEmptyCV(): CVData {
  return {
    templateId: 'europass-classic',
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    hiddenSections: [],
    personal: {
      fullName: '',
      jobTitle: '',
      email: '',
      phone: '',
      city: '',
      country: '',
      nationality: '',
      linkedin: '',
      website: '',
      photoDataUrl: '',
    },
    summary: '',
    experience: [],
    education: [],
    languages: [],
    skills: [],
    softSkills: [],
    certifications: [],
    projects: [],
    publications: [],
    awards: [],
    volunteering: [],
    memberships: [],
    conferences: [],
    drivingLicense: '',
    references: '',
  };
}

export function normalizeCVData(raw: Partial<CVData> | null | undefined): CVData {
  const base = createEmptyCV();
  if (!raw) return base;
  const orderSet = new Set(raw.sectionOrder || []);
  const mergedOrder: CVSectionId[] = [
    ...(raw.sectionOrder || []).filter((id): id is CVSectionId => id in SECTION_LABELS),
    ...DEFAULT_SECTION_ORDER.filter((id) => !orderSet.has(id)),
  ];
  return {
    ...base,
    ...raw,
    templateId: raw.templateId || 'europass-classic',
    sectionOrder: mergedOrder,
    hiddenSections: Array.isArray(raw.hiddenSections) ? raw.hiddenSections : [],
    personal: {
      ...base.personal,
      ...(raw.personal || {}),
    },
    experience: Array.isArray(raw.experience) ? raw.experience : [],
    education: Array.isArray(raw.education) ? raw.education : [],
    languages: Array.isArray(raw.languages) ? raw.languages : [],
    skills: Array.isArray(raw.skills) ? raw.skills : [],
    softSkills: Array.isArray(raw.softSkills) ? raw.softSkills : [],
    certifications: Array.isArray(raw.certifications) ? raw.certifications : [],
    projects: Array.isArray(raw.projects) ? raw.projects : [],
    publications: Array.isArray(raw.publications) ? raw.publications : [],
    awards: Array.isArray(raw.awards) ? raw.awards : [],
    volunteering: Array.isArray(raw.volunteering) ? raw.volunteering : [],
    memberships: Array.isArray(raw.memberships) ? raw.memberships : [],
    conferences: Array.isArray(raw.conferences) ? raw.conferences : [],
  };
}

export function createSampleCV(): CVData {
  return {
    ...createEmptyCV(),
    personal: {
      fullName: 'Tariq Al-Mansoor',
      jobTitle: 'Civil & Infrastructure Project Engineer',
      email: 'tariq.almansoor@example.com',
      phone: '+971 50 482 1940',
      city: 'Dubai',
      country: 'United Arab Emirates',
      nationality: 'Jordanian',
      linkedin: 'linkedin.com/in/tariq-almansoor',
      website: '',
      photoDataUrl: '',
    },
    summary:
      'Civil engineer with experience coordinating commercial infrastructure, MEP site supervision, and contractor scheduling across Gulf and European engineering standards.',
    experience: [
      {
        id: createId('exp'),
        role: 'Site Project Engineer',
        company: 'Gulf Horizon Contracting',
        city: 'Dubai',
        country: 'United Arab Emirates',
        startDate: '03/2022',
        endDate: 'Present',
        currentlyWorking: true,
        description:
          '• Coordinate daily civil works inspections and subcontractor progress tracking\n• Oversee quality assurance sign-offs for mixed-use developments',
      },
      {
        id: createId('exp'),
        role: 'Junior Structural Engineer',
        company: 'RheinBau Ingenieure GmbH',
        city: 'Munich',
        country: 'Germany',
        startDate: '06/2019',
        endDate: '02/2022',
        currentlyWorking: false,
        description:
          '• Prepared structural calculation packages and AutoCAD reinforcement drawings\n• Compiled Eurocode compliance documentation for municipal review',
      },
    ],
    education: [
      {
        id: createId('edu'),
        degree: 'B.Sc. in Civil Engineering',
        institution: 'Technical University of Munich',
        city: 'Munich',
        country: 'Germany',
        startDate: '10/2015',
        endDate: '05/2019',
        currentlyStudying: false,
        description: 'Focus on structural mechanics and sustainable transport infrastructure.',
      },
    ],
    languages: [
      { id: createId('lang'), name: 'Arabic', level: 'Native' },
      { id: createId('lang'), name: 'English', level: 'C1' },
      { id: createId('lang'), name: 'German', level: 'B2' },
    ],
    skills: [
      { id: createId('skill'), name: 'AutoCAD & Civil 3D', level: 'Advanced' },
      { id: createId('skill'), name: 'Primavera P6 Scheduling', level: 'Intermediate' },
      { id: createId('skill'), name: 'Eurocode Structural Standards', level: 'Intermediate' },
    ],
    softSkills: [
      { id: createId('soft'), name: 'Site Stakeholder Coordination', level: 'Intermediate' },
    ],
    certifications: [
      {
        id: createId('cert'),
        title: 'NEBOSH International General Certificate',
        issuer: 'NEBOSH',
        date: '11/2023',
      },
    ],
    drivingLicense: 'Category B (UAE & EU valid)',
    references: 'Available upon request',
  };
}

export function createInitialCoverLetter(cv: CVData): CoverLetterData {
  const localDate = getUserLocalDate();
  const applicantName = cv.personal.fullName.trim();
  const roleHint = cv.personal.jobTitle.trim();

  const body = applicantName
    ? `I am writing on ${localDate} to express my interest in a position suited to my background${roleHint ? ` as a ${roleHint}` : ''}. My curriculum vitae outlines my practical experience, qualifications, and technical skills.\n\nAcross my previous roles, I have focused on dependable delivery, clear documentation, and collaborative teamwork. I would welcome the opportunity to bring this disciplined approach to your team.\n\nThank you for your time and consideration. I look forward to hearing from you regarding next steps.`
    : `I am writing on ${localDate} to express my interest in joining your organization. Please find my attached curriculum vitae outlining my background, qualifications, and core skills.\n\nI bring a practical, detail-focused approach to daily responsibilities and value clear communication across teams.\n\nThank you for considering my application. I look forward to the opportunity to discuss how I can contribute.`;

  return {
    cvSource: 'builder',
    uploadedFileName: '',
    uploadedCvText: '',
    uploadedApplicantName: '',
    uploadedApplicantCity: '',
    uploadedApplicantCountry: '',
    jobTitle: '',
    companyName: '',
    recipientName: '',
    jobCity: '',
    jobCountry: '',
    tone: 'Professional',
    length: 'Standard',
    noticePeriod: '',
    relocationNote: '',
    letterDate: localDate,
    subject: roleHint ? `Application — ${roleHint}` : 'Job Application',
    salutation: 'Dear Hiring Team,',
    body: stripBracketPlaceholders(body),
    closing: 'Sincerely,',
  };
}

export function createNewSkill(): SkillItem {
  return {
    id: createId('skill'),
    name: '',
    level: 'Intermediate',
  };
}

export function createNewExperience(): WorkExperienceItem {
  return {
    id: createId('exp'),
    role: '',
    company: '',
    city: '',
    country: '',
    startDate: '',
    endDate: '',
    currentlyWorking: false,
    description: '',
  };
}

export function createNewEducation(): EducationItem {
  return {
    id: createId('edu'),
    degree: '',
    institution: '',
    city: '',
    country: '',
    startDate: '',
    endDate: '',
    currentlyStudying: false,
    description: '',
  };
}

export function createNewLanguage(): LanguageItem {
  return {
    id: createId('lang'),
    name: '',
    level: 'B2',
  };
}

export function createNewCertification(): CertificationItem {
  return {
    id: createId('cert'),
    title: '',
    issuer: '',
    date: '',
  };
}

export function createNewProject(): ProjectItem {
  return {
    id: createId('proj'),
    name: '',
    role: '',
    date: '',
    description: '',
  };
}

export function createNewSimpleEntry(): SimpleEntryItem {
  return {
    id: createId('item'),
    title: '',
    organization: '',
    date: '',
    description: '',
  };
}

export function getFilledExperience(cv: CVData): WorkExperienceItem[] {
  return cv.experience.filter(
    (item) =>
      item.role.trim() !== '' ||
      item.company.trim() !== '' ||
      item.description.trim() !== '' ||
      item.startDate.trim() !== ''
  );
}

export function getFilledEducation(cv: CVData): EducationItem[] {
  return cv.education.filter(
    (item) =>
      item.degree.trim() !== '' ||
      item.institution.trim() !== '' ||
      item.description.trim() !== '' ||
      item.startDate.trim() !== ''
  );
}

export function getFilledLanguages(cv: CVData): LanguageItem[] {
  return cv.languages.filter((item) => item.name.trim() !== '');
}

export function getFilledSkills(items: SkillItem[]): SkillItem[] {
  return items.filter((item) => item.name.trim() !== '');
}

export function getFilledCertifications(cv: CVData): CertificationItem[] {
  return cv.certifications.filter(
    (item) => item.title.trim() !== '' || item.issuer.trim() !== '' || item.date.trim() !== ''
  );
}

export function getFilledProjects(cv: CVData): ProjectItem[] {
  return cv.projects.filter(
    (item) => item.name.trim() !== '' || item.role.trim() !== '' || item.description.trim() !== ''
  );
}

export function getFilledSimpleEntries(items: SimpleEntryItem[]): SimpleEntryItem[] {
  return items.filter(
    (item) =>
      item.title.trim() !== '' || item.organization.trim() !== '' || item.description.trim() !== ''
  );
}

export function hasPersonalContent(cv: CVData): boolean {
  const p = cv.personal;
  return Boolean(
    p.fullName.trim() ||
      p.jobTitle.trim() ||
      p.email.trim() ||
      p.phone.trim() ||
      p.city.trim() ||
      p.country.trim() ||
      p.nationality.trim() ||
      p.linkedin.trim() ||
      p.website.trim() ||
      p.photoDataUrl.trim()
  );
}

export function isSectionVisibleAndFilled(cv: CVData, sectionId: CVSectionId): boolean {
  if (cv.hiddenSections.includes(sectionId)) return false;
  switch (sectionId) {
    case 'personal':
      return hasPersonalContent(cv);
    case 'summary':
      return cv.summary.trim().length > 0;
    case 'experience':
      return getFilledExperience(cv).length > 0;
    case 'education':
      return getFilledEducation(cv).length > 0;
    case 'languages':
      return getFilledLanguages(cv).length > 0;
    case 'skills':
      return getFilledSkills(cv.skills).length > 0;
    case 'softSkills':
      return getFilledSkills(cv.softSkills).length > 0;
    case 'certifications':
      return getFilledCertifications(cv).length > 0;
    case 'projects':
      return getFilledProjects(cv).length > 0;
    case 'publications':
      return getFilledSimpleEntries(cv.publications).length > 0;
    case 'awards':
      return getFilledSimpleEntries(cv.awards).length > 0;
    case 'volunteering':
      return getFilledSimpleEntries(cv.volunteering).length > 0;
    case 'memberships':
      return getFilledSimpleEntries(cv.memberships).length > 0;
    case 'conferences':
      return getFilledSimpleEntries(cv.conferences).length > 0;
    case 'drivingLicense':
      return (cv.drivingLicense || '').trim().length > 0;
    case 'references':
      return cv.references.trim().length > 0;
  }
}

export function applyListToolbar(
  value: string,
  mode: 'bullet' | 'number'
): string {
  const lines = value.length > 0 ? value.split('\n') : [''];
  const formatted = lines.map((line, index) => {
    const cleaned = line.replace(/^\s*(?:•|-|\*|\d+\.)\s*/, '');
    if (!cleaned.trim() && lines.length > 1) return line;
    return mode === 'bullet' ? `• ${cleaned}` : `${index + 1}. ${cleaned}`;
  });
  return formatted.join('\n');
}

export interface CompletenessSectionStatus {
  id: 'personal' | 'summary' | 'experience' | 'education' | 'languages' | 'skills';
  label: string;
  complete: boolean;
  hint: string;
}

export interface CompletenessReport {
  percentage: number;
  completeSections: CompletenessSectionStatus[];
  missingSections: CompletenessSectionStatus[];
}

export function evaluateCvCompleteness(cv: CVData): CompletenessReport {
  const personalComplete =
    cv.personal.fullName.trim().length > 0 &&
    cv.personal.email.trim().length > 0 &&
    cv.personal.phone.trim().length > 0 &&
    (cv.personal.city.trim().length > 0 || cv.personal.country.trim().length > 0);

  const summaryComplete = cv.summary.trim().length >= 20;
  const experienceComplete = getFilledExperience(cv).some(
    (e) => e.role.trim().length > 0 && e.company.trim().length > 0
  );
  const educationComplete = getFilledEducation(cv).some(
    (e) => e.degree.trim().length > 0 && e.institution.trim().length > 0
  );
  const languagesComplete = getFilledLanguages(cv).length > 0;
  const skillsComplete = getFilledSkills(cv.skills).length > 0;

  const sections: CompletenessSectionStatus[] = [
    {
      id: 'personal',
      label: 'Personal Details',
      complete: personalComplete,
      hint: 'Add your name, email, phone, and city or country',
    },
    {
      id: 'summary',
      label: 'Profile Summary',
      complete: summaryComplete,
      hint: 'Write a brief summary of your background',
    },
    {
      id: 'experience',
      label: 'Work Experience',
      complete: experienceComplete,
      hint: 'Add at least one job title and employer',
    },
    {
      id: 'education',
      label: 'Education',
      complete: educationComplete,
      hint: 'Add at least one degree or qualification',
    },
    {
      id: 'languages',
      label: 'Languages',
      complete: languagesComplete,
      hint: 'List at least one language and level',
    },
    {
      id: 'skills',
      label: 'Skills',
      complete: skillsComplete,
      hint: 'Add at least one skill',
    },
  ];

  const completeSections = sections.filter((s) => s.complete);
  const missingSections = sections.filter((s) => !s.complete);
  const percentage = Math.round((completeSections.length / sections.length) * 100);

  return {
    percentage,
    completeSections,
    missingSections,
  };
}
