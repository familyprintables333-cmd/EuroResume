import React from 'react';
import type { CVData, CVSectionId } from '../types/resume';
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
} from '../utils/cvHelpers';

interface CvPreviewProps {
  cv: CVData;
}

export function CvPreview({ cv }: CvPreviewProps) {
  const visibleSections = cv.sectionOrder.filter((id) => isSectionVisibleAndFilled(cv, id));
  const showPersonal = visibleSections.includes('personal');

  const headerBgClass =
    cv.templateId === 'sky-modern' || cv.templateId === 'gulf-clean'
      ? 'bg-[#184A76]'
      : 'bg-[#0B2A4A]';
  const accentColorClass =
    cv.templateId === 'sky-modern' ? 'text-[#0EA5E9] border-[#0EA5E9]' : 'text-[#184A76] border-[#184A76]';
  const orgColorClass = cv.templateId === 'sky-modern' ? 'text-[#0EA5E9]' : 'text-[#184A76]';

  const location = [cv.personal.city.trim(), cv.personal.country.trim()].filter(Boolean).join(', ');
  const contactItems = [
    cv.personal.email.trim(),
    cv.personal.phone.trim(),
    location,
    cv.personal.nationality.trim() ? `Nationality: ${cv.personal.nationality.trim()}` : '',
    cv.personal.linkedin.trim(),
    cv.personal.website.trim(),
  ].filter(Boolean);

  const renderSection = (sectionId: CVSectionId) => {
    if (sectionId === 'personal') return null;

    const heading = (
      <h3
        className={`border-b pb-1 font-display text-xs font-bold tracking-wider uppercase ${accentColorClass}`}
      >
        {SECTION_LABELS[sectionId]}
      </h3>
    );

    switch (sectionId) {
      case 'summary':
        return (
          <section key={sectionId}>
            {heading}
            <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {cv.summary.trim()}
            </p>
          </section>
        );
      case 'experience':
        return (
          <section key={sectionId}>
            {heading}
            <div className="mt-3 space-y-4">
              {getFilledExperience(cv).map((exp) => {
                const endLabel = exp.currentlyWorking ? 'Present' : exp.endDate.trim();
                const dateRange = [exp.startDate.trim(), endLabel].filter(Boolean).join(' – ');
                const place = [exp.city.trim(), exp.country.trim()].filter(Boolean).join(', ');
                const org = [exp.company.trim(), place].filter(Boolean).join(' · ');
                return (
                  <div key={exp.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-display text-sm font-bold text-slate-900">
                        {exp.role.trim() || 'Role'}
                      </p>
                      {dateRange && (
                        <span className="font-mono text-xs text-slate-500 tabular-nums">
                          {dateRange}
                        </span>
                      )}
                    </div>
                    {org && <p className={`text-xs font-semibold ${orgColorClass}`}>{org}</p>}
                    {exp.description.trim() && (
                      <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                        {exp.description.trim()}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      case 'education':
        return (
          <section key={sectionId}>
            {heading}
            <div className="mt-3 space-y-4">
              {getFilledEducation(cv).map((edu) => {
                const endLabel = edu.currentlyStudying ? 'Present' : edu.endDate.trim();
                const dateRange = [edu.startDate.trim(), endLabel].filter(Boolean).join(' – ');
                const place = [edu.city.trim(), edu.country.trim()].filter(Boolean).join(', ');
                const inst = [edu.institution.trim(), place].filter(Boolean).join(' · ');
                return (
                  <div key={edu.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-display text-sm font-bold text-slate-900">
                        {edu.degree.trim() || 'Qualification'}
                      </p>
                      {dateRange && (
                        <span className="font-mono text-xs text-slate-500 tabular-nums">
                          {dateRange}
                        </span>
                      )}
                    </div>
                    {inst && <p className={`text-xs font-semibold ${orgColorClass}`}>{inst}</p>}
                    {edu.description.trim() && (
                      <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                        {edu.description.trim()}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      case 'languages':
        return (
          <section key={sectionId}>
            {heading}
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {getFilledLanguages(cv).map((lang) => (
                <div key={lang.id} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">{lang.name.trim()}</span>
                  <span className="font-mono text-slate-600">{lang.level}</span>
                </div>
              ))}
            </div>
          </section>
        );
      case 'skills':
      case 'softSkills': {
        const list = getFilledSkills(sectionId === 'skills' ? cv.skills : cv.softSkills);
        return (
          <section key={sectionId}>
            {heading}
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-800">
              {list.map((skill) => (
                <span key={skill.id}>
                  <strong className="font-semibold text-slate-900">{skill.name.trim()}</strong>{' '}
                  <span className="text-slate-500">({skill.level})</span>
                </span>
              ))}
            </div>
          </section>
        );
      }
      case 'certifications':
        return (
          <section key={sectionId}>
            {heading}
            <div className="mt-2.5 space-y-1.5">
              {getFilledCertifications(cv).map((cert) => (
                <div key={cert.id} className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="text-slate-800">
                    <strong className="font-semibold text-slate-900">{cert.title.trim()}</strong>
                    {cert.issuer.trim() ? ` — ${cert.issuer.trim()}` : ''}
                  </span>
                  {cert.date.trim() && (
                    <span className="font-mono text-slate-500 tabular-nums">{cert.date.trim()}</span>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      case 'projects':
        return (
          <section key={sectionId}>
            {heading}
            <div className="mt-3 space-y-3">
              {getFilledProjects(cv).map((proj) => (
                <div key={proj.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-display text-sm font-bold text-slate-900">
                      {proj.name.trim()}
                    </p>
                    {proj.date.trim() && (
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {proj.date.trim()}
                      </span>
                    )}
                  </div>
                  {proj.role.trim() && (
                    <p className={`text-xs font-semibold ${orgColorClass}`}>{proj.role.trim()}</p>
                  )}
                  {proj.description.trim() && (
                    <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                      {proj.description.trim()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      case 'publications':
      case 'awards':
      case 'volunteering':
      case 'memberships':
      case 'conferences':
        return (
          <section key={sectionId}>
            {heading}
            <div className="mt-3 space-y-3">
              {getFilledSimpleEntries(cv[sectionId]).map((entry) => (
                <div key={entry.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-display text-sm font-bold text-slate-900">
                      {entry.title.trim()}
                    </p>
                    {entry.date.trim() && (
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {entry.date.trim()}
                      </span>
                    )}
                  </div>
                  {entry.organization.trim() && (
                    <p className={`text-xs font-semibold ${orgColorClass}`}>
                      {entry.organization.trim()}
                    </p>
                  )}
                  {entry.description.trim() && (
                    <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                      {entry.description.trim()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      case 'drivingLicense':
        return (
          <section key={sectionId}>
            {heading}
            <p className="mt-2 text-xs text-slate-800">{(cv.drivingLicense || '').trim()}</p>
          </section>
        );
      case 'references':
        return (
          <section key={sectionId}>
            {heading}
            <p className="mt-2 whitespace-pre-line text-xs text-slate-800">
              {cv.references.trim()}
            </p>
          </section>
        );
    }
  };

  return (
    <div
      id="cv-document-preview"
      className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      {visibleSections.length === 0 ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center p-10 text-center">
          <p className="font-display text-base font-semibold text-[#0B2A4A]">
            Your Europass-style CV preview appears here
          </p>
          <p className="mt-2 max-w-sm text-sm text-slate-500">
            Start filling in any section on the left. Empty sections stay hidden automatically in both the preview and downloaded PDF.
          </p>
        </div>
      ) : (
        <div className="text-slate-900">
          {showPersonal && (
            <div
              className={`flex items-start justify-between gap-4 px-6 py-6 text-white ${headerBgClass}`}
            >
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-xl font-bold tracking-tight text-white">
                  {cv.personal.fullName.trim() || 'Curriculum Vitae'}
                </h2>
                {cv.personal.jobTitle.trim() && (
                  <p className="mt-1 text-sm font-medium text-sky-200">
                    {cv.personal.jobTitle.trim()}
                  </p>
                )}
                {contactItems.length > 0 && (
                  <p className="mt-3 text-xs leading-relaxed text-slate-200">
                    {contactItems.join('  ·  ')}
                  </p>
                )}
              </div>
              {cv.personal.photoDataUrl && (
                <img
                  src={cv.personal.photoDataUrl}
                  alt={cv.personal.fullName.trim() || 'Applicant portrait'}
                  className="h-20 w-16 shrink-0 rounded border border-white/25 object-cover"
                />
              )}
            </div>
          )}

          <div className="space-y-6 p-6">{visibleSections.map((id) => renderSection(id))}</div>
        </div>
      )}
    </div>
  );
}
