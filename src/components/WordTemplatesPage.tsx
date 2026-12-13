import React, { useMemo, useRef, useState } from 'react';
import { CheckCircle2, Download, FileText, Search } from 'lucide-react';
import {
  WORD_TEMPLATES,
  WORD_TEMPLATE_CATEGORIES,
  wordTemplateFileName,
  wordTemplateFileUrl,
  type WordTemplate,
} from '../data/wordTemplates';
import { FooterBannerAd } from './AdMobComponents';

function MiniPreview({ t }: { t: WordTemplate }) {
  const primary = `#${t.primary}`;
  const accent = `#${t.accent}`;
  const heading = (text: string) => (
    <p className="text-[6.5px] leading-tight font-bold tracking-wide uppercase" style={{ color: primary }}>
      {text}
    </p>
  );
  const text = (value: string) => <p className="text-[6px] leading-[1.35] text-slate-600">{value}</p>;
  const body = (
    <div className="min-w-0 flex-1 space-y-1 p-2">
      <div>
        {heading('Summary')}
        {text('Caring teacher with 5 years of classroom experience and strong parent communication.')}
      </div>
      <div>
        {heading('Experience')}
        {text('Primary Teacher, Sunrise School (2021–Present) — planned lessons for 28 pupils.')}
      </div>
      <div>
        {heading('Education')}
        {text('B.Ed, University of Education (2016–2020)')}
      </div>
      <div>
        {heading('Skills')}
        {text('Lesson planning · Phonics · Classroom management')}
      </div>
    </div>
  );
  const nameBlock = (dark: boolean, centered = false) => (
    <div className={centered ? 'text-center' : ''}>
      <p className={`text-[10px] leading-tight font-bold ${dark ? 'text-white' : ''}`} style={dark ? undefined : { color: primary }}>
        Ayesha Khan
      </p>
      <p className="text-[6.5px] leading-tight font-semibold" style={{ color: accent }}>
        Primary School Teacher
      </p>
      <p className={`mt-0.5 text-[5.5px] leading-tight ${dark ? 'text-white/80' : 'text-slate-500'}`}>
        ayesha.khan@email.com · +92 300 1234567 · Lahore
      </p>
    </div>
  );
  return (
    <div
      aria-hidden="true"
      className="flex aspect-[4/3] w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
      style={{ fontFamily: t.font }}
    >
      {t.layout === 'sidebar' && (
        <>
          <div className="flex w-[38%] shrink-0 flex-col gap-1.5 p-2" style={{ backgroundColor: primary }}>
            {nameBlock(true)}
            <div>
              <p className="text-[6.5px] font-bold tracking-wide text-white uppercase">Skills</p>
              <p className="text-[6px] leading-[1.35] text-white/85">Phonics, planning, assessment</p>
            </div>
            <div>
              <p className="text-[6.5px] font-bold tracking-wide text-white uppercase">Languages</p>
              <p className="text-[6px] leading-[1.35] text-white/85">English, Urdu</p>
            </div>
          </div>
          {body}
        </>
      )}
      {(t.layout === 'topbar' || t.layout === 'bold') && (
        <div className="flex w-full flex-col">
          <div className="p-2" style={{ backgroundColor: primary }}>
            {nameBlock(true)}
          </div>
          {body}
        </div>
      )}
      {t.layout === 'centered' && (
        <div className="flex w-full flex-col">
          <div className="p-2 pb-0">{nameBlock(false, true)}</div>
          {body}
        </div>
      )}
      {t.layout === 'minimal' && (
        <div className="flex w-full flex-col">
          <div className="p-2 pb-1" style={{ borderBottom: `2px solid ${accent}` }}>
            {nameBlock(false)}
          </div>
          {body}
        </div>
      )}
    </div>
  );
}

interface WordTemplatesPageProps {
  /** Opens the rewarded-ad gate; startDownload runs after the ad (or its
   * fallback timer), onCancel runs if the user closes the gate. */
  onRequestDownload: (startDownload: () => void, onCancel: () => void) => void;
}

