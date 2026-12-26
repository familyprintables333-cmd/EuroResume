import React, { useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import {
  WORD_TEMPLATES,
  WORD_TEMPLATE_CATEGORIES,
  wordTemplateFileName,
  wordTemplateFileUrl,
  wordTemplatePdfFileName,
  wordTemplatePdfFileUrl,
  type WordTemplate,
} from '../data/wordTemplates';
import {
  contactFor,
  SAMPLE_LANGUAGES,
  SAMPLE_NAME,
  designFor,
  rgbCss,
  sampleFor,
  shade,
  tint,
  type PatternStyle,
  type PhotoShape,
  type SkillStyle,
} from '../utils/templateDesign';
import { FooterBannerAd } from './AdMobComponents';

function patternCss(pattern: PatternStyle, color: string): React.CSSProperties {
  if (pattern === 'dots')
    return { backgroundImage: `radial-gradient(${color} 1.1px, transparent 1.2px)`, backgroundSize: '9px 9px' };
  if (pattern === 'rings')
    return {
      backgroundImage: `repeating-radial-gradient(circle at 92% 8%, transparent 0 7px, ${color} 7px 8px, transparent 8px 15px)`,
    };
  if (pattern === 'stripes')
    return { backgroundImage: `repeating-linear-gradient(135deg, transparent 0 8px, ${color} 8px 9.5px)` };
  return {
    backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
    backgroundSize: '11px 11px',
  };
}

function Photo({ t, shape, size, onDark }: { t: WordTemplate; shape: PhotoShape; size: number; onDark: boolean }) {
  const primary = `#${t.primary}`;
  const accent = `#${t.accent}`;
  const radius = shape === 'circle' ? '9999px' : shape === 'arch' ? '9999px 9999px 10px 10px' : '14px';
  return (
    <div
      aria-label="Photo area"
      className="relative shrink-0 overflow-hidden"
      style={{
        width: size,
        height: size * 1.08,
        borderRadius: radius,
        border: `2px solid ${accent}`,
        background: onDark
          ? `linear-gradient(150deg, ${rgbCss(tint(t.primary, 0.55))}, ${rgbCss(tint(t.primary, 0.2))})`
          : `linear-gradient(150deg, ${rgbCss(tint(t.primary, 0.88))}, ${rgbCss(tint(t.primary, 0.68))})`,
      }}
    >
      <svg viewBox="0 0 100 108" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <circle cx="50" cy="38" r="17" fill={onDark ? accent : primary} />
        <ellipse cx="50" cy="94" rx="30" ry="24" fill={onDark ? accent : primary} />
        <circle cx="50" cy="38" r="17" fill="white" opacity="0.14" />
      </svg>
    </div>
  );
}

function SkillList({
  t,
  items,
  style,
  onDark,
}: {
  t: WordTemplate;
  items: Array<[string, number]>;
  style: SkillStyle;
  onDark: boolean;
}) {
  const primary = `#${t.primary}`;
  const accent = `#${t.accent}`;
  if (style === 'chips')
    return (
      <div className="flex flex-wrap gap-1">
        {items.map(([name]) => (
          <span
            key={name}
            className="rounded-full px-1.5 py-0.5 text-[6.5px] font-bold leading-none"
            style={{
              background: onDark ? accent : rgbCss(tint(t.primary, 0.9)),
              color: onDark ? rgbCss(shade(t.primary, 0.45)) : primary,
            }}
          >
            {name}
          </span>
        ))}
      </div>
    );
  return (
    <div className="space-y-1.5">
      {items.map(([name, level]) => (
        <div key={name}>
          <div className="flex items-center justify-between gap-1">
            <span className={`text-[7px] font-bold leading-tight ${onDark ? 'text-white' : 'text-slate-700'}`}>{name}</span>
            {style === 'dots' && (
              <span className="flex gap-0.5">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: i < Math.round(level / 20) ? accent : onDark ? 'rgba(255,255,255,.35)' : '#e2e8f0' }}
                  />
                ))}
              </span>
            )}
          </div>
          {style === 'bars' && (
            <div className={`mt-0.5 h-1 overflow-hidden rounded-full ${onDark ? 'bg-white/30' : 'bg-slate-200'}`}>
              <div className="h-full rounded-full" style={{ width: `${level}%`, background: accent }} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function MiniPreview({ t, index }: { t: WordTemplate; index: number }) {
  const primary = `#${t.primary}`;
  const accent = `#${t.accent}`;
  const design = designFor(index, t.layout);
  const s = sampleFor(t.category,t.name);
  const pattern = patternCss(design.pattern, 'rgba(255,255,255,0.16)');
  const heading = (label: string, Icon: typeof User, center = false) => (
    <div className={`flex items-center gap-1 ${center ? 'justify-center' : ''}`}>
      <span className="flex h-3.5 w-3.5 items-center justify-center rounded" style={{ background: accent }}>
        <Icon className="h-2.5 w-2.5" style={{ color: rgbCss(shade(t.primary, 0.4)) }} />
      </span>
      <span className="text-[7.5px] font-extrabold uppercase tracking-wider" style={{ color: primary }}>
        {label}
      </span>
      {!center && <span className="h-px flex-1 bg-slate-200" />}
    </div>
  );
  const bodyText = 'text-[7px] leading-[1.45] text-slate-600';
  const mainSections = (withSkills: boolean) => (
    <div className="min-w-0 flex-1 space-y-2.5 p-2.5">
      <div className="space-y-1">
        {heading('Profile', User)}
        <p className={bodyText}>{s.summary}</p>
      </div>
      <div className="space-y-1.5">
        {heading('Experience', Briefcase)}
        <div className="relative space-y-1.5 border-l border-slate-200 pl-2">
          <div>
            <span className="absolute -left-[3px] top-1 h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
            <p className="text-[7.5px] font-bold leading-tight text-slate-800">{s.jobA}</p>
            <p className="text-[6.5px] font-bold" style={{ color: primary }}>2021 - Present</p>
            <p className={bodyText}>Led day-to-day work with clear priorities and improved results.</p>
          </div>
          <div>
            <p className="text-[7.5px] font-bold leading-tight text-slate-800">{s.jobB}</p>
            <p className="text-[6.5px] font-bold" style={{ color: primary }}>2018 - 2021</p>
            <p className={bodyText}>Praised for reliability, accuracy and a positive approach.</p>
          </div>
        </div>
      </div>
      <div className="space-y-1">
        {heading('Education', GraduationCap)}
        <p className="text-[7.5px] font-bold leading-tight text-slate-800">{s.education}</p>
        <p className="text-[6.5px] font-bold" style={{ color: primary }}>2014 - 2018</p>
      </div>
      {withSkills && (
        <div className="space-y-1.5">
          {heading('Key Skills', Sparkles)}
          <SkillList t={t} items={s.skills} style={design.skillStyle} onDark={false} />
        </div>
      )}
      <div className="space-y-1">
        {heading('Certificates', Award)}
        <p className={bodyText}>Professional Certificate - 2023</p>
        <p className={bodyText}>Customer Care Excellence - 2021</p>
      </div>
    </div>
  );
  const sidePanel = (
    <div className="w-[38%] shrink-0 space-y-2.5 p-2.5" style={{ background: rgbCss(tint(t.primary, 0.93)) }}>
      <div className="space-y-1.5">
        {heading('Skills', Sparkles)}
        <SkillList t={t} items={s.skills} style={design.skillStyle} onDark={false} />
      </div>
      <div className="space-y-1.5">
        {heading('Languages', User)}
        <SkillList t={t} items={SAMPLE_LANGUAGES} style={design.skillStyle === 'chips' ? 'bars' : design.skillStyle} onDark={false} />
      </div>
      <div className="space-y-1">
        {heading('Interests', Award)}
        <p className={bodyText}>Reading, travel, volunteering and team sport.</p>
      </div>
    </div>
  );
  const contactRow = (onDark: boolean, center = false) => (
    <div className={`flex flex-wrap gap-x-2 gap-y-0.5 text-[6.5px] ${center ? 'justify-center' : ''} ${onDark ? 'text-white/90' : 'text-slate-500'}`}>
      <span className="flex items-center gap-0.5"><Mail className="h-2.5 w-2.5" />{contactFor(t.category)[0]}</span>
      <span className="flex items-center gap-0.5"><Phone className="h-2.5 w-2.5" />{contactFor(t.category)[1]}</span>
      <span className="flex items-center gap-0.5"><MapPin className="h-2.5 w-2.5" />{contactFor(t.category)[2]}</span>
    </div>
  );

  let content: React.ReactNode;
  if (t.layout === 'sidebar') {
    content = (
      <div className="flex h-full">
        <div className="relative w-[36%] shrink-0 overflow-hidden p-2.5 text-white" style={{ background: primary }}>
          <div className="absolute inset-0" style={pattern} />
          <div className="relative flex flex-col items-center text-center">
            <Photo t={t} shape={design.photoShape} size={52} onDark />
            <p className="mt-2 text-[12px] font-extrabold leading-tight">{SAMPLE_NAME}</p>
            <p className="text-[7.5px] font-bold" style={{ color: accent }}>{s.role}</p>
          </div>
          <div className="relative mt-3 space-y-2.5">
            <div className="space-y-1">
              <p className="text-[7.5px] font-extrabold uppercase tracking-wider" style={{ color: accent }}>Contact</p>
              {contactRow(true)}
            </div>
            <div className="space-y-1.5">
              <p className="text-[7.5px] font-extrabold uppercase tracking-wider" style={{ color: accent }}>Skills</p>
              <SkillList t={t} items={s.skills} style={design.skillStyle} onDark />
            </div>
            <div className="space-y-1.5">
              <p className="text-[7.5px] font-extrabold uppercase tracking-wider" style={{ color: accent }}>Languages</p>
              <SkillList t={t} items={SAMPLE_LANGUAGES} style={design.skillStyle === 'chips' ? 'bars' : design.skillStyle} onDark />
            </div>
          </div>
        </div>
        <div className="w-1 shrink-0" style={{ background: accent }} />
        {mainSections(false)}
      </div>
    );
  } else if (t.layout === 'topbar' || t.layout === 'bold') {
    const bold = t.layout === 'bold';
    content = (
      <div className="flex h-full flex-col">
        <div
          className="relative shrink-0 overflow-hidden px-3 py-3 text-white"
          style={{ background: bold ? rgbCss(shade(t.primary, 0.38)) : primary, borderBottom: `4px solid ${accent}` }}
        >
          <div className="absolute inset-0" style={pattern} />
          <div className="relative flex items-center gap-3">
            <Photo t={t} shape={design.photoShape} size={bold ? 56 : 50} onDark />
            <div className="min-w-0">
              <p className={`${bold ? 'text-[17px]' : 'text-[15px]'} font-extrabold uppercase leading-tight tracking-wide`}>{SAMPLE_NAME}</p>
              <p className="text-[8.5px] font-bold" style={{ color: accent }}>{s.role}</p>
              <div className="mt-1">{contactRow(true)}</div>
            </div>
          </div>
        </div>
        <div className="flex min-h-0 flex-1">
          {mainSections(false)}
          {sidePanel}
        </div>
      </div>
    );
  } else if (t.layout === 'centered') {
    content = (
      <div className="flex h-full flex-col">
        <div className="h-2 shrink-0" style={{ background: `linear-gradient(90deg, ${primary}, ${accent})` }} />
        <div className="flex flex-col items-center px-3 pt-3 text-center">
          <Photo t={t} shape={design.photoShape} size={52} onDark={false} />
          <p className="mt-2 text-[16px] font-extrabold leading-tight" style={{ color: primary }}>{SAMPLE_NAME}</p>
          <p className="text-[8px] font-bold uppercase tracking-widest text-slate-500">{s.role}</p>
          <div className="mt-1">{contactRow(false, true)}</div>
        </div>
        <div className="space-y-2.5 p-3">
          <div className="space-y-1 text-center">
            {heading('Profile', User, true)}
            <p className={bodyText}>{s.summary}</p>
          </div>
          <div className="space-y-1.5">
            {heading('Experience', Briefcase, true)}
            <p className="text-center text-[7.5px] font-bold leading-tight text-slate-800">{s.jobA}</p>
            <p className={`text-center ${bodyText}`}>2021 - Present - Led day-to-day work and improved results.</p>
            <p className="text-center text-[7.5px] font-bold leading-tight text-slate-800">{s.jobB}</p>
            <p className={`text-center ${bodyText}`}>2018 - 2021 - Praised for reliability and accuracy.</p>
          </div>
          <div className="space-y-1 text-center">
            {heading('Education', GraduationCap, true)}
            <p className="text-[7.5px] font-bold leading-tight text-slate-800">{s.education}</p>
          </div>
          <div className="space-y-1.5">
            {heading('Key Skills', Sparkles, true)}
            <div className="mx-auto max-w-[85%]">
              <SkillList t={t} items={s.skills} style={design.skillStyle} onDark={false} />
            </div>
          </div>
        </div>
      </div>
    );
  } else {
    content = (
      <div className="flex h-full">
        <div className="w-1.5 shrink-0" style={{ background: `linear-gradient(${accent}, ${primary})` }} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5 px-3 pt-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[13px] font-extrabold"
              style={{ background: rgbCss(tint(t.primary, 0.9)), color: primary, border: `1.5px solid ${accent}` }}
            >
              AM
            </div>
            <div className="min-w-0">
              <p className="text-[16px] font-extrabold leading-tight text-slate-900">{SAMPLE_NAME}</p>
              <p className="text-[8.5px] font-bold" style={{ color: primary }}>{s.role}</p>
            </div>
          </div>
          <div className="px-3 pt-1.5">{contactRow(false)}</div>
          <div className="mx-3 mt-2 h-px bg-slate-200" />
          {mainSections(true)}
        </div>
      </div>
    );
  }

  return (
    <div
      className="aspect-[210/297] w-full overflow-hidden bg-white text-left shadow-inner"
      style={{ fontFamily: t.font }}
      aria-label={`${t.name} template preview`}
    >
      {content}
    </div>
  );
}

interface Props {
  onRequestDownload?: (opts: { href: string; fileName: string; title: string }) => void;
}

export function WordTemplatesPage(props: Props) {
  void props;
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const categories = ['All', ...WORD_TEMPLATE_CATEGORIES];
  const visible = useMemo(
    () =>
      WORD_TEMPLATES.filter(
        (t) =>
          (category === 'All' || t.category === category) &&
          (t.name + ' ' + t.category).toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [category, query],
  );
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="rounded-3xl bg-gradient-to-br from-teal-700 via-teal-600 to-emerald-500 px-5 py-8 text-center text-white shadow-lg sm:px-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-100">50 Free CV Templates</p>
        <h1 className="mt-2 text-2xl font-extrabold leading-tight sm:text-3xl">
          50 Free Resume Templates for Jobs in Europe and Beyond
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-teal-50">
          Choose from 50 beautiful, modern CV templates across 10 categories, each with its own colours, layout and
          style. Tap Download PDF and the designed template file downloads straight away, ready to use. No sign-up,
          no payment, and a Word version is included too.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-white/20 px-3 py-1">10 categories</span>
          <span className="rounded-full bg-white/20 px-3 py-1">5 designs each</span>
          <span className="rounded-full bg-white/20 px-3 py-1">Instant download</span>
          <span className="rounded-full bg-white/20 px-3 py-1">No sign-up</span>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          />
        </div>
        <p className="text-sm font-semibold text-slate-600">Showing {visible.length} of {WORD_TEMPLATES.length} templates</p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              category === c ? 'bg-teal-700 text-white shadow' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-teal-50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="mt-10 text-center text-sm text-slate-500">No templates match your search. Try a different word or category.</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((t) => {
            const index = WORD_TEMPLATES.indexOf(t);
            const design = designFor(index, t.layout);
            return (
              <article key={t.id} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow ring-1 ring-slate-200">
                <MiniPreview t={t} index={index} />
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">{t.category}</p>
                  <h2 className="mt-1 text-base font-bold leading-snug text-slate-900">{t.name}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{t.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {design.tags.map((tag) => (
                      <span key={tag} className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800 ring-1 ring-teal-100">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-auto pt-4">
                    <a
                      href={wordTemplatePdfFileUrl(t)}
                      download={wordTemplatePdfFileName(t)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white shadow transition hover:bg-teal-800 active:scale-[0.99]"
                    >
                      <Download className="h-4 w-4" /> Download PDF
                    </a>
                    <a
                      href={wordTemplateFileUrl(t)}
                      download={wordTemplateFileName(t)}
                      className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-teal-800 ring-1 ring-teal-200 transition hover:bg-teal-50"
                    >
                      <FileText className="h-4 w-4" /> Word version
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-10 rounded-3xl bg-teal-50 p-6 text-center ring-1 ring-teal-100">
        <h2 className="text-lg font-extrabold text-slate-900">Download a template, then make it yours</h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Every template downloads in a single click as a designed PDF, with a Word version included for easy editing.
          Replace the sample name, experience and skills with your own, keep the layout you love, and send your CV
          with confidence. Prefer to build online? Use the free CV Builder and download your finished CV as a PDF.
        </p>
        <ul className="mx-auto mt-4 grid max-w-2xl gap-2 text-left text-sm font-medium text-slate-700 sm:grid-cols-2">
          {['Modern colours and layouts', 'Photo areas on most designs', 'Skill bars, dots and chips', 'Clean, readable typography'].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-700" /> {item}
            </li>
          ))}
        </ul>
      </div>
      <FooterBannerAd />
    </div>
  );
}
