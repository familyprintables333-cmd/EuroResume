import React from 'react';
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
import { CV_TEMPLATES } from '../utils/cvHelpers';
import { FooterBannerAd } from './AdMobComponents';

interface HomePageProps {
  onNavigate: (page: 'home' | 'cv-builder' | 'cover-letter' | 'my-documents') => void;
  onSelectTemplate: (templateId: CVTemplateId) => void;
  onLoadSampleAndOpenBuilder: () => void;
}

export function HomePage({
  onNavigate,
  onSelectTemplate,
  onLoadSampleAndOpenBuilder,
}: HomePageProps) {
  return (
    <div className="bg-[#F2F7FC]">
      {/* 1. Rich Deep Navy Hero */}
      <section className="bg-gradient-to-br from-[#0B2A4A] via-[#184A76] to-[#0B2A4A] text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#FFC94D] uppercase">
              <Star className="h-3.5 w-3.5 fill-[#FFC94D] text-[#FFC94D]" />
              <span>Europe &amp; Gulf Career Standard</span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-5xl">
              Your European CV, Ready in Minutes. Free.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-sky-100">
              Build a polished Europass-style CV and a cover letter tailored to the exact job you want — for Europe and the Gulf. Completely free. Sign in to save your CV and download it again anytime.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('cv-builder')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0EA5E9] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-sky-400 whitespace-nowrap shrink-0"
              >
                <FileText className="h-4 w-4" />
                <span>Build Your CV</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('cover-letter')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
              >
                <Mail className="h-4 w-4 text-[#FFC94D]" />
                <span>Write Cover Letter</span>
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-sky-200">
              <span>No sign-in needed to build or download</span>
              <span aria-hidden="true">·</span>
              <span>Clean A4 PDF export</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onLoadSampleAndOpenBuilder}
                className="font-semibold text-[#FFC94D] underline underline-offset-4 hover:text-amber-200"
              >
                Try with sample CV
              </button>
            </div>
          </div>

          {/* Right: Structured CV Visual Showcase */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-white/15 bg-white text-slate-900 shadow-2xl">
              <div className="flex items-center justify-between bg-[#0B2A4A] px-5 py-4 text-white">
                <div>
                  <p className="font-display text-base font-bold">Tariq Al-Mansoor</p>
                  <p className="text-xs text-sky-200">Civil &amp; Infrastructure Project Engineer</p>
                </div>
                <span className="text-xs font-semibold text-[#FFC94D]">Europass-Style</span>
              </div>
              <div className="space-y-4 p-5 text-xs">
                <div>
                  <p className="border-b border-[#184A76] pb-1 font-display font-bold tracking-wide text-[#184A76] uppercase">
                    Work Experience
                  </p>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="font-bold text-slate-900">Site Project Engineer</span>
                    <span className="font-mono text-[11px] text-slate-500">03/2022 – Present</span>
                  </div>
                  <p className="text-[11px] font-semibold text-[#0EA5E9]">
                    Gulf Horizon Contracting · Dubai, UAE
                  </p>
                </div>
                <div>
                  <p className="border-b border-[#184A76] pb-1 font-display font-bold tracking-wide text-[#184A76] uppercase">
                    Education
                  </p>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="font-bold text-slate-900">B.Sc. Civil Engineering</span>
                    <span className="font-mono text-[11px] text-slate-500">2015 – 2019</span>
                  </div>
                  <p className="text-[11px] text-slate-600">Technical University of Munich</p>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <p className="font-display font-bold text-[#184A76]">Languages</p>
                    <p className="mt-0.5 text-slate-600">Arabic (Native) · English (C1)</p>
                  </div>
                  <div>
                    <p className="font-display font-bold text-[#184A76]">Core Skills</p>
                    <p className="mt-0.5 text-slate-600">AutoCAD · Primavera P6</p>
                  </div>
                </div>
              </div>
            </div>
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
                EuroResume helps candidates across Europe, the Middle East, and worldwide prepare clear, structured Europass-style CVs and matching job cover letters. Every template is organized around how European and Gulf hiring managers review experience, CEFR language proficiency, qualifications, and technical skills.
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
        </section>

        {/* 3. Why EuroResume */}
        <section className="mt-12">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-wider text-[#0EA5E9] uppercase">
              Why EuroResume
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2A4A]">
              Designed Around Practical Hiring Needs
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <ShieldCheck className="h-6 w-6 text-[#0EA5E9]" />
              <h3 className="mt-3 font-display text-base font-bold text-[#0B2A4A]">
                Zero Empty Headings
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Any section you leave blank stays hidden automatically in both your live preview and downloaded PDF, keeping every page sharp.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <Layers className="h-6 w-6 text-[#184A76]" />
              <h3 className="mt-3 font-display text-base font-bold text-[#0B2A4A]">
                16 Reorderable Sections
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Customize section order and visibility from Work Experience and Languages to Publications, Awards, Volunteering, and Licences.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <CheckCircle2 className="h-6 w-6 text-[#0EA5E9]" />
              <h3 className="mt-3 font-display text-base font-bold text-[#0B2A4A]">
                Honest Cover Letters
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Draft from your EuroResume CV or an uploaded PDF/DOCX file with matching local dates, your real city in the letterhead, and zero bracket placeholders.
              </p>
            </div>
          </div>
        </section>

        {/* 4. CV Templates Ready to Use */}
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#0EA5E9] uppercase">
                CV Templates Ready to Use
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2A4A]">
                Pick a Europass-Style Layout and Start Editing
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

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CV_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onSelectTemplate(tpl.id)}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-[#0EA5E9]"
              >
                <div className="mb-3 w-full overflow-hidden rounded-lg border border-slate-200 bg-[#F2F7FC] p-3">
                  <div className="overflow-hidden rounded bg-white shadow-xs">
                    <div className="h-5 w-full" style={{ backgroundColor: tpl.headerBgHex }} />
                    <div className="space-y-1.5 p-3">
                      <div
                        className="h-1.5 w-1/2 rounded"
                        style={{ backgroundColor: tpl.accentHex }}
                      />
                      <div className="h-1.5 w-full rounded bg-slate-200" />
                      <div className="h-1.5 w-4/5 rounded bg-slate-200" />
                      <div className="h-1.5 w-3/5 rounded bg-slate-200" />
                    </div>
                  </div>
                </div>
                <p className="font-display text-sm font-bold text-[#0B2A4A]">{tpl.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{tpl.subtitle}</p>
                <span className="mt-3 text-xs font-semibold text-[#0EA5E9]">
                  Use Template &rarr;
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 5. How It Works */}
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

        {/* 6. Who It Is For */}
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

        {/* 7. Final Call to Action */}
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
