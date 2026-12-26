import { jsPDF } from 'jspdf';
import type { CoverLetterData, CVData, CVSectionId } from '../types/resume';
import {
  getFilledCertifications,
  getFilledEducation,
  getFilledExperience,
  getFilledLanguages,
  getFilledProjects,
  getFilledSimpleEntries,
  getFilledSkills,
  isSectionVisibleAndFilled,
  SECTION_LABELS,
  stripBracketPlaceholders,
} from './cvHelpers';

const NAVY: [number, number, number] = [11, 42, 74];
const EUROPE_BLUE: [number, number, number] = [24, 74, 118];
const SKY_BLUE: [number, number, number] = [14, 165, 233];
const SLATE_900: [number, number, number] = [15, 23, 42];
const SLATE_600: [number, number, number] = [71, 85, 105];
const BORDER_LIGHT: [number, number, number] = [203, 213, 225];

function sanitizeFilename(raw: string, fallback: string): string {
  const clean = raw
    .trim()
    .replace(/\.pdf$/i, '')
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[_-]+|[_-]+$/g, '');
  return clean || fallback;
}

/** Default CV file name (without extension), e.g. "Ayesha_Khan_CV". */
export function defaultCvPdfFilename(cv: CVData): string {
  const name = cv.personal.fullName.trim();
  return name ? `${sanitizeFilename(name, 'EuroResume')}_CV` : 'EuroResume_CV';
}

/** Default cover-letter file name (without extension). */
export function defaultCoverLetterPdfFilename(cv: CVData, letter: CoverLetterData): string {
  const applicantName =
    (letter.cvSource === 'upload' ? letter.uploadedApplicantName.trim() : '') ||
    cv.personal.fullName.trim();
  return applicantName
    ? `${sanitizeFilename(applicantName, 'EuroResume')}_Cover_Letter`
    : 'EuroResume_Cover_Letter';
}

/** Turn whatever the user typed into a safe "<name>.pdf" file name. */
export function resolvePdfFilename(requested: string | undefined, fallbackBase: string): string {
  return `${sanitizeFilename(requested ?? '', fallbackBase)}.pdf`;
}

