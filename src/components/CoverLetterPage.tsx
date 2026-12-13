import React, { useState } from 'react';
import {
  AlertCircle,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileEdit,
  FileText,
  Loader2,
  LogIn,
  RefreshCw,
  UploadCloud,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  CoverLetterData,
  CoverLetterLength,
  CoverLetterTone,
  CVData,
} from '../types/resume';
import { generateCoverLetterInBrowser } from '../utils/coverLetterGenerator';
import { extractCvFileInBrowser } from '../utils/cvFileExtractor';
import { getUserLocalDate, stripBracketPlaceholders } from '../utils/cvHelpers';
import { FooterBannerAd } from './AdMobComponents';

interface CoverLetterPageProps {
  cv: CVData;
  letter: CoverLetterData;
  onChange: (next: CoverLetterData) => void;
  onRequestDownloadPdf: () => void;
  onRequestSaveToAccount: (title: string) => void;
  onSignIn: () => void;
  user: User | null;
  saveStatusMessage: string | null;
}

const TONES: CoverLetterTone[] = ['Professional', 'Warm', 'Confident'];
const LENGTHS: CoverLetterLength[] = ['Short', 'Standard', 'Detailed'];

function toFriendlyUserError(err: unknown, fallback: string): string {
  if (!(err instanceof Error)) return fallback;
  const msg = err.message.trim();
  if (
    !msg ||
    /json|unexpected token|syntaxerror|typeerror|network|fetch|worker|undefined|null/i.test(msg)
  ) {
    return fallback;
  }
  return msg;
}

