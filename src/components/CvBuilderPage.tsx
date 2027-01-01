import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BookmarkCheck,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Layers,
  List,
  ListOrdered,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  CVData,
  CVSectionId,
  LanguageLevel,
  SimpleEntryItem,
  SkillLevel,
} from '../types/resume';
import {
  applyListToolbar,
  createNewCertification,
  createNewEducation,
  createNewExperience,
  createNewLanguage,
  createNewProject,
  createNewSimpleEntry,
  createNewSkill,
  CV_TEMPLATES,
  evaluateCvCompleteness,
  SECTION_LABELS,
} from '../utils/cvHelpers';
import { CvPreview } from './CvPreview';
import { FooterBannerAd } from './AdMobComponents';

interface CvBuilderPageProps {
  cv: CVData;
  onChange: (next: CVData) => void;
  onLoadSample: () => void;
  onResetEmpty: () => void;
  onRequestDownloadPdf: () => void;
  onRequestSaveToAccount: (title: string) => void;
  onNavigateCoverLetter: () => void;
  user: User | null;
  saveStatusMessage: string | null;
}

const LANGUAGE_LEVELS: LanguageLevel[] = ['Native', 'C2', 'C1', 'B2', 'B1', 'A2', 'A1'];
const SKILL_LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

function ListToolbar({
  value,
  onApply,
}: {
  value: string;
  onApply: (next: string) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => onApply(applyListToolbar(value, 'bullet'))}
        title="Format as bullet list"
        className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
      >
        <List className="h-3.5 w-3.5" />
        <span>Bullets</span>
      </button>
      <button
        type="button"
        onClick={() => onApply(applyListToolbar(value, 'number'))}
        title="Format as numbered list"
        className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
      >
        <ListOrdered className="h-3.5 w-3.5" />
        <span>Numbered</span>
      </button>
    </div>
  );
}

