import type {
  CoverLetterCVSource,
  CoverLetterLength,
  CoverLetterTone,
  CVData,
} from '../types/resume';
import {
  getFilledCertifications,
  getFilledEducation,
  getFilledExperience,
  getFilledLanguages,
  getFilledProjects,
  getFilledSkills,
  getUserLocalDate,
  stripBracketPlaceholders,
} from './cvHelpers';

export interface CoverLetterGenerationInput {
  cvSource: CoverLetterCVSource;
  cv: CVData;
  uploadedCvText: string;
  jobTitle: string;
  companyName: string;
  recipientName: string;
  jobCity: string;
  jobCountry: string;
  tone: CoverLetterTone;
  length: CoverLetterLength;
  noticePeriod: string;
  relocationNote: string;
  clientLocalDate?: string;
}

export interface GeneratedCoverLetterResult {
  letterDate: string;
  subject: string;
  salutation: string;
  body: string;
  closing: string;
}

interface ExtractedRoleFact {
  role: string;
  company: string;
  dateRange: string;
  highlights: string[];
}

interface ExtractedEducationFact {
  degree: string;
  institution: string;
}

interface ExtractedCvFacts {
  headlineTitle: string;
  summary: string;
  roles: ExtractedRoleFact[];
  generalExperienceHighlights: string[];
  education: ExtractedEducationFact[];
  skills: string[];
  softSkills: string[];
  languages: string[];
  certifications: string[];
  projects: string[];
}