export function downloadCvPdf(cv: CVData, requestedFilename?: string): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  const headerColor: [number, number, number] =
    cv.templateId === 'sky-modern' || cv.templateId === 'gulf-clean' ? EUROPE_BLUE : NAVY;
  const accentColor: [number, number, number] =
    cv.templateId === 'sky-modern' ? SKY_BLUE : EUROPE_BLUE;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  // Render Personal header band if visible & filled
  if (isSectionVisibleAndFilled(cv, 'personal')) {
    doc.setFillColor(...headerColor);
    doc.rect(0, 0, pageWidth, 38, 'F');

    const fullName = cv.personal.fullName.trim() || 'Curriculum Vitae';
    const jobTitle = cv.personal.jobTitle.trim();
    const hasPhoto = Boolean(
      cv.personal.photoDataUrl && cv.personal.photoDataUrl.startsWith('data:image/')
    );
    const textMaxWidth = hasPhoto ? contentWidth - 28 : contentWidth;

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text(fullName, margin, 17, { maxWidth: textMaxWidth });

    if (jobTitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(219, 234, 254);
      doc.text(jobTitle, margin, 25, { maxWidth: textMaxWidth });
    }

    const locationStr = [cv.personal.city.trim(), cv.personal.country.trim()]
      .filter(Boolean)
      .join(', ');
    const contactParts = [
      cv.personal.email.trim(),
      cv.personal.phone.trim(),
      locationStr,
      cv.personal.nationality.trim() ? `Nationality: ${cv.personal.nationality.trim()}` : '',
    ].filter(Boolean);

    if (contactParts.length > 0) {
      doc.setFontSize(8.5);
      doc.setTextColor(226, 232, 240);
      doc.text(contactParts.join('  |  '), margin, 32, { maxWidth: textMaxWidth });
    }

    if (hasPhoto) {
      try {
        const imgType = cv.personal.photoDataUrl.includes('image/png') ? 'PNG' : 'JPEG';
        doc.addImage(cv.personal.photoDataUrl, imgType, pageWidth - margin - 22, 7, 22, 24);
      } catch {
        // Ignore malformed image data
      }
    }

    y = 46;
    const linkParts = [cv.personal.linkedin.trim(), cv.personal.website.trim()].filter(Boolean);
    if (linkParts.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...SLATE_600);
      doc.text(linkParts.join('  |  '), margin, y);
      y += 7;
    }
  }

  const drawSectionHeading = (title: string) => {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...accentColor);
    doc.text(title.toUpperCase(), margin, y);
    y += 2.2;
    doc.setDrawColor(...accentColor);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5.5;
  };

  const renderSection = (sectionId: CVSectionId) => {
    if (sectionId === 'personal' || !isSectionVisibleAndFilled(cv, sectionId)) return;

    switch (sectionId) {
      case 'summary': {
        drawSectionHeading(SECTION_LABELS.summary);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(...SLATE_900);
        const lines = doc.splitTextToSize(cv.summary.trim(), contentWidth) as string[];
        ensureSpace(lines.length * 4.6 + 4);
        doc.text(lines, margin, y);
        y += lines.length * 4.6 + 5;
        break;
      }
      case 'experience': {
        drawSectionHeading(SECTION_LABELS.experience);
        for (const exp of getFilledExperience(cv)) {
          const endLabel = exp.currentlyWorking ? 'Present' : exp.endDate.trim();
          const dateRange = [exp.startDate.trim(), endLabel].filter(Boolean).join(' – ');
          const place = [exp.city.trim(), exp.country.trim()].filter(Boolean).join(', ');
          const orgLine = [exp.company.trim(), place].filter(Boolean).join(' · ');
          const descLines = exp.description.trim()
            ? (doc.splitTextToSize(exp.description.trim(), contentWidth) as string[])
            : [];
          ensureSpace(14 + descLines.length * 4.4);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(10);
          doc.setTextColor(...SLATE_900);
          doc.text(exp.role.trim() || 'Role', margin, y);
          if (dateRange) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(...SLATE_600);
            doc.text(dateRange, pageWidth - margin, y, { align: 'right' });
          }
          y += 4.5;
          if (orgLine) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9);
            doc.setTextColor(...accentColor);
            doc.text(orgLine, margin, y);
            y += 4.5;
          }
          if (descLines.length > 0) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9.2);
            doc.setTextColor(...SLATE_900);
            doc.text(descLines, margin, y);
            y += descLines.length * 4.4 + 2;
          }
          y += 3;
        }
        y += 2;
        break;
      }
      case 'education': {
        drawSectionHeading(SECTION_LABELS.education);
        for (const edu of getFilledEducation(cv)) {
          const endLabel = edu.currentlyStudying ? 'Present' : edu.endDate.trim();
          const dateRange = [edu.startDate.trim(), endLabel].filter(Boolean).join(' – ');
          const place = [edu.city.trim(), edu.country.trim()].filter(Boolean).join(', ');
          const instLine = [edu.institution.trim(), place].filter(Boolean).join(' · ');
          const descLines = edu.description.trim()
            ? (doc.splitTextToSize(edu.description.trim(), contentWidth) as string[])
            : [];
          ensureSpace(14 + descLines.length * 4.4);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(10);
          doc.setTextColor(...SLATE_900);
          doc.text(edu.degree.trim() || 'Qualification', margin, y);
          if (dateRange) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(...SLATE_600);
            doc.text(dateRange, pageWidth - margin, y, { align: 'right' });
          }
          y += 4.5;
          if (instLine) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9);
            doc.setTextColor(...accentColor);
            doc.text(instLine, margin, y);
            y += 4.5;
          }
          if (descLines.length > 0) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9.2);
            doc.setTextColor(...SLATE_900);
            doc.text(descLines, margin, y);
            y += descLines.length * 4.4 + 2;
          }
          y += 3;
        }
        y += 2;
        break;
      }
      case 'languages': {
        drawSectionHeading(SECTION_LABELS.languages);
        const langs = getFilledLanguages(cv);
        const colWidth = contentWidth / 2;
        for (let i = 0; i < langs.length; i += 2) {
          ensureSpace(7);
          const left = langs[i];
          const right = langs[i + 1];
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9.3);
          doc.setTextColor(...SLATE_900);
          doc.text(`${left.name.trim()}:`, margin, y);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(...SLATE_600);
          doc.text(left.level, margin + 34, y);
          if (right) {
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...SLATE_900);
            doc.text(`${right.name.trim()}:`, margin + colWidth, y);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...SLATE_600);
            doc.text(right.level, margin + colWidth + 34, y);
          }
          y += 5.5;
        }
        y += 3;
        break;
      }
      case 'skills':
      case 'softSkills': {
        drawSectionHeading(SECTION_LABELS[sectionId]);
        const list = getFilledSkills(sectionId === 'skills' ? cv.skills : cv.softSkills);
        const skillText = list.map((s) => `${s.name.trim()} (${s.level})`).join('   ·   ');
        const lines = doc.splitTextToSize(skillText, contentWidth) as string[];
        ensureSpace(lines.length * 4.8 + 4);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.3);
        doc.setTextColor(...SLATE_900);
        doc.text(lines, margin, y);
        y += lines.length * 4.8 + 4;
        break;
      }
      case 'certifications': {
        drawSectionHeading(SECTION_LABELS.certifications);
        for (const cert of getFilledCertifications(cv)) {
          ensureSpace(7);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9.3);
          doc.setTextColor(...SLATE_900);
          const label = [cert.title.trim(), cert.issuer.trim()].filter(Boolean).join(' — ');
          doc.text(label, margin, y);
          if (cert.date.trim()) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(...SLATE_600);
            doc.text(cert.date.trim(), pageWidth - margin, y, { align: 'right' });
          }
          y += 5.5;
        }
        y += 2;
        break;
      }
      case 'projects': {
        drawSectionHeading(SECTION_LABELS.projects);
        for (const proj of getFilledProjects(cv)) {
          const descLines = proj.description.trim()
            ? (doc.splitTextToSize(proj.description.trim(), contentWidth) as string[])
            : [];
          ensureSpace(11 + descLines.length * 4.4);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9.5);
          doc.setTextColor(...SLATE_900);
          const title = [proj.name.trim(), proj.role.trim()].filter(Boolean).join(' — ');
          doc.text(title, margin, y);
          if (proj.date.trim()) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(...SLATE_600);
            doc.text(proj.date.trim(), pageWidth - margin, y, { align: 'right' });
          }
          y += 4.5;
          if (descLines.length > 0) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9.2);
            doc.setTextColor(...SLATE_900);
            doc.text(descLines, margin, y);
            y += descLines.length * 4.4 + 2;
          }
          y += 2.5;
        }
        break;
      }
      case 'publications':
      case 'awards':
      case 'volunteering':
      case 'memberships':
      case 'conferences': {
        drawSectionHeading(SECTION_LABELS[sectionId]);
        for (const entry of getFilledSimpleEntries(cv[sectionId])) {
          const descLines = entry.description.trim()
            ? (doc.splitTextToSize(entry.description.trim(), contentWidth) as string[])
            : [];
          ensureSpace(10 + descLines.length * 4.4);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9.5);
          doc.setTextColor(...SLATE_900);
          const heading = [entry.title.trim(), entry.organization.trim()].filter(Boolean).join(' — ');
          doc.text(heading, margin, y);
          if (entry.date.trim()) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(...SLATE_600);
            doc.text(entry.date.trim(), pageWidth - margin, y, { align: 'right' });
          }
          y += 4.5;
          if (descLines.length > 0) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9.2);
            doc.setTextColor(...SLATE_900);
            doc.text(descLines, margin, y);
            y += descLines.length * 4.4 + 2;
          }
          y += 2.5;
        }
        break;
      }
      case 'drivingLicense': {
        drawSectionHeading(SECTION_LABELS.drivingLicense);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.3);
        doc.setTextColor(...SLATE_900);
        doc.text((cv.drivingLicense || '').trim(), margin, y);
        y += 7;
        break;
      }
      case 'references': {
        drawSectionHeading(SECTION_LABELS.references);
        const refLines = doc.splitTextToSize(cv.references.trim(), contentWidth) as string[];
        ensureSpace(refLines.length * 4.6 + 4);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.3);
        doc.setTextColor(...SLATE_900);
        doc.text(refLines, margin, y);
        y += refLines.length * 4.6 + 4;
        break;
      }
    }
  };

  for (const sectionId of cv.sectionOrder) {
    renderSection(sectionId);
  }

  doc.save(resolvePdfFilename(requestedFilename, defaultCvPdfFilename(cv)));
}

