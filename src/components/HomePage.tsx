import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  FileText,
  Globe2,
  GraduationCap,
  Layers,
  Mail,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type { CVTemplateId } from '../types/resume';
import freshGradImg from '../assets/images/why_fresh_graduates_1797144170223.jpg';
import europeSeekersImg from '../assets/images/why_europe_seekers_1797144170280.jpg';
import gulfSeekersImg from '../assets/images/why_gulf_seekers_1797144171405.jpg';
import { FooterBannerAd } from './AdMobComponents';

interface HomePageProps {
  onNavigate: (page: 'home' | 'cv-builder' | 'cover-letter' | 'word-templates' | 'my-documents') => void;
  onSelectTemplate?: (templateId: CVTemplateId) => void;
  onLoadSampleAndOpenBuilder?: () => void;
}

interface WhyCardItem {
  id: 'graduates' | 'europe' | 'gulf';
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WHY_CARDS: WhyCardItem[] = [
  {
    id: 'graduates',
    title: 'Fresh Graduates',
    description:
      'Turn degrees, coursework, internships, and language levels into a credible Europass-style CV even before years of job history.',
    imageSrc: freshGradImg,
    imageAlt: 'University graduate reviewing a printed Europass-style CV at a sunlit desk',
    icon: GraduationCap,
  },
  {
    id: 'europe',
    title: 'Europe Job Seekers',
    description:
      'Present work history, CEFR A1–C2 language proficiency, and qualifications in the structured format expected by European employers.',
    imageSrc: europeSeekersImg,
    imageAlt: 'Professionals walking through a modern European business district',
    icon: Briefcase,
  },
  {
    id: 'gulf',
    title: 'Gulf Job Seekers',
    description:
      'Create crisp, ATS-ready A4 CVs with nationality, driving licence, and technical certifications tailored for UAE, Saudi, and GCC hiring teams.',
    imageSrc: gulfSeekersImg,
    imageAlt: 'Modern Gulf financial district skyline in clear morning light',
    icon: Globe2,
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="bg-[#F2F7FC]">
      {/* 1. Rich Deep Navy Hero */}
      <section className="bg-gradient-to-br from-[#0B2A4A] via-[#184A76] to-[#0B2A4A] text-white">
        <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-20">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#FFC94D] uppercase">
            <Star className="h-3.5 w-3.5 fill-[#FFC94D] text-[#FFC94D]" />
            <span>Europe &amp; Gulf Career Standard</span>
          </div>

          <h1 className="mx-auto mt-4 max-w-3xl font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-5xl">
            Your European CV, Ready in Minutes. Free.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-sky-100 sm:text-lg">
            Build a polished Europass-style CV and a cover letter tailored to the exact job you want — for Europe and the Gulf. Completely free. Sign in to save your CV and download it again anytime.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('cv-builder')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0EA5E9] px-7 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-sky-400 whitespace-nowrap shrink-0"
            >
              <FileText className="h-4 w-4" />
              <span>Build Your CV</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('cover-letter')}
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
            >
              <Mail className="h-4 w-4 text-[#FFC94D]" />
              <span>Write Cover Letter</span>
            </button>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-sky-200">
            <span>No sign-in needed to build or download</span>
            <span aria-hidden="true">·</span>
            <span>Clean A4 PDF export</span>
            <span aria-hidden="true">·</span>
            <span>Europass-style formatting</span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* 2. What is EuroResume */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold tracking-wider text-[#0EA5E9] uppercase">
                What is EuroResume
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#0B2A4A]">
                A Focused CV and Cover Letter Studio for International Careers
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                EuroResume helps candidates across Europe, the Middle East, and worldwide prepare clear, structured Europass-style CVs and matching job cover letters. Every layout is organized around how European and Gulf hiring managers review experience, CEFR language proficiency, qualifications, and technical skills.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:col-span-5">
              <div className="rounded-xl bg-[#F2F7FC] p-4">
                <p className="font-display text-2xl font-bold text-[#0B2A4A] tabular-nums">16</p>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  Toggleable &amp; reorderable CV sections
                </p>
              </div>
              <div className="rounded-xl bg-[#F2F7FC] p-4">
                <p className="font-display text-2xl font-bold text-[#0EA5E9] tabular-nums">A4</p>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  Print-ready PDF export with clean spacing
                </p>
              </div>
              <div className="rounded-xl bg-[#F2F7FC] p-4">
                <p className="font-display text-2xl font-bold text-[#184A76]">CEFR</p>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  Standard A1–C2 &amp; Native language levels
                </p>
              </div>
              <div className="rounded-xl bg-[#F2F7FC] p-4">
                <p className="font-display text-2xl font-bold text-[#0B2A4A]">100%</p>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  Free to build and download without sign-in
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 md:grid-cols-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0EA5E9]" />
              <div>
                <h3 className="font-display text-sm font-bold text-[#0B2A4A]">
                  Zero Empty Headings
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Blank sections stay hidden automatically in both live preview and downloaded PDF.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Layers className="mt-0.5 h-5 w-5 shrink-0 text-[#184A76]" />
              <div>
                <h3 className="font-display text-sm font-bold text-[#0B2A4A]">
                  16 Reorderable Sections
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Arrange Work Experience, Languages, Publications, Awards, and Licences in any order.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0EA5E9]" />
              <div>
                <h3 className="font-display text-sm font-bold text-[#0B2A4A]">
                  Honest Cover Letters
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Draft from your EuroResume CV or uploaded PDF/DOCX with zero bracket placeholders.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Rich Why EuroResume Visual Picture Cards (replaces home template cards) */}
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-wider text-[#0EA5E9] uppercase">
                Why EuroResume
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2A4A]">
                Built for Every Stage Across Europe and the Gulf
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('cv-builder')}
              className="text-sm font-semibold text-[#184A76] hover:text-[#0EA5E9] hover:underline"
            >
              Open CV Builder &rarr;
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WHY_CARDS.map((card) => {
              const Icon = card.icon;
              const imgFailed = Boolean(failedImages[card.id]);
              return (
                <article
                  key={card.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-[#0EA5E9]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    {!imgFailed ? (
                      <img
                        src={card.imageSrc}
                        alt={card.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [card.id]: true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B2A4A] to-[#184A76] p-6 text-center text-white">
                        <Icon className="h-9 w-9 text-[#FFC94D]" />
                        <p className="mt-2 font-display text-sm font-bold">{card.title}</p>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-lg font-bold text-[#0B2A4A]">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {card.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>


        {/* Free Word Templates */}
        <section className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
          <p className="text-xs font-bold tracking-wider text-[#0EA5E9] uppercase">Free CV Templates for MS Word</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2A4A]">
            50 Free Resume Templates You Can Edit in Word
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
            Browse professional, modern, creative, executive, Europass-style, Gulf jobs, healthcare
            and IT designs, then download a real editable Word file free of charge. It is the quickest
            way to create your resume if you prefer editing offline, and every Euro resume template
            pairs beautifully with a tailored cover letter from our resume maker.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {['Professional', 'Modern', 'Creative', 'Executive', 'Europass-Style', 'Gulf Jobs', 'Healthcare', 'IT / Tech'].map((c) => (
              <span key={c} className="rounded-full bg-[#F2F7FC] px-3 py-1 text-xs font-semibold text-[#184A76]">{c}</span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('word-templates')}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0EA5E9] px-6 py-3 text-sm font-bold text-white hover:bg-sky-400"
          >
            <FileText className="h-4 w-4" />
            <span>Browse Free Word Templates</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>

        {/* 4. How It Works */}
        <section className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
          <p className="text-xs font-bold tracking-wider text-[#0EA5E9] uppercase">How It Works</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2A4A]">
            Three Simple Steps to Your Next Application
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <span className="font-mono text-sm font-bold text-[#0EA5E9]">01</span>
              <h3 className="mt-1 font-display text-base font-bold text-[#0B2A4A]">
                Fill Your CV Sections
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Enter your details, work experience, education, languages, and skills while checking the completeness meter.
              </p>
            </div>
            <div>
              <span className="font-mono text-sm font-bold text-[#0EA5E9]">02</span>
              <h3 className="mt-1 font-display text-base font-bold text-[#0B2A4A]">
                Generate a Tailored Cover Letter
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Choose Professional, Warm, or Confident tone and Short, Standard, or Detailed length using your built CV or an uploaded PDF/DOCX.
              </p>
            </div>
            <div>
              <span className="font-mono text-sm font-bold text-[#0EA5E9]">03</span>
              <h3 className="mt-1 font-display text-base font-bold text-[#0B2A4A]">
                Download A4 PDF or Save to Account
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Export print-ready PDFs immediately with no sign-in required, or sign in to access saved documents on any phone.
              </p>
            </div>
          </div>
        </section>

        {/* 5. Who It Is For */}
        <section className="mt-14">
          <p className="text-xs font-bold tracking-wider text-[#0EA5E9] uppercase">Who It Is For</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2A4A]">
            Tailored for Applicants Across Europe and the Gulf
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <Briefcase className="h-5 w-5 text-[#184A76]" />
              <h3 className="mt-3 font-display text-sm font-bold text-[#0B2A4A]">
                EU &amp; EEA Professionals
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Structured experience, CEFR language levels, and clear qualifications expected by European recruiters.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <Globe2 className="h-5 w-5 text-[#0EA5E9]" />
              <h3 className="mt-3 font-display text-sm font-bold text-[#0B2A4A]">
                Gulf &amp; GCC Job Seekers
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Clean, concise profiles with nationality, driving licence, and certifications for UAE, Saudi, and Qatar roles.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <GraduationCap className="h-5 w-5 text-[#184A76]" />
              <h3 className="mt-3 font-display text-sm font-bold text-[#0B2A4A]">
                Graduates &amp; Researchers
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Dedicated sections for academic projects, publications, conferences, awards, and volunteering.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <Award className="h-5 w-5 text-[#0EA5E9]" />
              <h3 className="mt-3 font-display text-sm font-bold text-[#0B2A4A]">
                Skilled Specialists
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Highlight technical certifications, safety credentials, and practical project delivery clearly.
              </p>
            </div>
          </div>
        </section>

        {/* 6. Final Call to Action */}
        <section className="mt-14 rounded-2xl bg-[#0B2A4A] p-8 text-white sm:p-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Start Building Your Europass-Style CV Today
              </h2>
              <p className="mt-2 max-w-xl text-sm text-sky-100">
                Free to build, preview, and download in minutes — no account required to get started.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('cv-builder')}
                className="rounded-lg bg-[#0EA5E9] px-6 py-3 text-sm font-bold text-white hover:bg-sky-400 whitespace-nowrap"
              >
                Open CV Builder
              </button>
              <button
                type="button"
                onClick={() => onNavigate('cover-letter')}
                className="rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 whitespace-nowrap"
              >
                Create Cover Letter
              </button>
            </div>
          </div>
        </section>

        <FooterBannerAd />
      </div>
    </div>
  );
}