function cleanLine(line: string): string {
  return line
    .replace(/^\s*(?:•|●|▪|◦|–|—|-|\*|\d+[.)])\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function ensureSentenceEnd(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function lowerFirstForClause(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  // Keep acronyms like "SQL", "MEP", "EU", "CAD" or proper nouns starting with 2+ uppercase letters intact
  if (/^[A-Z]{2,}/.test(trimmed)) return trimmed;
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
}

function joinNaturalList(items: string[]): string {
  const clean = items.map((s) => s.trim()).filter(Boolean);
  if (clean.length === 0) return '';
  if (clean.length === 1) return clean[0];
  if (clean.length === 2) return `${clean[0]} and ${clean[1]}`;
  return `${clean.slice(0, -1).join(', ')}, and ${clean[clean.length - 1]}`;
}

function prioritizeByRelevance(items: string[], targetKeywords: Set<string>): string[] {
  if (targetKeywords.size === 0) return items;
  return [...items].sort((a, b) => {
    const score = (text: string) => {
      const words = text.toLowerCase().split(/[^a-z0-9+#]+/);
      return words.reduce((acc, w) => (w.length > 2 && targetKeywords.has(w) ? acc + 1 : acc), 0);
    };
    return score(b) - score(a);
  });
}

function extractFactsFromBuilderCv(cv: CVData, targetKeywords: Set<string>): ExtractedCvFacts {
  const filledExp = getFilledExperience(cv);
  const roles: ExtractedRoleFact[] = filledExp.map((exp) => {
    const endLabel = exp.currentlyWorking ? 'Present' : exp.endDate.trim();
    const dateRange = [exp.startDate.trim(), endLabel].filter(Boolean).join(' – ');
    const bullets = exp.description
      .split(/\r?\n/)
      .map(cleanLine)
      .filter((line) => line.length >= 12);

    return {
      role: exp.role.trim(),
      company: exp.company.trim(),
      dateRange,
      highlights: bullets,
    };
  });

  const education: ExtractedEducationFact[] = getFilledEducation(cv).map((edu) => ({
    degree: edu.degree.trim(),
    institution: edu.institution.trim(),
  }));

  const rawSkills = getFilledSkills(cv.skills).map((s) => s.name.trim());
  const rawSoftSkills = getFilledSkills(cv.softSkills).map((s) => s.name.trim());
  const languages = getFilledLanguages(cv).map((l) => `${l.name.trim()} (${l.level})`);
  const certifications = getFilledCertifications(cv).map((c) =>
    [c.title.trim(), c.issuer.trim()].filter(Boolean).join(' — ')
  );
  const projects = getFilledProjects(cv).map((p) => p.name.trim()).filter(Boolean);

  return {
    headlineTitle: cv.personal.jobTitle.trim() || roles[0]?.role || '',
    summary: cv.summary.trim(),
    roles,
    generalExperienceHighlights: [],
    education,
    skills: prioritizeByRelevance(rawSkills, targetKeywords),
    softSkills: rawSoftSkills,
    languages,
    certifications,
    projects,
  };
}

type ParsedSectionKey =
  | 'header'
  | 'summary'
  | 'experience'
  | 'education'
  | 'languages'
  | 'skills'
  | 'softSkills'
  | 'certifications'
  | 'projects'
  | 'other';

function detectSectionHeader(line: string): ParsedSectionKey | null {
  const normalized = line
    .replace(/[:\-–—|_]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  if (normalized.length > 48) return null;

  if (/^(profile summary|professional summary|summary|career objective|objective|about me|profile)$/.test(normalized)) {
    return 'summary';
  }
  if (/^(work experience|professional experience|experience|employment history|employment|career history)$/.test(normalized)) {
    return 'experience';
  }
  if (/^(education & training|education and training|education|academic background|qualifications|academic qualifications)$/.test(normalized)) {
    return 'education';
  }
  if (/^(language skills|languages|linguistic skills)$/.test(normalized)) {
    return 'languages';
  }
  if (/^(digital & technical skills|digital and technical skills|technical skills|core competencies|key skills|skills|competencies)$/.test(normalized)) {
    return 'skills';
  }
  if (/^(communication & soft skills|communication and soft skills|soft skills|interpersonal skills)$/.test(normalized)) {
    return 'softSkills';
  }
  if (/^(certifications & licenses|certifications and licenses|certifications|certificates|licenses|licenses|training)$/.test(normalized)) {
    return 'certifications';
  }
  if (/^(key projects|projects|selected projects)$/.test(normalized)) {
    return 'projects';
  }
  if (/^(publications|honours & awards|awards|volunteering|memberships|conferences|driving license|references|personal details)$/.test(normalized)) {
    return 'other';
  }

  return null;
}

function isContactOrNoiseLine(line: string): boolean {
  if (!line) return true;
  if (line.includes('@') || /https?:\/\/|www\.|linkedin\.com|github\.com/i.test(line)) return true;
  if (/^(email|phone|tel|mobile|address|nationality|website|linkedin)\s*:/i.test(line)) return true;
  if (/^\+?[\d\s\-().]{7,}$/.test(line)) return true;
  return false;
}

function extractFactsFromUploadedText(
  rawText: string,
  targetKeywords: Set<string>
): ExtractedCvFacts {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const buckets: Record<ParsedSectionKey, string[]> = {
    header: [],
    summary: [],
    experience: [],
    education: [],
    languages: [],
    skills: [],
    softSkills: [],
    certifications: [],
    projects: [],
    other: [],
  };

  let currentSection: ParsedSectionKey = 'header';
  for (const line of lines) {
    const matched = detectSectionHeader(line);
    if (matched) {
      currentSection = matched;
      continue;
    }
    buckets[currentSection].push(line);
  }

  // Headline title from header lines (line after name, non-contact, concise)
  let headlineTitle = '';
  for (let i = 1; i < Math.min(buckets.header.length, 6); i += 1) {
    const candidate = buckets.header[i];
    if (
      !isContactOrNoiseLine(candidate) &&
      candidate.length >= 4 &&
      candidate.length <= 70 &&
      !/,/.test(candidate) &&
      !/\b(curriculum vitae|resume)\b/i.test(candidate)
    ) {
      headlineTitle = candidate;
      break;
    }
  }

  const summary = buckets.summary
    .filter((l) => !isContactOrNoiseLine(l))
    .join(' ')
    .trim();

  // Parse Experience highlights & role hints
  const roles: ExtractedRoleFact[] = [];
  const generalExperienceHighlights: string[] = [];

  const datePattern =
    /\b(?:(?:0?[1-9]|1[0-2])\/\d{4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|\d{4})\s*(?:[-–—]|to)\s*(?:present|current|(?:0?[1-9]|1[0-2])\/\d{4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|\d{4})\b/i;

  for (const line of buckets.experience) {
    if (isContactOrNoiseLine(line)) continue;
    const isBullet = /^\s*(?:•|●|▪|◦|-|\*|\d+\.)/.test(line);
    const cleaned = cleanLine(line);
    if (!cleaned) continue;

    if (!isBullet && (cleaned.includes('|') || cleaned.includes('—') || cleaned.includes(' at ')) && cleaned.length <= 95) {
      const strippedDates = cleaned.replace(datePattern, '').trim();
      const parts = strippedDates.split(/\s*(?:\||—|\bat\b)\s*/).map((p) => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        roles.push({
          role: parts[0],
          company: parts[1],
          dateRange: '',
          highlights: [],
        });
        continue;
      }
    }

    if (cleaned.length >= 18 && cleaned.length <= 240) {
      const cleanHighlight = cleaned.replace(datePattern, '').trim();
      if (cleanHighlight.length >= 18) {
        if (roles.length > 0 && isBullet) {
          roles[roles.length - 1].highlights.push(cleanHighlight);
        } else {
          generalExperienceHighlights.push(cleanHighlight);
        }
      }
    }
  }

  // Fallback if uploaded CV had no recognized headings
  if (
    roles.length === 0 &&
    generalExperienceHighlights.length === 0 &&
    buckets.summary.length === 0
  ) {
    for (const line of lines.slice(2)) {
      if (isContactOrNoiseLine(line)) continue;
      const cleaned = cleanLine(line);
      if (cleaned.length >= 24 && cleaned.length <= 220) {
        generalExperienceHighlights.push(cleaned);
      }
      if (generalExperienceHighlights.length >= 4) break;
    }
  }

  // Education
  const education: ExtractedEducationFact[] = [];
  const degreeRegex = /\b(b\.?sc|m\.?sc|b\.?a|m\.?a|b\.?eng|m\.?eng|mba|ph\.?d|bachelor|master|diploma|degree)\b/i;
  const eduLines = buckets.education.length > 0 ? buckets.education : lines;
  for (const line of eduLines) {
    if (isContactOrNoiseLine(line)) continue;
    const cleaned = cleanLine(line).replace(datePattern, '').trim();
    if (!cleaned || cleaned.length > 110) continue;
    if (buckets.education.length > 0 || degreeRegex.test(cleaned)) {
      const parts = cleaned.split(/\s*(?:\||—|–|,)\s*/).filter(Boolean);
      if (parts.length >= 2 && degreeRegex.test(parts[0])) {
        education.push({ degree: parts[0], institution: parts[1] });
      } else if (degreeRegex.test(cleaned)) {
        education.push({ degree: cleaned, institution: '' });
      }
      if (education.length >= 2) break;
    }
  }

  // Skills
  const skillTokens: string[] = [];
  const seenSkills = new Set<string>();
  const addSkill = (raw: string) => {
    const cleaned = cleanLine(raw)
      .replace(/\s*\((?:beginner|intermediate|advanced|expert)\)\s*/gi, '')
      .trim();
    if (!cleaned || cleaned.length < 2 || cleaned.length > 42) return;
    const key = cleaned.toLowerCase();
    if (!seenSkills.has(key)) {
      seenSkills.add(key);
      skillTokens.push(cleaned);
    }
  };

  for (const line of [...buckets.skills, ...buckets.softSkills]) {
    const parts = line.split(/[·|,•;]/);
    for (const part of parts) {
      addSkill(part);
    }
  }

  // Languages
  const languages: string[] = [];
  const seenLangs = new Set<string>();
  for (const line of buckets.languages) {
    const parts = line.split(/[·|,;]/);
    for (const part of parts) {
      const cleaned = cleanLine(part).replace(/^languages?\s*:\s*/i, '').trim();
      if (cleaned.length >= 3 && cleaned.length <= 40) {
        const key = cleaned.toLowerCase();
        if (!seenLangs.has(key)) {
          seenLangs.add(key);
          languages.push(cleaned);
        }
      }
    }
  }

  // Certifications
  const certifications = buckets.certifications
    .map(cleanLine)
    .filter((c) => c.length >= 4 && c.length <= 90)
    .slice(0, 3);

  const projects = buckets.projects
    .map(cleanLine)
    .filter((p) => p.length >= 4 && p.length <= 90)
    .slice(0, 3);

  return {
    headlineTitle: headlineTitle || roles[0]?.role || '',
    summary,
    roles,
    generalExperienceHighlights: prioritizeByRelevance(generalExperienceHighlights, targetKeywords),
    education,
    skills: prioritizeByRelevance(skillTokens, targetKeywords),
    softSkills: [],
    languages,
    certifications,
    projects,
  };
}

function buildOpeningParagraph(
  facts: ExtractedCvFacts,
  localDate: string,
  jobTitle: string,
  companyName: string,
  recipientLocation: string,
  tone: CoverLetterTone,
  length: CoverLetterLength
): string {
  const rolePhrase = jobTitle ? `the ${jobTitle} position` : 'an open position';
  const companyPhrase = companyName ? ` at ${companyName}` : ' with your organisation';
  const locationPhrase = recipientLocation ? ` in ${recipientLocation}` : '';

  let opener = '';
  if (tone === 'Warm') {
    opener = `I am pleased to write to you on ${localDate} to express my sincere interest in ${rolePhrase}${companyPhrase}${locationPhrase}.`;
  } else if (tone === 'Confident') {
    opener = `I am writing on ${localDate} to apply for ${rolePhrase}${companyPhrase}${locationPhrase}.`;
  } else {
    opener = `I am writing on ${localDate} to submit my application for ${rolePhrase}${companyPhrase}${locationPhrase}.`;
  }

  const profileBits: string[] = [];
  if (facts.headlineTitle) {
    if (tone === 'Confident') {
      profileBits.push(
        `With a background as a ${facts.headlineTitle}, I bring relevant capabilities and structured experience to this role.`
      );
    } else if (tone === 'Warm') {
      profileBits.push(
        `Having worked as a ${facts.headlineTitle}, I am enthusiastic about the prospect of contributing my skills to your team.`
      );
    } else {
      profileBits.push(
        `With a professional background as a ${facts.headlineTitle}, my curriculum vitae outlines the experience and qualifications I can contribute to this role.`
      );
    }
  } else {
    profileBits.push(
      'Please find my curriculum vitae outlining my background, qualifications, and core capabilities.'
    );
  }

  if (length !== 'Short' && facts.summary) {
    const firstSummarySentence = facts.summary.split(/(?<=[.!?])\s+/)[0]?.trim() || '';
    if (
      firstSummarySentence.length >= 25 &&
      firstSummarySentence.length <= 240 &&
      firstSummarySentence.toLowerCase() !== facts.headlineTitle.toLowerCase()
    ) {
      profileBits.push(ensureSentenceEnd(firstSummarySentence));
    }
  }

  return `${opener} ${profileBits.join(' ')}`.trim();
}

function buildExperienceParagraph(
  facts: ExtractedCvFacts,
  tone: CoverLetterTone,
  length: CoverLetterLength
): string {
  const sentences: string[] = [];
  const primaryRole = facts.roles[0];
  const secondaryRole = facts.roles[1];

  if (primaryRole && (primaryRole.role || primaryRole.company)) {
    const rolePart = primaryRole.role ? `as ${primaryRole.role}` : 'in my recent role';
    const companyPart = primaryRole.company ? ` at ${primaryRole.company}` : '';
    const datePart = primaryRole.dateRange ? ` (${primaryRole.dateRange})` : '';

    if (primaryRole.highlights.length > 0) {
      const topHighlights = primaryRole.highlights
        .slice(0, length === 'Detailed' ? 2 : 1)
        .map((h) => lowerFirstForClause(h.replace(/[.!?]+$/, '')));
      const highlights = highlightsRaw.map(h=>h.replace(/\btaught\b/gi,"teaching").replace(/\bprepared\b/gi,"preparing").replace(/\bcoordinated\b/gi,"coordinating").replace(/\bmanaged\b/gi,"managing")); const lead =
        tone === 'Confident'
          ? `In my position ${rolePart}${companyPart}${datePart}, I took direct responsibility for`
          : `Most recently ${rolePart}${companyPart}${datePart}, my work focused on`;
      sentences.push(`${lead} ${joinNaturalList(topHighlights)}.`);
    } else {
      sentences.push(
        `My background includes working ${rolePart}${companyPart}${datePart}, where I applied practical judgement, clear documentation, and reliable execution.`
      );
    }
  } else if (facts.generalExperienceHighlights.length > 0) {
    const count = length === 'Detailed' ? 2 : 1;
    const chosen = facts.generalExperienceHighlights
      .slice(0, count)
      .map((h) => lowerFirstForClause(h.replace(/[.!?]+$/, '')));
    sentences.push(
      `Across my professional background, my key responsibilities have included ${joinNaturalList(chosen)}.`
    );
  }

  if (length === 'Detailed' && secondaryRole && (secondaryRole.role || secondaryRole.company)) {
    const prevRole = secondaryRole.role || 'a previous role';
    const prevCompany = secondaryRole.company ? ` at ${secondaryRole.company}` : '';
    const prevHighlight = secondaryRole.highlights[0]
      ? `, where I worked on ${lowerFirstForClause(secondaryRole.highlights[0].replace(/[.!?]+$/, ''))}`
      : '';
    sentences.push(`Prior to that, I served as ${prevRole}${prevCompany}${prevHighlight}.`);
  }

  // Skills & Qualifications integration
  const topSkills = facts.skills.slice(0, length === 'Short' ? 3 : 5);
  if (topSkills.length > 0) {
    if (tone === 'Confident') {
      sentences.push(`I bring practical proficiency in ${joinNaturalList(topSkills)}.`);
    } else {
      sentences.push(`My technical skill set includes ${joinNaturalList(topSkills)}.`);
    }
  }

  if (length === 'Short') {
    const edu = facts.education[0];
    if (edu && edu.degree) {
      const inst = edu.institution ? ` from ${edu.institution}` : '';
      sentences.push(`I also hold a ${edu.degree}${inst}.`);
    }
  }

  return sentences.join(' ').trim();
}

function buildQualificationsAndAlignmentParagraph(
  facts: ExtractedCvFacts,
  companyName: string,
  tone: CoverLetterTone
): string {
  const sentences: string[] = [];

  const edu = facts.education[0];
  if (edu && edu.degree) {
    const inst = edu.institution ? ` at ${edu.institution}` : '';
    sentences.push(`Academically, I completed ${edu.degree}${inst}.`);
  }

  if (facts.certifications.length > 0) {
    sentences.push(
      `In addition, I hold ${joinNaturalList(facts.certifications.slice(0, 2))}.`
    );
  }

  if (facts.languages.length > 0) {
    sentences.push(`My working languages include ${joinNaturalList(facts.languages.slice(0, 4))}.`);
  }

  if (facts.softSkills.length > 0) {
    sentences.push(
      `Colleagues and supervisors also rely on my strengths in ${joinNaturalList(facts.softSkills.slice(0, 3))}.`
    );
  } else if (facts.projects.length > 0) {
    sentences.push(
      `Notable project work outlined in my CV includes ${joinNaturalList(facts.projects.slice(0, 2))}.`
    );
  }

  if (sentences.length === 0) {
    const targetOrg = companyName || 'your organisation';
    sentences.push(
      tone === 'Warm'
        ? `I value dependable teamwork, clear communication, and continuous learning, and I would be glad to bring those qualities to ${targetOrg}.`
        : `I approach every assignment with attention to quality, clear documentation, and structured collaboration suited to ${targetOrg}.`
    );
  }

  return sentences.join(' ').trim();
}

function buildClosingParagraph(
  companyName: string,
  noticePeriod: string,
  relocationNote: string,
  tone: CoverLetterTone,
  length: CoverLetterLength
): string {
  const sentences: string[] = [];

  if (noticePeriod) {
    sentences.push(`Regarding availability, my current notice period is ${noticePeriod}.`);
  }
  if (relocationNote) {
    sentences.push(ensureSentenceEnd(relocationNote));
  }

  const orgPhrase = companyName ? ` at ${companyName}` : '';

  if (tone === 'Warm') {
    sentences.push(
      length === 'Short'
        ? `Thank you warmly for considering my application${orgPhrase}. I would welcome the chance to speak with you soon.`
        : `Thank you for taking the time to review my application. I would welcome the opportunity to discuss how my background could support your team${orgPhrase}.`
    );
  } else if (tone === 'Confident') {
    sentences.push(
      length === 'Short'
        ? `Thank you for your consideration. I look forward to discussing how I can contribute${orgPhrase}.`
        : `Thank you for considering my application. I welcome the opportunity to discuss how my experience and skills align with your requirements${orgPhrase}.`
    );
  } else {
    sentences.push(
      length === 'Short'
        ? `Thank you for your time and consideration. I look forward to hearing from you regarding next steps.`
        : `Thank you for your time and consideration. I look forward to the opportunity to discuss my application and how I can contribute${orgPhrase}.`
    );
  }

  return sentences.join(' ').trim();
}

export function generateCoverLetterInBrowser(
  input: CoverLetterGenerationInput
): GeneratedCoverLetterResult {
  const localDate = input.clientLocalDate || getUserLocalDate();
  const jobTitle = input.jobTitle.trim();
  const companyName = input.companyName.trim();
  const recipientName = input.recipientName.trim();
  const jobCity = input.jobCity.trim();
  const jobCountry = input.jobCountry.trim();
  const noticePeriod = input.noticePeriod.trim();
  const relocationNote = input.relocationNote.trim();
  const recipientLocation = [jobCity, jobCountry].filter(Boolean).join(', ');

  const targetKeywords = new Set(
    `${jobTitle} ${companyName}`
      .toLowerCase()
      .split(/[^a-z0-9+#]+/)
      .filter((w) => w.length > 2)
  );

  const facts =
    input.cvSource === 'upload'
      ? extractFactsFromUploadedText(input.uploadedCvText, targetKeywords)
      : extractFactsFromBuilderCv(input.cv, targetKeywords);

  const subject =
    jobTitle && companyName
      ? `Application for ${jobTitle} — ${companyName}`
      : jobTitle
        ? `Application for ${jobTitle}`
        : companyName
          ? `Application to ${companyName}`
          : facts.headlineTitle
            ? `Application — ${facts.headlineTitle}`
            : 'Job Application';

  const salutation = recipientName ? `Dear ${recipientName},` : 'Dear Hiring Team,';

  const closing =
    input.tone === 'Warm'
      ? 'Warm regards,'
      : input.tone === 'Confident'
        ? 'Best regards,'
        : 'Sincerely,';

  const paragraphs: string[] = [];

  paragraphs.push(
    buildOpeningParagraph(
      facts,
      localDate,
      jobTitle,
      companyName,
      recipientLocation,
      input.tone,
      input.length
    )
  );

  const expPara = buildExperienceParagraph(facts, input.tone, input.length);
  if (expPara) {
    paragraphs.push(expPara);
  }

  if (input.length !== 'Short') {
    const qualPara = buildQualificationsAndAlignmentParagraph(facts, companyName, input.tone);
    if (qualPara) {
      paragraphs.push(qualPara);
    }
  }

  paragraphs.push(
    buildClosingParagraph(companyName, noticePeriod, relocationNote, input.tone, input.length)
  );

  const rawBody = paragraphs.filter((p) => p.trim().length > 0).join('\n\n');

  return {
    letterDate: localDate,
    subject: stripBracketPlaceholders(subject),
    salutation: stripBracketPlaceholders(salutation),
    body: stripBracketPlaceholders(rawBody),
    closing: stripBracketPlaceholders(closing),
  };
}