export function CoverLetterPage({
  cv,
  letter,
  onChange,
  onRequestDownloadPdf,
  onRequestSaveToAccount,
  onSignIn,
  user,
  saveStatusMessage,
}: CoverLetterPageProps) {
  const [drafting, setDrafting] = useState(false);
  const [extractingFile, setExtractingFile] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const isUploaded = letter.cvSource === 'upload';

  // Bug Fix 1: Applicant location comes strictly from applicant CV, never job city
  const applicantName =
    (isUploaded ? letter.uploadedApplicantName.trim() : '') ||
    cv.personal.fullName.trim() ||
    'Applicant Name';

  const applicantLocation = isUploaded
    ? [letter.uploadedApplicantCity.trim(), letter.uploadedApplicantCountry.trim()]
        .filter(Boolean)
        .join(', ')
    : [cv.personal.city.trim(), cv.personal.country.trim()].filter(Boolean).join(', ');

  const recipientLocation = [letter.jobCity.trim(), letter.jobCountry.trim()]
    .filter(Boolean)
    .join(', ');

  const handleCvFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setDraftError(null);
    setExtractingFile(true);

    try {
      const extracted = await extractCvFileInBrowser(file);
      onChange({
        ...letter,
        cvSource: 'upload',
        uploadedFileName: file.name,
        uploadedCvText: extracted.text,
        uploadedApplicantName: extracted.fullName || letter.uploadedApplicantName,
        uploadedApplicantCity: extracted.city || letter.uploadedApplicantCity,
        uploadedApplicantCountry: extracted.country || letter.uploadedApplicantCountry,
      });
    } catch (err) {
      setDraftError(
        toFriendlyUserError(
          err,
          'We could not read that CV file. Please try another PDF, DOCX, or TXT file, or switch to Built in EuroResume.'
        )
      );
    } finally {
      setExtractingFile(false);
    }
  };

  const handleDraftLetter = () => {
    setDraftError(null);
    if (isUploaded && !letter.uploadedCvText.trim()) {
      setDraftError(
        'Please upload your PDF, DOCX, or TXT CV file first, or switch to Built in EuroResume.'
      );
      return;
    }

    setDrafting(true);
    const localDateOnce = getUserLocalDate();

    try {
      const generated = generateCoverLetterInBrowser({
        cvSource: letter.cvSource,
        cv,
        uploadedCvText: letter.uploadedCvText,
        jobTitle: letter.jobTitle,
        companyName: letter.companyName,
        recipientName: letter.recipientName,
        jobCity: letter.jobCity,
        jobCountry: letter.jobCountry,
        tone: letter.tone,
        length: letter.length,
        noticePeriod: letter.noticePeriod,
        relocationNote: letter.relocationNote,
        clientLocalDate: localDateOnce,
      });

      onChange({
        ...letter,
        letterDate: generated.letterDate,
        subject: generated.subject,
        salutation: generated.salutation,
        body: generated.body,
        closing: generated.closing,
      });
    } catch (err) {
      setDraftError(
        toFriendlyUserError(
          err,
          'Unable to prepare the cover letter draft right now. You can edit the letter directly below.'
        )
      );
    } finally {
      setDrafting(false);
    }
  };

  const buildPlainTextLetter = (): string => {
    const lines: string[] = [applicantName];
    if (applicantLocation) lines.push(applicantLocation);
    if (!isUploaded && (cv.personal.email.trim() || cv.personal.phone.trim())) {
      lines.push([cv.personal.email.trim(), cv.personal.phone.trim()].filter(Boolean).join(' · '));
    }
    lines.push('');
    lines.push(letter.letterDate);

    if (letter.recipientName.trim() || letter.companyName.trim() || recipientLocation) {
      lines.push('');
      if (letter.recipientName.trim()) lines.push(letter.recipientName.trim());
      if (letter.companyName.trim()) lines.push(letter.companyName.trim());
      if (recipientLocation) lines.push(recipientLocation);
    }

    const cleanSubject = stripBracketPlaceholders(letter.subject);
    if (cleanSubject) {
      lines.push('');
      lines.push(`Subject: ${cleanSubject}`);
    }

    lines.push('');
    lines.push(stripBracketPlaceholders(letter.salutation) || 'Dear Hiring Team,');
    lines.push('');
    lines.push(stripBracketPlaceholders(letter.body));
    lines.push('');
    lines.push(stripBracketPlaceholders(letter.closing) || 'Sincerely,');
    lines.push(applicantName);

    return lines.join('\n').trim();
  };

  const handleCopyLetter = async () => {
    setDraftError(null);
    const fullText = buildPlainTextLetter();
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(fullText);
      } else {
        const helper = document.createElement('textarea');
        helper.value = fullText;
        helper.setAttribute('readonly', 'true');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setDraftError('Could not copy automatically. Please select the text in the letter box to copy.');
    }
  };

  const handleSaveClick = () => {
    const resolvedTitle =
      [letter.jobTitle.trim(), letter.companyName.trim()].filter(Boolean).join(' — ') ||
      'Cover Letter';
    onRequestSaveToAccount(resolvedTitle);
  };

  const syncLocalDate = () => {
    const today = getUserLocalDate();
    onChange({
      ...letter,
      letterDate: today,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Primary Actions */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2A4A]">
            Cover Letter Generator
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Tailored to the exact job you want for Europe and the Gulf. Free to draft and download without signing in.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void handleCopyLetter()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B2A4A] hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#184A76]" />
                <span>Copy Letter</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleSaveClick}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#184A76] bg-white px-4 py-2 text-xs font-semibold text-[#0B2A4A] hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <BookmarkCheck className="h-3.5 w-3.5 text-[#184A76]" />
            <span>{user ? 'Save to Account' : 'Sign In & Save'}</span>
          </button>
          <button
            type="button"
            onClick={onRequestDownloadPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2A4A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#184A76] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 text-[#FFC94D]" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Bug Fix 2: Exact sign-in line */}
      <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:flex-row sm:items-center">
        <p className="text-sm text-slate-700">
          Sign in to save your cover letter in the app and download it again anytime, on any phone.
        </p>
        {!user ? (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-[#F2F7FC] px-3.5 py-2 text-xs font-semibold text-[#0B2A4A] hover:bg-sky-100 whitespace-nowrap shrink-0"
          >
            <LogIn className="h-3.5 w-3.5 text-[#0EA5E9]" />
            <span>Sign in with Google</span>
          </button>
        ) : (
          <span className="text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
            Signed in as {user.email}
          </span>
        )}
      </div>

      {saveStatusMessage && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{saveStatusMessage}</span>
        </div>
      )}

      {draftError && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{draftError}</span>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-6">
          {/* Visible CV Source Chooser */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="font-display text-base font-bold text-[#0B2A4A]">CV Source</h2>
            <p className="mt-1 text-xs text-slate-600">
              Choose whether to base your cover letter on your EuroResume CV or an uploaded file.
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-[#F2F7FC] p-1">
              <button
                type="button"
                onClick={() => onChange({ ...letter, cvSource: 'builder' })}
                className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  !isUploaded
                    ? 'bg-[#0B2A4A] text-white shadow-xs'
                    : 'text-slate-700 hover:text-[#0B2A4A]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Built in EuroResume</span>
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...letter, cvSource: 'upload' })}
                className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  isUploaded
                    ? 'bg-[#0B2A4A] text-white shadow-xs'
                    : 'text-slate-700 hover:text-[#0B2A4A]'
                }`}
              >
                <UploadCloud className="h-3.5 w-3.5" />
                <span>Upload PDF / DOCX</span>
              </button>
            </div>

            {!isUploaded ? (
              <div className="mt-3 rounded-lg border border-slate-200 bg-[#F2F7FC] px-4 py-3 text-xs text-slate-700">
                Using CV profile:{' '}
                <strong className="text-[#0B2A4A]">
                  {cv.personal.fullName.trim() || 'Current CV Builder draft'}
                </strong>
                {cv.personal.city.trim() || cv.personal.country.trim()
                  ? ` (${[cv.personal.city.trim(), cv.personal.country.trim()].filter(Boolean).join(', ')})`
                  : ''}
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    void handleCvFileSelected(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                    isDragging
                      ? 'border-[#0EA5E9] bg-sky-50'
                      : 'border-[#0EA5E9]/60 bg-[#F2F7FC] hover:border-[#0EA5E9]'
                  }`}
                >
                  {extractingFile ? (
                    <>
                      <Loader2 className="h-7 w-7 animate-spin text-[#0EA5E9]" />
                      <p className="mt-2 text-xs font-semibold text-[#0B2A4A]">
                        Reading your CV file...
                      </p>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="h-7 w-7 text-[#0EA5E9]" />
                      <p className="mt-2 text-xs font-semibold text-[#0B2A4A]">
                        {letter.uploadedFileName
                          ? `Uploaded: ${letter.uploadedFileName}`
                          : 'Click to upload or drag and drop your CV'}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Supports PDF, DOCX, and TXT files
                      </p>
                    </>
                  )}
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                    onChange={(e) => void handleCvFileSelected(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      value={letter.uploadedApplicantName}
                      onChange={(e) =>
                        onChange({ ...letter, uploadedApplicantName: e.target.value })
                      }
                      placeholder="Applicant Name"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Your City</label>
                    <input
                      type="text"
                      value={letter.uploadedApplicantCity}
                      onChange={(e) =>
                        onChange({ ...letter, uploadedApplicantCity: e.target.value })
                      }
                      placeholder="Your City"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Your Country
                    </label>
                    <input
                      type="text"
                      value={letter.uploadedApplicantCountry}
                      onChange={(e) =>
                        onChange({ ...letter, uploadedApplicantCountry: e.target.value })
                      }
                      placeholder="Your Country"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Target Position, Tones (Professional, Warm, Confident), Lengths (Short, Standard, Detailed) */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold text-[#0B2A4A]">
                Target Position Details
              </h2>
              <button
                type="button"
                disabled={drafting}
                onClick={handleDraftLetter}
                className="inline-flex items-center gap-2 rounded-lg bg-[#184A76] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B2A4A] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {drafting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Drafting...</span>
                  </>
                ) : (
                  <>
                    <FileEdit className="h-3.5 w-3.5 text-[#FFC94D]" />
                    <span>Draft Cover Letter</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Target Job Title
                </label>
                <input
                  type="text"
                  value={letter.jobTitle}
                  onChange={(e) => onChange({ ...letter, jobTitle: e.target.value })}
                  placeholder="e.g. Site Project Engineer"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Company Name</label>
                <input
                  type="text"
                  value={letter.companyName}
                  onChange={(e) => onChange({ ...letter, companyName: e.target.value })}
                  placeholder="e.g. Siemens Energy"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Recipient Name
                </label>
                <input
                  type="text"
                  value={letter.recipientName}
                  onChange={(e) => onChange({ ...letter, recipientName: e.target.value })}
                  placeholder="Hiring Manager"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Job City</label>
                <input
                  type="text"
                  value={letter.jobCity}
                  onChange={(e) => onChange({ ...letter, jobCity: e.target.value })}
                  placeholder="e.g. Munich or Abu Dhabi"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Job Country</label>
                <input
                  type="text"
                  value={letter.jobCountry}
                  onChange={(e) => onChange({ ...letter, jobCountry: e.target.value })}
                  placeholder="e.g. Germany or UAE"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
            </div>

            {/* Restored Tone & Length Selectors */}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Tone</label>
                <div className="mt-1 grid grid-cols-3 gap-1 rounded-lg bg-[#F2F7FC] p-1">
                  {TONES.map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => onChange({ ...letter, tone })}
                      className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                        letter.tone === tone
                          ? 'bg-[#0B2A4A] text-white'
                          : 'text-slate-600 hover:text-[#0B2A4A]'
                      }`}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Length</label>
                <div className="mt-1 grid grid-cols-3 gap-1 rounded-lg bg-[#F2F7FC] p-1">
                  {LENGTHS.map((len) => (
                    <button
                      key={len}
                      type="button"
                      onClick={() => onChange({ ...letter, length: len })}
                      className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                        letter.length === len
                          ? 'bg-[#0B2A4A] text-white'
                          : 'text-slate-600 hover:text-[#0B2A4A]'
                      }`}
                    >
                      {len}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Notice Period
                </label>
                <input
                  type="text"
                  value={letter.noticePeriod}
                  onChange={(e) => onChange({ ...letter, noticePeriod: e.target.value })}
                  placeholder="e.g. 30 days or Immediate"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Relocation Note
                </label>
                <input
                  type="text"
                  value={letter.relocationNote}
                  onChange={(e) => onChange({ ...letter, relocationNote: e.target.value })}
                  placeholder="Only if applicable"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#0B2A4A]">Letter Content</h2>
              <button
                type="button"
                onClick={syncLocalDate}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#184A76] hover:text-[#0EA5E9] hover:underline"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Use Today&apos;s Date ({getUserLocalDate()})</span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Letter Date (Header &amp; Body)
                </label>
                <input
                  type="text"
                  value={letter.letterDate}
                  onChange={(e) => onChange({ ...letter, letterDate: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Subject Line</label>
                <input
                  type="text"
                  value={letter.subject}
                  onChange={(e) =>
                    onChange({ ...letter, subject: stripBracketPlaceholders(e.target.value) })
                  }
                  placeholder="Application for Position"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Salutation</label>
                <input
                  type="text"
                  value={letter.salutation}
                  onChange={(e) =>
                    onChange({ ...letter, salutation: stripBracketPlaceholders(e.target.value) })
                  }
                  placeholder="Dear Hiring Team,"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Closing</label>
                <input
                  type="text"
                  value={letter.closing}
                  onChange={(e) =>
                    onChange({ ...letter, closing: stripBracketPlaceholders(e.target.value) })
                  }
                  placeholder="Sincerely,"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700">Letter Body</label>
              <textarea
                rows={10}
                value={letter.body}
                onChange={(e) =>
                  onChange({ ...letter, body: stripBracketPlaceholders(e.target.value) })
                }
                placeholder="Write or refine your cover letter paragraphs..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-[#0EA5E9] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right: Live Cover Letter Preview */}
        <div className="lg:col-span-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-display text-sm font-bold text-[#0B2A4A]">
              Live Cover Letter Preview
            </span>
            <span className="text-xs text-slate-500">A4 Formal Letterhead</span>
          </div>

          <div
            id="cover-letter-document-preview"
            className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10"
          >
            {/* Bug Fix 1: Applicant location strictly from Applicant CV */}
            <header className="border-b border-slate-200 pb-5">
              <p className="font-display text-lg font-bold text-[#0B2A4A]">{applicantName}</p>
              {applicantLocation && (
                <p className="mt-0.5 text-xs text-slate-600">{applicantLocation}</p>
              )}
              {!isUploaded && (cv.personal.email.trim() || cv.personal.phone.trim()) && (
                <p className="mt-0.5 text-xs text-slate-600">
                  {[cv.personal.email.trim(), cv.personal.phone.trim()].filter(Boolean).join('  ·  ')}
                </p>
              )}
            </header>

            <p className="mt-6 text-sm text-slate-800">{letter.letterDate}</p>

            {(letter.recipientName.trim() || letter.companyName.trim() || recipientLocation) && (
              <div className="mt-5 space-y-0.5 text-sm text-slate-800">
                {letter.recipientName.trim() && <p>{letter.recipientName.trim()}</p>}
                {letter.companyName.trim() && (
                  <p className="font-semibold text-slate-900">{letter.companyName.trim()}</p>
                )}
                {recipientLocation && <p className="text-slate-600">{recipientLocation}</p>}
              </div>
            )}

            {stripBracketPlaceholders(letter.subject) && (
              <p className="mt-6 font-display text-sm font-bold text-[#0B2A4A]">
                Subject: {stripBracketPlaceholders(letter.subject)}
              </p>
            )}

            <p className="mt-6 text-sm text-slate-900">
              {stripBracketPlaceholders(letter.salutation) || 'Dear Hiring Team,'}
            </p>

            <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-800">
              {stripBracketPlaceholders(letter.body)
                .split(/\n\s*\n/)
                .filter((p) => p.trim().length > 0)
                .map((para, idx) => (
                  <p key={idx}>{para.trim()}</p>
                ))}
            </div>

            <div className="mt-8 text-sm text-slate-900">
              <p>{stripBracketPlaceholders(letter.closing) || 'Sincerely,'}</p>
              <p className="mt-4 font-display font-bold text-[#0B2A4A]">{applicantName}</p>
            </div>
          </div>
        </div>
      </div>

      <FooterBannerAd />
    </div>
  );
}
