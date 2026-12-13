import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, FileText, Search } from 'lucide-react';
import { WORD_TEMPLATES, WORD_TEMPLATE_CATEGORIES, type WordTemplate } from '../data/wordTemplates';
import { FooterBannerAd } from './AdMobComponents';

function MiniPreview({ t }: { t: WordTemplate }) {
  const primary = `#${t.primary}`;
  const accent = `#${t.accent}`;
  const lines = (widths: string[], color = '#CBD5E1') =>
    widths.map((w, i) => (
      <div key={i} className="h-1 rounded-full" style={{ width: w, backgroundColor: color }} />
    ));
  const body = (
    <div className="flex-1 space-y-1.5 p-2.5">
      <div className="h-1.5 w-2/5 rounded-full" style={{ backgroundColor: primary }} />
      {lines(['92%', '84%', '88%'])}
      <div className="h-1.5 w-1/3 rounded-full pt-1" style={{ backgroundColor: accent }} />
      {lines(['90%', '76%', '82%', '64%'])}
      <div className="h-1.5 w-2/5 rounded-full" style={{ backgroundColor: primary }} />
      {lines(['86%', '70%'])}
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
          <div className="flex w-1/3 flex-col gap-1.5 p-2.5" style={{ backgroundColor: primary }}>
            <div className="h-2 w-4/5 rounded-full bg-white" />
            <div className="h-1.5 w-3/5 rounded-full" style={{ backgroundColor: accent }} />
            <div className="mt-2 space-y-1">{lines(['85%', '70%', '78%'], 'rgba(255,255,255,0.65)')}</div>
            <div className="mt-2 space-y-1">{lines(['80%', '66%'], 'rgba(255,255,255,0.65)')}</div>
          </div>
          {body}
        </>
      )}
      {(t.layout === 'topbar' || t.layout === 'bold') && (
        <div className="flex w-full flex-col">
          <div className="space-y-1.5 p-2.5" style={{ backgroundColor: primary }}>
            <div className={`rounded-full bg-white ${t.layout === 'bold' ? 'h-2.5 w-3/5' : 'h-2 w-1/2'}`} />
            <div className="h-1.5 w-2/5 rounded-full" style={{ backgroundColor: accent }} />
          </div>
          {body}
        </div>
      )}
      {t.layout === 'centered' && (
        <div className="flex w-full flex-col">
          <div className="flex flex-col items-center gap-1.5 p-2.5">
            <div className="h-2 w-1/2 rounded-full" style={{ backgroundColor: primary }} />
            <div className="h-1.5 w-1/3 rounded-full" style={{ backgroundColor: accent }} />
            <div className="h-1 w-3/5 rounded-full bg-slate-300" />
          </div>
          {body}
        </div>
      )}
      {t.layout === 'minimal' && (
        <div className="flex w-full flex-col">
          <div className="space-y-1.5 p-2.5">
            <div className="h-2 w-1/2 rounded-full" style={{ backgroundColor: primary }} />
            <div className="h-1 w-full rounded-full" style={{ backgroundColor: accent }} />
          </div>
          {body}
        </div>
      )}
    </div>
  );
}

export function WordTemplatesPage() {
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  const handleDownload = async (t: WordTemplate) => {
    setError(null);
    setDownloadingId(t.id);
    try {
      const { downloadWordTemplate } = await import('../utils/wordTemplateDocx');
      await downloadWordTemplate(t);
      setDownloadedId(t.id);
    } catch {
      setError('Sorry, that template could not be prepared. Please try again.');
    } finally {
      setDownloadingId(null);
    }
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
                onClick={() => void handleDownload(t)}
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