export function downloadCoverLetterPdf(
  cv: CVData,
  letter: CoverLetterData,
  requestedFilename?: string
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 22;

  const isUploaded = letter.cvSource === 'upload';
  const applicantName =
    (isUploaded ? letter.uploadedApplicantName.trim() : '') ||
    cv.personal.fullName.trim() ||
    'Applicant';

  // Bug Fix 1: Applicant location comes strictly from Applicant's CV, never from job city
  const applicantLocation = isUploaded
    ? [letter.uploadedApplicantCity.trim(), letter.uploadedApplicantCountry.trim()]
        .filter(Boolean)
        .join(', ')
    : [cv.personal.city.trim(), cv.personal.country.trim()].filter(Boolean).join(', ');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...NAVY);
  doc.text(applicantName, margin, y);
  y += 6;

  const contactLines = [
    applicantLocation,
    !isUploaded ? [cv.personal.email.trim(), cv.personal.phone.trim()].filter(Boolean).join('  |  ') : '',
  ].filter(Boolean);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...SLATE_600);
  for (const line of contactLines) {
    doc.text(line, margin, y);
    y += 4.8;
  }

  y += 2;
  doc.setDrawColor(...BORDER_LIGHT);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);
  y += 9;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_900);
  doc.text(letter.letterDate, margin, y);
  y += 8;

  const recipientLocation = [letter.jobCity.trim(), letter.jobCountry.trim()]
    .filter(Boolean)
    .join(', ');
  const recipientLines = [
    letter.recipientName.trim(),
    letter.companyName.trim(),
    recipientLocation,
  ].filter(Boolean);

  if (recipientLines.length > 0) {
    for (const line of recipientLines) {
      doc.text(line, margin, y);
      y += 5;
    }
    y += 5;
  }

  const cleanSubject = stripBracketPlaceholders(letter.subject);
  if (cleanSubject) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...NAVY);
    const subjLines = doc.splitTextToSize(`Subject: ${cleanSubject}`, contentWidth) as string[];
    doc.text(subjLines, margin, y);
    y += subjLines.length * 5 + 6;
  }

  const cleanSalutation = stripBracketPlaceholders(letter.salutation) || 'Dear Hiring Team,';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_900);
  doc.text(cleanSalutation, margin, y);
  y += 8;

  const cleanBody = stripBracketPlaceholders(letter.body);
  const paragraphs = cleanBody.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
  for (const para of paragraphs) {
    const lines = doc.splitTextToSize(para.trim(), contentWidth) as string[];
    if (y + lines.length * 5 > pageHeight - 24) {
      doc.addPage();
      y = 22;
    }
    doc.text(lines, margin, y);
    y += lines.length * 5 + 4.5;
  }

  y += 4;
  if (y + 18 > pageHeight - 16) {
    doc.addPage();
    y = 22;
  }

  const cleanClosing = stripBracketPlaceholders(letter.closing) || 'Sincerely,';
  doc.text(cleanClosing, margin, y);
  y += 9;
  doc.setFont('helvetica', 'bold');
  doc.text(applicantName, margin, y);

  doc.save(
    resolvePdfFilename(requestedFilename, defaultCoverLetterPdfFilename(cv, letter))
  );
}
