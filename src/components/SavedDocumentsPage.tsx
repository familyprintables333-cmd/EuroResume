import React from 'react';
import { Download, FileText, FolderOpen, LogIn, Mail, Trash2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { SavedCoverLetterRecord, SavedResumeRecord } from '../types/resume';

interface SavedDocumentsPageProps {
  user: User | null;
  loading: boolean;
  resumes: SavedResumeRecord[];
  coverLetters: SavedCoverLetterRecord[];
  onSignIn: () => void;
  onLoadResume: (record: SavedResumeRecord) => void;
  onLoadCoverLetter: (record: SavedCoverLetterRecord) => void;
  onDownloadResume: (record: SavedResumeRecord) => void;
  onDownloadCoverLetter: (record: SavedCoverLetterRecord) => void;
  onDeleteResume: (id: string) => void;
  onDeleteCoverLetter: (id: string) => void;
}

export function SavedDocumentsPage({
  user,
  loading,
  resumes,
  coverLetters,
  onSignIn,
  onLoadResume,
  onLoadCoverLetter,
  onDownloadResume,
  onDownloadCoverLetter,
  onDeleteResume,
  onDeleteCoverLetter,
}: SavedDocumentsPageProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2A4A]">
          My Documents
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Access your saved CVs and cover letters from any phone or computer.
        </p>
      </div>

      {!user ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <FolderOpen className="mx-auto h-10 w-10 text-[#0EA5E9]" />
          <h2 className="mt-4 font-display text-lg font-bold text-[#0B2A4A]">
            Save Your Documents Across Devices
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Sign in to save your cover letter in the app and download it again anytime, on any phone.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0B2A4A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#184A76]"
          >
            <LogIn className="h-4 w-4" />
            <span>Sign in with Google</span>
          </button>
        </div>
      ) : loading ? (
        <div className="mt-8 space-y-4">
          <div className="h-20 animate-pulse rounded-xl border border-slate-200 bg-white" />
          <div className="h-20 animate-pulse rounded-xl border border-slate-200 bg-white" />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
          <section>
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B2A4A]">
              <FileText className="h-4 w-4 text-[#184A76]" />
              <span>Saved CVs ({resumes.length})</span>
            </h2>
            {resumes.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
                No saved CVs yet. Open the CV Builder and choose Save anytime.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {resumes.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold text-[#0B2A4A]">
                          {item.title}
                        </p>
                        {item.updatedAt && (
                          <p className="mt-0.5 text-xs text-slate-500">Updated {item.updatedAt}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteResume(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="rounded p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onLoadResume(item)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Edit in Builder
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownloadResume(item)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0B2A4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#184A76]"
                      >
                        <Download className="h-3.5 w-3.5 text-[#FFC94D]" />
                        <span>Download PDF</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B2A4A]">
              <Mail className="h-4 w-4 text-[#0EA5E9]" />
              <span>Saved Cover Letters ({coverLetters.length})</span>
            </h2>
            {coverLetters.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
                No saved cover letters yet. Open Cover Letter and choose Save anytime.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {coverLetters.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold text-[#0B2A4A]">
                          {item.title}
                        </p>
                        {item.updatedAt && (
                          <p className="mt-0.5 text-xs text-slate-500">Updated {item.updatedAt}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteCoverLetter(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="rounded p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onLoadCoverLetter(item)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Edit Letter
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownloadCoverLetter(item)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0B2A4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#184A76]"
                      >
                        <Download className="h-3.5 w-3.5 text-[#FFC94D]" />
                        <span>Download PDF</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