export function CvBuilderPage({
  cv,
  onChange,
  onRequestDownloadPdf,
  onRequestSaveToAccount,
  onNavigateCoverLetter,
  user,
  saveStatusMessage,
}: CvBuilderPageProps) {
  const [activeSection, setActiveSection] = useState<CVSectionId>('personal');
  const [sectionsDrawerOpen, setSectionsDrawerOpen] = useState(false);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [documentTitle, setDocumentTitle] = useState<string>(()=>{try{return localStorage.getItem("euroresume-cv-title")||"";}catch{return "";}});
  const [photoError, setPhotoError] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);

  useEffect(()=>{try{localStorage.setItem("euroresume-cv-title",documentTitle);}catch{}},[documentTitle]); const validationErrors=[cv.personal.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cv.personal.email)?"Enter a valid email address.":"",cv.personal.phone&&!/^\+\d[\d\s()-]{6,}$/.test(cv.personal.phone)?"Include the country code in the phone number, for example +92 300 0000000.":"",...cv.experience.filter(e=>e.startDate&&e.endDate&&(()=>{const p=(s:string)=>{const[m,y]=s.split('/').map(Number);return(y||0)*12+(m||0)};return p(e.endDate)<p(e.startDate)})()).map(()=>"Work end date must be after the start date. Use MM/YYYY."),...cv.education.filter(e=>e.startDate&&e.endDate&&(()=>{const p=(s:string)=>{const[m,y]=s.split('/').map(Number);return(y||0)*12+(m||0)};return p(e.endDate)<p(e.startDate)})()).map(()=>"Education end date must be after the start date. Use MM/YYYY."),...[...cv.experience,...cv.education].filter(e=>(e.startDate&&!/^(0[1-9]|1[0-2])\/\d{4}$/.test(e.startDate))||(e.endDate&&!/^(0[1-9]|1[0-2])\/\d{4}$/.test(e.endDate))).map(()=>"Use MM/YYYY for dates.")].filter(Boolean); const completeness = useMemo(() => evaluateCvCompleteness(cv), [cv]);

  const updatePersonal = (field: keyof CVData['personal'], value: string) => {
    onChange({
      ...cv,
      personal: {
        ...cv.personal,
        [field]: value,
      },
    });
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a JPEG or PNG image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('Please choose an image smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updatePersonal('photoDataUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleSectionVisibility = (id: CVSectionId) => {
    const isHidden = cv.hiddenSections.includes(id);
    onChange({
      ...cv,
      hiddenSections: isHidden
        ? cv.hiddenSections.filter((s) => s !== id)
        : [...cv.hiddenSections, id],
    });
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= cv.sectionOrder.length) return;
    const nextOrder = [...cv.sectionOrder];
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(targetIndex, 0, moved);
    onChange({
      ...cv,
      sectionOrder: nextOrder,
    });
  };

  const handleSaveClick = () => {
    const resolvedTitle =
      documentTitle.trim() || cv.personal.fullName.trim() || 'My Europass-Style CV';
    onRequestSaveToAccount(resolvedTitle);
  };

  const handlePreviewJump = () => {
    if (window.innerWidth < 1024) {
      setMobilePreviewOpen(true);
    } else {
      previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const renderSimpleEntriesEditor = (
    sectionKey: 'publications' | 'awards' | 'volunteering' | 'memberships' | 'conferences',
    itemLabel: string
  ) => {
    const items: SimpleEntryItem[] = cv[sectionKey];
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#0B2A4A]">
            {SECTION_LABELS[sectionKey]}
          </h2>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...cv,
                [sectionKey]: [...items, createNewSimpleEntry()],
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2A4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#184A76]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add {itemLabel}</span>
          </button>
        </div>

        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
            No entries added yet. Empty sections stay hidden automatically in preview and PDF.
          </p>
        ) : (
          <div className="space-y-5">
            {items.map((entry, idx) => (
              <div key={entry.id} className="space-y-3 border-t border-slate-200 pt-4 first:border-t-0 first:pt-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500">
                    {itemLabel} {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...cv,
                        [sectionKey]: items.filter((it) => it.id !== entry.id),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={entry.title}
                    onChange={(e) =>
                      onChange({
                        ...cv,
                        [sectionKey]: items.map((it) =>
                          it.id === entry.id ? { ...it, title: e.target.value } : it
                        ),
                      })
                    }
                    placeholder="Title"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={entry.organization}
                    onChange={(e) =>
                      onChange({
                        ...cv,
                        [sectionKey]: items.map((it) =>
                          it.id === entry.id ? { ...it, organization: e.target.value } : it
                        ),
                      })
                    }
                    placeholder="Organization or Venue"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={entry.date}
                    onChange={(e) =>
                      onChange({
                        ...cv,
                        [sectionKey]: items.map((it) =>
                          it.id === entry.id ? { ...it, date: e.target.value } : it
                        ),
                      })
                    }
                    placeholder="MM/YYYY"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#0EA5E9] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700">Details</label>
                    <ListToolbar
                      value={entry.description}
                      onApply={(next) =>
                        onChange({
                          ...cv,
                          [sectionKey]: items.map((it) =>
                            it.id === entry.id ? { ...it, description: next } : it
                          ),
                        })
                      }
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={entry.description}
                    onChange={(e) =>
                      onChange({
                        ...cv,
                        [sectionKey]: items.map((it) =>
                          it.id === entry.id ? { ...it, description: e.target.value } : it
                        ),
                      })
                    }
                    placeholder="Describe highlights or contributions..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Sticky Save / Preview / Download PDF Bar */}
      <div className="sticky top-16 z-20 -mx-4 mb-6 border-b border-slate-200 bg-[#F2F7FC]/95 px-4 py-3 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 no-print">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-[#0B2A4A] sm:text-xl">
              Europass-Style CV Builder
            </h1>
            <p className="hidden text-xs text-slate-600 sm:block">
              Build a polished European-style CV and download a clean A4 PDF. Empty sections stay hidden automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSectionsDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B2A4A] hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Layers className="h-3.5 w-3.5 text-[#0EA5E9]" />
              <span>Sections (16)</span>
            </button>
            
            
            <button
              type="button"
              onClick={handleSaveClick}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#184A76] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B2A4A] hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <BookmarkCheck className="h-3.5 w-3.5 text-[#184A76]" />
              <span>{user ? 'Save' : 'Sign In & Save'}</span>
            </button>
            <button
              type="button"
              onClick={handlePreviewJump}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0EA5E9] bg-white px-3.5 py-2 text-xs font-semibold text-[#184A76] hover:bg-sky-50 whitespace-nowrap shrink-0"
            >
              <Eye className="h-3.5 w-3.5 text-[#0EA5E9]" />
              <span>Preview</span>
            </button>
            <button
              type="button"
              onClick={onRequestDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2A4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#184A76] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-[#FFC94D]" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      </div>

      {saveStatusMessage && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{saveStatusMessage}</span>
        </div>
      )}

      {/* Visual Template Preview Cards */}
      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display text-sm font-bold text-[#0B2A4A]">Choose CV Template</p><p className="mt-1 text-xs text-slate-500">The builder has 4 layouts. The Templates gallery has 50 downloadable PDF and Word templates.</p><p className="mt-1 text-xs text-slate-500">Download PDF opens your browser print dialog: choose Save as PDF, A4, and Background graphics.</p>
          <button
            type="button"
            onClick={onNavigateCoverLetter}
            className="text-xs font-semibold text-[#184A76] hover:text-[#0EA5E9] hover:underline"
          >
            Create Cover Letter from this CV &rarr;
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CV_TEMPLATES.map((tpl) => {
            const selected = cv.templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onChange({ ...cv, templateId: tpl.id })}
                className={`flex flex-col rounded-lg border p-3 text-left transition-colors ${
                  selected
                    ? 'border-[#0EA5E9] bg-[#F2F7FC]'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                {/* Visual mini layout preview */}
                <div className="mb-2.5 w-full overflow-hidden rounded border border-slate-200 bg-white">
                  <div className="h-3 w-full" style={{ backgroundColor: tpl.headerBgHex }} />
                  <div className="space-y-1 p-2">
                    <div
                      className="h-1 w-1/2 rounded"
                      style={{ backgroundColor: tpl.accentHex }}
                    />
                    <div className="h-1 w-5/6 rounded bg-slate-200" />
                    <div className="h-1 w-2/3 rounded bg-slate-200" />
                  </div>
                </div>
                <span className="font-display text-xs font-bold text-[#0B2A4A]">{tpl.name}</span>
                <span className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-500">
                  {tpl.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Completeness Meter (Bug Fix 7: Names exact incomplete sections) */}
      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-bold text-[#0B2A4A]">
              CV Completeness
            </span>
            <span className="font-mono text-sm font-semibold text-[#184A76] tabular-nums">
              {completeness.percentage}%
            </span>
          </div>
          <span className="text-xs text-slate-500">
            {6-completeness.missingSections.length} of 6 required sections complete
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#0EA5E9] transition-all duration-200"
            style={{ width: `${completeness.percentage}%` }}
          />
        </div>

        {validationErrors.length>0 && (<div role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{validationErrors.map(e=><p key={e}>{e}</p>)}</div>)}{completeness.missingSections.length > 0 ? (
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-700">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#FFC94D]" />
            <span className="font-semibold text-[#0B2A4A]">Needs improvement:</span>
            {completeness.missingSections.map((section, idx) => (
              <React.Fragment key={section.id}>
                <button
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  title={section.hint}
                  className="font-semibold text-[#184A76] underline underline-offset-2 hover:text-[#0EA5E9]"
                >
                  {section.label}
                </button>
                {idx < completeness.missingSections.length - 1 && (
                  <span aria-hidden="true" className="text-slate-400">
                    ,
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        ) : (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              All core sections are complete: Personal Details, Profile Summary, Work Experience, Education, Languages, and Skills.
            </span>
          </p>
        )}
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Form Editor */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-2">
            {cv.sectionOrder.map((secId) => {
              const isActive = activeSection === secId;
              const isHidden = cv.hiddenSections.includes(secId);
              return (
                <button
                  key={secId}
                  type="button"
                  onClick={() => setActiveSection(secId)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#0B2A4A] text-white'
                      : isHidden
                        ? 'text-slate-400 line-through hover:bg-slate-100'
                        : 'text-slate-600 hover:bg-[#F2F7FC] hover:text-[#0B2A4A]'
                  }`}
                >
                  {SECTION_LABELS[secId]}
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            {activeSection === 'personal' && (
              <div className="space-y-4">
                <h2 className="font-display text-base font-bold text-[#0B2A4A]">
                  Personal Details
                </h2>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    CV Title for Saving
                  </label>
                  <input
                    type="text"
                    value={documentTitle}
                    onChange={(e) => setDocumentTitle(e.target.value)}
                    placeholder="e.g. Project Engineer — Dubai & Europe"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0EA5E9] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                    <input
                      type="text"
                      value={cv.personal.fullName}
                      onChange={(e) => updatePersonal('fullName', e.target.value)}
                      placeholder="e.g. Tariq Al-Mansoor"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Target Job Title
                    </label>
                    <input
                      type="text"
                      value={cv.personal.jobTitle}
                      onChange={(e) => updatePersonal('jobTitle', e.target.value)}
                      placeholder="e.g. Civil Project Engineer"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Email</label>
                    <input
                      type="email"
                      value={cv.personal.email}
                      onChange={(e) => updatePersonal('email', e.target.value)}
                      placeholder="name@example.com"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Phone</label>
                    <input
                      type="tel"
                      value={cv.personal.phone}
                      onChange={(e) => updatePersonal('phone', e.target.value)}
                      placeholder="+971 50 000 0000"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Your City</label>
                    <input
                      type="text"
                      value={cv.personal.city}
                      onChange={(e) => updatePersonal('city', e.target.value)}
                      placeholder="e.g. Berlin or Dubai"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Your Country</label>
                    <input
                      type="text"
                      value={cv.personal.country}
                      onChange={(e) => updatePersonal('country', e.target.value)}
                      placeholder="e.g. Germany or United Arab Emirates"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Nationality (optional)</label>
                    <input
                      type="text"
                      value={cv.personal.nationality}
                      onChange={(e) => updatePersonal('nationality', e.target.value)}
                      placeholder="e.g. German"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">LinkedIn</label>
                    <input
                      type="text"
                      value={cv.personal.linkedin}
                      onChange={(e) => updatePersonal('linkedin', e.target.value)}
                      placeholder="linkedin.com/in/..."
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Website</label>
                    <input
                      type="text"
                      value={cv.personal.website}
                      onChange={(e) => updatePersonal('website', e.target.value)}
                      placeholder="portfolio.example"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0EA5E9] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="text-sm font-medium">Full Address (optional)<input className="mt-1 w-full rounded-lg border px-3 py-2" value={cv.personal.address||""} onChange={e=>updatePersonal("address",e.target.value)} placeholder="Test Street 1, Lahore" /></label><label className="text-sm font-medium">Date of Birth (optional)<input className="mt-1 w-full rounded-lg border px-3 py-2" value={cv.personal.dateOfBirth||""} onChange={e=>updatePersonal("dateOfBirth",e.target.value)} placeholder="01/01/1995" /></label><label className="text-sm font-medium">Marital Status (optional)<input className="mt-1 w-full rounded-lg border px-3 py-2" value={cv.personal.maritalStatus||""} onChange={e=>updatePersonal("maritalStatus",e.target.value)} /></label><label className="text-sm font-medium">Religion (optional)<input className="mt-1 w-full rounded-lg border px-3 py-2" value={cv.personal.religion||""} onChange={e=>updatePersonal("religion",e.target.value)} /></label></div><p className="text-xs text-slate-500">Photo, nationality, full address, date of birth, marital status, and religion are optional. You can complete and download your CV without them.</p><div className="border-t border-slate-100 pt-4">
                  <label className="block text-xs font-semibold text-slate-700">
                    Portrait Photo (optional)
                  </label>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    {cv.personal.photoDataUrl && (
                      <button
                        type="button"
                        onClick={() => updatePersonal('photoDataUrl', '')}
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                  {photoError && <p className="mt-1.5 text-xs text-red-600">{photoError}</p>}
                </div>
              </div>
            )}

            {activeSection === 'summary' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#0B2A4A]">
                    Profile Summary
                  </h2>
                  <ListToolbar
                    value={cv.summary}
                    onApply={(next) => onChange({ ...cv, summary: next })}
                  />
                </div>
                <p className="text-xs text-slate-600">
                  Summarize your core experience, domain strengths, and career focus in 2–4 concise sentences.
                </p>
                <textarea
                  rows={6}
                  value={cv.summary}
                  onChange={(e) => onChange({ ...cv, summary: e.target.value })}
                  placeholder="Write a clear overview of your professional background..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
            )}

            {activeSection === 'experience' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#0B2A4A]">
                    Work Experience
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...cv,
                        experience: [...cv.experience, createNewExperience()],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2A4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#184A76]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Experience</span>
                  </button>
                </div>

                {cv.experience.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
                    <p className="text-sm text-slate-600">No work experience entries yet.</p>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...cv,
                          experience: [createNewExperience()],
                        })
                      }
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B2A4A] hover:bg-slate-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add First Position</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {cv.experience.map((exp, index) => (
                      <div key={exp.id} className="space-y-3 border-t border-slate-200 pt-4 first:border-t-0 first:pt-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-500">
                            Position {index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...cv,
                                experience: cv.experience.filter((item) => item.id !== exp.id),
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Job Title
                            </label>
                            <input
                              type="text"
                              value={exp.role}
                              onChange={(e) =>
                                onChange({
                                  ...cv,
                                  experience: cv.experience.map((item) =>
                                    item.id === exp.id ? { ...item, role: e.target.value } : item
                                  ),
                                })
                              }
                              placeholder="e.g. Operations Coordinator"
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Employer
                            </label>
                            <input
                              type="text"
                              value={exp.company}
                              onChange={(e) =>
                                onChange({
                                  ...cv,
                                  experience: cv.experience.map((item) =>
                                    item.id === exp.id ? { ...item, company: e.target.value } : item
                                  ),
                                })
                              }
                              placeholder="e.g. Gulf Horizon Contracting"
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">City</label>
                            <input
                              type="text"
                              value={exp.city}
                              onChange={(e) =>
                                onChange({
                                  ...cv,
                                  experience: cv.experience.map((item) =>
                                    item.id === exp.id ? { ...item, city: e.target.value } : item
                                  ),
                                })
                              }
                              placeholder="City"
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Country
                            </label>
                            <input
                              type="text"
                              value={exp.country}
                              onChange={(e) =>
                                onChange({
                                  ...cv,
                                  experience: cv.experience.map((item) =>
                                    item.id === exp.id ? { ...item, country: e.target.value } : item
                                  ),
                                })
                              }
                              placeholder="Country"
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Start Date
                            </label>
                            <input
                              type="text"
                              value={exp.startDate}
                              onChange={(e) =>
                                onChange({
                                  ...cv,
                                  experience: cv.experience.map((item) =>
                                    item.id === exp.id
                                      ? { ...item, startDate: e.target.value }
                                      : item
                                  ),
                                })
                              }
                              placeholder="MM/YYYY"
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#0EA5E9] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              End Date
                            </label>
                            <input
                              type="text"
                              aria-label="End Date"
                              readOnly={exp.currentlyWorking}
                              value={exp.currentlyWorking ? 'Present' : exp.endDate}
                              onChange={(e) =>
                                onChange({
                                  ...cv,
                                  experience: cv.experience.map((item) =>
                                    item.id === exp.id ? { ...item, endDate: e.target.value } : item
                                  ),
                                })
                              }
                              placeholder="MM/YYYY"
                              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm tabular-nums focus:outline-none ${
                                exp.currentlyWorking
                                  ? 'border-slate-200 bg-slate-100 font-semibold text-[#0B2A4A]'
                                  : 'border-slate-300 bg-white text-slate-900 focus:border-[#0EA5E9]'
                              }`}
                            />
                          </div>
                        </div>

                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={exp.currentlyWorking}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              onChange({
                                ...cv,
                                experience: cv.experience.map((item) =>
                                  item.id === exp.id
                                    ? {
                                        ...item,
                                        currentlyWorking: checked,
                                        endDate: checked
                                          ? 'Present'
                                          : item.endDate === 'Present'
                                            ? ''
                                            : item.endDate,
                                      }
                                    : item
                                ),
                              });
                            }}
                            className="h-4 w-4 rounded border-slate-300 text-[#0B2A4A]"
                          />
                          <span>I currently work here</span>
                        </label>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <label className="block text-xs font-semibold text-slate-700">
                              Main Activities &amp; Responsibilities
                            </label>
                            <ListToolbar
                              value={exp.description}
                              onApply={(next) =>
                                onChange({
                                  ...cv,
                                  experience: cv.experience.map((item) =>
                                    item.id === exp.id ? { ...item, description: next } : item
                                  ),
                                })
                              }
                            />
                          </div>
                          <textarea
                            rows={3}
                            value={exp.description}
                            onChange={(e) =>
                              onChange({
                                ...cv,
                                experience: cv.experience.map((item) =>
                                  item.id === exp.id
                                    ? { ...item, description: e.target.value }
                                    : item
                                ),
                              })
                            }
                            placeholder="Describe your day-to-day responsibilities and deliverables..."
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeSection === 'education' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#0B2A4A]">
                    Education &amp; Training
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...cv,
                        education: [...cv.education, createNewEducation()],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2A4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#184A76]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Education</span>
                  </button>
                </div>

                {cv.education.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
                    <p className="text-sm text-slate-600">No education entries yet.</p>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...cv,
                          education: [createNewEducation()],
                        })
                      }
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B2A4A] hover:bg-slate-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Qualification</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {cv.education.map((edu, index) => (
                      <div key={edu.id} className="space-y-3 border-t border-slate-200 pt-4 first:border-t-0 first:pt-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-500">
                            Qualification {index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...cv,
                                education: cv.education.filter((item) => item.id !== edu.id),
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Degree or Qualification
                            </label>
                            <input
                              type="text"
                              value={edu.degree}
                              onChange={(e) =>
                                onChange({
                                  ...cv,
                                  education: cv.education.map((item) =>
                                    item.id === edu.id ? { ...item, degree: e.target.value } : item
                                  ),
                                })
                              }
                              placeholder="e.g. B.Sc. in Civil Engineering"
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Institution
                            </label>
                            <input
                              type="text"
                              value={edu.institution}
                              onChange={(e) =>
                                onChange({
                                  ...cv,
                                  education: cv.education.map((item) =>
                                    item.id === edu.id
                                      ? { ...item, institution: e.target.value }
                                      : item
                                  ),
                                })
                              }
                              placeholder="e.g. Technical University of Munich"
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">City</label>
                            <input
                              type="text"
                              value={edu.city}
                              onChange={(e) =>
                                onChange({
                                  ...cv,
                                  education: cv.education.map((item) =>
                                    item.id === edu.id ? { ...item, city: e.target.value } : item
                                  ),
                                })
                              }
                              placeholder="City"
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Country
                            </label>
                            <input
                              type="text"
                              value={edu.country}
                              onChange={(e) =>
                                onChange({
                                  ...cv,
                                  education: cv.education.map((item) =>
                                    item.id === edu.id ? { ...item, country: e.target.value } : item
                                  ),
                                })
                              }
                              placeholder="Country"
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Start Date
                            </label>
                            <input
                              type="text"
                              value={edu.startDate}
                              onChange={(e) =>
                                onChange({
                                  ...cv,
                                  education: cv.education.map((item) =>
                                    item.id === edu.id
                                      ? { ...item, startDate: e.target.value }
                                      : item
                                  ),
                                })
                              }
                              placeholder="MM/YYYY"
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#0EA5E9] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              End Date
                            </label>
                            <input
                              type="text"
                              readOnly={edu.currentlyStudying}
                              value={edu.currentlyStudying ? 'Present' : edu.endDate}
                              onChange={(e) =>
                                onChange({
                                  ...cv,
                                  education: cv.education.map((item) =>
                                    item.id === edu.id ? { ...item, endDate: e.target.value } : item
                                  ),
                                })
                              }
                              placeholder="MM/YYYY"
                              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm tabular-nums focus:outline-none ${
                                edu.currentlyStudying
                                  ? 'border-slate-200 bg-slate-100 font-semibold text-[#0B2A4A]'
                                  : 'border-slate-300 bg-white text-slate-900 focus:border-[#0EA5E9]'
                              }`}
                            />
                          </div>
                        </div>

                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={edu.currentlyStudying}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              onChange({
                                ...cv,
                                education: cv.education.map((item) =>
                                  item.id === edu.id
                                    ? {
                                        ...item,
                                        currentlyStudying: checked,
                                        endDate: checked
                                          ? 'Present'
                                          : item.endDate === 'Present'
                                            ? ''
                                            : item.endDate,
                                      }
                                    : item
                                ),
                              });
                            }}
                            className="h-4 w-4 rounded border-slate-300 text-[#0B2A4A]"
                          />
                          <span>I currently study here</span>
                        </label>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <label className="block text-xs font-semibold text-slate-700">
                              Relevant Coursework or Notes
                            </label>
                            <ListToolbar
                              value={edu.description}
                              onApply={(next) =>
                                onChange({
                                  ...cv,
                                  education: cv.education.map((item) =>
                                    item.id === edu.id ? { ...item, description: next } : item
                                  ),
                                })
                              }
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={edu.description}
                            onChange={(e) =>
                              onChange({
                                ...cv,
                                education: cv.education.map((item) =>
                                  item.id === edu.id
                                    ? { ...item, description: e.target.value }
                                    : item
                                ),
                              })
                            }
                            placeholder="Key subjects or thesis focus..."
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeSection === 'languages' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#0B2A4A]">
                      Language Skills (CEFR Levels)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Add languages using European CEFR proficiency levels.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...cv,
                        languages: [...cv.languages, createNewLanguage()],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2A4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#184A76]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Language</span>
                  </button>
                </div>

                {cv.languages.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
                    No languages added yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {cv.languages.map((lang) => (
                      <div key={lang.id} className="flex flex-wrap items-center gap-3">
                        <input
                          type="text"
                          value={lang.name}
                          onChange={(e) =>
                            onChange({
                              ...cv,
                              languages: cv.languages.map((item) =>
                                item.id === lang.id ? { ...item, name: e.target.value } : item
                              ),
                            })
                          }
                          placeholder="Language (e.g. English, Arabic, German)"
                          className="min-w-[180px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                        />
                        <select
                          value={lang.level}
                          onChange={(e) =>
                            onChange({
                              ...cv,
                              languages: cv.languages.map((item) =>
                                item.id === lang.id
                                  ? { ...item, level: e.target.value as LanguageLevel }
                                  : item
                              ),
                            })
                          }
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                        >
                          {LANGUAGE_LEVELS.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...cv,
                              languages: cv.languages.filter((item) => item.id !== lang.id),
                            })
                          }
                          aria-label="Remove language"
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {(activeSection === 'skills' || activeSection === 'softSkills') && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#0B2A4A]">
                      {SECTION_LABELS[activeSection]}
                    </h2>
                    <p className="text-xs text-slate-500">
                      New skills default to Intermediate so you can adjust accurately.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...cv,
                        [activeSection]: [...cv[activeSection], createNewSkill()],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2A4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#184A76]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Skill</span>
                  </button>
                </div>

                {cv[activeSection].length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
                    No skills added yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {cv[activeSection].map((skill) => (
                      <div key={skill.id} className="flex flex-wrap items-center gap-3">
                        <input
                          type="text"
                          value={skill.name}
                          onChange={(e) =>
                            onChange({
                              ...cv,
                              [activeSection]: cv[activeSection].map((item) =>
                                item.id === skill.id ? { ...item, name: e.target.value } : item
                              ),
                            })
                          }
                          placeholder={
                            activeSection === 'skills'
                              ? 'Skill name (e.g. AutoCAD, Excel, SAP)'
                              : 'e.g. Cross-functional Leadership, Client Negotiation'
                          }
                          className="min-w-[180px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                        />
                        <select
                          value={skill.level}
                          onChange={(e) =>
                            onChange({
                              ...cv,
                              [activeSection]: cv[activeSection].map((item) =>
                                item.id === skill.id
                                  ? { ...item, level: e.target.value as SkillLevel }
                                  : item
                              ),
                            })
                          }
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                        >
                          {SKILL_LEVELS.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...cv,
                              [activeSection]: cv[activeSection].filter(
                                (item) => item.id !== skill.id
                              ),
                            })
                          }
                          aria-label="Remove skill"
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeSection === 'certifications' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#0B2A4A]">
                    Certifications &amp; Licenses
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...cv,
                        certifications: [...cv.certifications, createNewCertification()],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2A4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#184A76]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Certification</span>
                  </button>
                </div>

                {cv.certifications.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
                    No certifications added yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {cv.certifications.map((cert) => (
                      <div key={cert.id} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                        <input
                          type="text"
                          value={cert.title}
                          onChange={(e) =>
                            onChange({
                              ...cv,
                              certifications: cv.certifications.map((item) =>
                                item.id === cert.id ? { ...item, title: e.target.value } : item
                              ),
                            })
                          }
                          placeholder="Certificate name"
                          className="sm:col-span-5 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={cert.issuer}
                          onChange={(e) =>
                            onChange({
                              ...cv,
                              certifications: cv.certifications.map((item) =>
                                item.id === cert.id ? { ...item, issuer: e.target.value } : item
                              ),
                            })
                          }
                          placeholder="Issuing body"
                          className="sm:col-span-4 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                        />
                        <div className="flex items-center gap-2 sm:col-span-3">
                          <input
                            type="text"
                            value={cert.date}
                            onChange={(e) =>
                              onChange({
                                ...cv,
                                certifications: cv.certifications.map((item) =>
                                  item.id === cert.id ? { ...item, date: e.target.value } : item
                                ),
                              })
                            }
                            placeholder="MM/YYYY"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#0EA5E9] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...cv,
                                certifications: cv.certifications.filter(
                                  (item) => item.id !== cert.id
                                ),
                              })
                            }
                            aria-label="Remove certification"
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeSection === 'projects' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#0B2A4A]">Key Projects</h2>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...cv,
                        projects: [...cv.projects, createNewProject()],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2A4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#184A76]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Project</span>
                  </button>
                </div>

                {cv.projects.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
                    No projects added yet.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {cv.projects.map((proj, idx) => (
                      <div key={proj.id} className="space-y-3 border-t border-slate-200 pt-4 first:border-t-0 first:pt-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-500">Project {idx + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...cv,
                                projects: cv.projects.filter((item) => item.id !== proj.id),
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <input
                            type="text"
                            value={proj.name}
                            onChange={(e) =>
                              onChange({
                                ...cv,
                                projects: cv.projects.map((item) =>
                                  item.id === proj.id ? { ...item, name: e.target.value } : item
                                ),
                              })
                            }
                            placeholder="Project Name"
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                          />
                          <input
                            type="text"
                            value={proj.role}
                            onChange={(e) =>
                              onChange({
                                ...cv,
                                projects: cv.projects.map((item) =>
                                  item.id === proj.id ? { ...item, role: e.target.value } : item
                                ),
                              })
                            }
                            placeholder="Your Role"
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                          />
                          <input
                            type="text"
                            value={proj.date}
                            onChange={(e) =>
                              onChange({
                                ...cv,
                                projects: cv.projects.map((item) =>
                                  item.id === proj.id ? { ...item, date: e.target.value } : item
                                ),
                              })
                            }
                            placeholder="Year or Period"
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#0EA5E9] focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-slate-700">
                              Project Summary
                            </label>
                            <ListToolbar
                              value={proj.description}
                              onApply={(next) =>
                                onChange({
                                  ...cv,
                                  projects: cv.projects.map((item) =>
                                    item.id === proj.id ? { ...item, description: next } : item
                                  ),
                                })
                              }
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={proj.description}
                            onChange={(e) =>
                              onChange({
                                ...cv,
                                projects: cv.projects.map((item) =>
                                  item.id === proj.id ? { ...item, description: e.target.value } : item
                                ),
                              })
                            }
                            placeholder="Key scope and outcomes..."
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeSection === 'publications' &&
              renderSimpleEntriesEditor('publications', 'Publication')}
            {activeSection === 'awards' && renderSimpleEntriesEditor('awards', 'Award')}
            {activeSection === 'volunteering' &&
              renderSimpleEntriesEditor('volunteering', 'Volunteering Role')}
            {activeSection === 'memberships' &&
              renderSimpleEntriesEditor('memberships', 'Membership')}
            {activeSection === 'conferences' &&
              renderSimpleEntriesEditor('conferences', 'Conference')}

            {activeSection === 'drivingLicense' && (
              <div className="space-y-3">
                <h2 className="font-display text-base font-bold text-[#0B2A4A]">Driving License</h2>
                <input
                  type="text"
                  value={cv.drivingLicense}
                  onChange={(e) => onChange({ ...cv, drivingLicense: e.target.value })}
                  placeholder="e.g. Category B (EU & UAE valid)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
            )}

            {activeSection === 'references' && (
              <div className="space-y-3">
                <h2 className="font-display text-base font-bold text-[#0B2A4A]">References</h2>
                <textarea
                  rows={4}
                  value={cv.references}
                  onChange={(e) => onChange({ ...cv, references: e.target.value })}
                  placeholder="e.g. Available upon request"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Live A4 Preview */}
        <div ref={previewRef} className="lg:col-span-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-display text-sm font-bold text-[#0B2A4A]">
              Live A4 Preview
            </span>
            <span className="text-xs text-slate-500">Europass-Style Format</span>
          </div>
          <CvPreview cv={cv} />
        </div>
      </div>

      {/* Sections Drawer (16 sections: toggle + reorder) */}
      {sectionsDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Manage CV Sections"
        >
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#0B2A4A]">
                  Manage CV Sections (16)
                </h2>
                <p className="text-xs text-slate-500">
                  Toggle visibility or reorder sections on your CV.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSectionsDrawerOpen(false)}
                aria-label="Close drawer"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 divide-y divide-slate-100 overflow-y-auto px-5 py-3">
              {cv.sectionOrder.map((secId, idx) => {
                const isHidden = cv.hiddenSections.includes(secId);
                return (
                  <div key={secId} className="flex items-center justify-between gap-2 py-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSection(secId);
                        setSectionsDrawerOpen(false);
                      }}
                      className={`text-left text-sm font-medium ${
                        isHidden
                          ? 'text-slate-400 line-through'
                          : 'text-[#0B2A4A] hover:text-[#0EA5E9]'
                      }`}
                    >
                      {SECTION_LABELS[secId]}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        aria-label={`Move ${SECTION_LABELS[secId]} up`}
                        className="rounded p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === cv.sectionOrder.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        aria-label={`Move ${SECTION_LABELS[secId]} down`}
                        className="rounded p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSectionVisibility(secId)}
                        aria-label={
                          isHidden
                            ? `Show ${SECTION_LABELS[secId]}`
                            : `Hide ${SECTION_LABELS[secId]}`
                        }
                        className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold ${
                          isHidden
                            ? 'bg-slate-100 text-slate-500'
                            : 'bg-[#F2F7FC] text-[#184A76]'
                        }`}
                      >
                        {isHidden ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            <span>Hidden</span>
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            <span>Shown</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-slate-200 px-5 py-4">
              <button
                type="button"
                onClick={() => setSectionsDrawerOpen(false)}
                className="w-full rounded-lg bg-[#0B2A4A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#184A76]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Preview Modal */}
      {mobilePreviewOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#F2F7FC] no-print lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="CV Preview"
        >
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
            <span className="font-display text-sm font-bold text-[#0B2A4A]">Live A4 Preview</span>
            <button
              type="button"
              onClick={() => setMobilePreviewOpen(false)}
              className="rounded-lg bg-[#0B2A4A] px-3 py-1.5 text-xs font-semibold text-white"
            >
              Close Preview
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <CvPreview cv={cv} />
          </div>
        </div>
      )}

      <FooterBannerAd />
    </div>
  );
}