export function WordTemplatesPage({ onRequestDownload }: WordTemplatesPageProps) {
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [readyTemplate, setReadyTemplate] = useState<WordTemplate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const readyRef = useRef<HTMLDivElement | null>(null);

  const visible = useMemo(
    () =>
      WORD_TEMPLATES.filter(
        (t) =>
          (category === 'All' || t.category === category) &&
          (query.trim() === '' ||
            `${t.name} ${t.category} ${t.description}`.toLowerCase().includes(query.trim().toLowerCase())),
      ),
    [category, query],
  );

  const startFileDownload = (t: WordTemplate) => {
    // Real same-origin .docx file (generated at build time), not an
    // in-browser blob: blob downloads are silently dropped inside some
    // installed-app shells, so the file never reached the phone.
    const a = document.createElement('a');
    a.href = wordTemplateFileUrl(t);
    a.download = wordTemplateFileName(t);
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleDownload = (t: WordTemplate) => {
    setError(null);
    setDownloadingId(t.id);
    onRequestDownload(
      () => {
        // Rewarded ad finished (or fallback timer fired): start the
        // download automatically and keep a visible tap-to-download link,
        // because a phone may block an automatic download that was not
        // started by a direct tap.
        setReadyTemplate(t);
        startFileDownload(t);
        setDownloadedId(t.id);
        setDownloadingId(null);
        requestAnimationFrame(() => {
          readyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      },
      () => setDownloadingId(null),
    );
  };

  return (
    <div className="bg-[#F2F7FC]">
      <section className="bg-gradient-to-br from-[#0B2A4A] via-[#184A76] to-[#0B2A4A] text-white">
        <div className="mx-auto max-w-5xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-wider text-[#FFC94D] uppercase">50 Free Word Templates</p>
          <h1 className="mx-auto mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Free CV Templates for MS Word
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-sky-100">
            Choose from 50 free resume templates and download an editable Word file in one tap — no
            sign-in needed. If you prefer to build online instead, our resume builder free of charge
            and matching cover letter tools are ready whenever you are.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4">
          <label className="relative block max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search templates, e.g. nurse, executive, Europass"
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm text-[#0B2A4A] outline-none focus:border-[#0EA5E9]"
            />
          </label>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Template categories">
            {['All', ...WORD_TEMPLATE_CATEGORIES].map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={category === c}
                onClick={() => setCategory(c)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  category === c
                    ? 'bg-[#0B2A4A] text-white'
                    : 'border border-slate-300 bg-white text-slate-600 hover:border-[#0EA5E9] hover:text-[#0B2A4A]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="text-sm text-slate-600" aria-live="polite">
            Showing {visible.length} of {WORD_TEMPLATES.length} templates
            {category !== 'All' ? ` in ${category}` : ''}. Every download is a real editable .docx
            file you can open in Microsoft Word and make your own.
          </p>
          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
          )}
        </div>

        {readyTemplate && (
          <div
            ref={readyRef}
            className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center"
            aria-live="polite"
          >
            <p className="flex items-center justify-center gap-2 font-display text-base font-bold text-emerald-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Your template is ready: {readyTemplate.name}
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-emerald-800">
              The download should start automatically and save in your Downloads folder. If it did
              not start, tap the button below.
            </p>
            <a
              href={wordTemplateFileUrl(readyTemplate)}
              download={wordTemplateFileName(readyTemplate)}
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-500"
            >
              <Download className="h-4 w-4" />
              <span>Tap to download {wordTemplateFileName(readyTemplate)}</span>
            </a>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((t) => (
            <article
              key={t.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-[#0EA5E9]"
            >
              <MiniPreview t={t} />
              <p className="mt-3 text-[11px] font-bold tracking-wider uppercase" style={{ color: `#${t.primary}` }}>
                {t.category}
              </p>
              <h2 className="mt-1 font-display text-base font-bold text-[#0B2A4A]">{t.name}</h2>
              <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-600">{t.description}</p>
              <button
                type="button"
                onClick={() => handleDownload(t)}
                disabled={downloadingId === t.id}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0EA5E9] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-sky-400 disabled:opacity-60"
              >
                {downloadedId === t.id ? <CheckCircle2 className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                <span>{downloadingId === t.id ? 'Preparing…' : 'Download Word Template'}</span>
              </button>
            </article>
          ))}
        </div>

        {visible.length === 0 && (
          <p className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            No templates match that search yet. Try a category above, such as Professional or Healthcare.
          </p>
        )}

        <section className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
          <div className="flex items-start gap-3">
            <FileText className="mt-1 h-6 w-6 shrink-0 text-[#0EA5E9]" />
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0B2A4A]">
                A CV Template Free to Edit, for Every Kind of Application
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
                <p>
                  Whether you searched for a cv builder free of charge or simply a clean cv template
                  free to download, this library gives you a strong starting point. Each Euro resume
                  template includes a summary, work experience, education, skills, languages and
                  certifications, ready to replace with your own details.
                </p>
                <p>
                  Applying in the United Kingdom? A curriculum vitae template with clear headings and
                  honest achievements helps recruiters scan your application quickly. Students and
                  fresh graduates can choose education-first designs, while executive and Gulf job
                  templates put leadership, licences and certifications up front.
                </p>
                <p>
                  Prefer to create your resume online? Use EuroResume as your resume maker and resume
                  generator free of charge, then pair your CV with a tailored cover letter for the
                  exact job you want — for Europe and the Gulf.
                </p>
              </div>
            </div>
          </div>
        </section>

        <FooterBannerAd />
      </div>
    </div>
  );
}
