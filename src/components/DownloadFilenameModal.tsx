import React, { useEffect, useRef, useState } from 'react';
import { Download, FileText, X } from 'lucide-react';
import { resolvePdfFilename } from '../utils/pdfExport';

export interface PendingPdfDownload {
  /** "CV" or "Cover Letter" — shown in the dialog heading. */
  documentLabel: string;
  /** Pre-filled file name without the .pdf extension. */
  defaultFilename: string;
  /** Runs after the rewarded ad, with the name the user confirmed. */
  download: (filename: string) => void;
  actionType: 'cv-pdf' | 'cover-letter-pdf';
}

interface DownloadFilenameModalProps {
  pending: PendingPdfDownload | null;
  onCancel: () => void;
  onConfirm: (filename: string) => void;
}

/**
 * Lets the user write their own file name before a PDF download.
 * Confirming hands over to the rewarded-ad gate; cancelling downloads nothing.
 */
export function DownloadFilenameModal({ pending, onCancel, onConfirm }: DownloadFilenameModalProps) {
  const [filename, setFilename] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (pending) {
      setFilename(pending.defaultFilename);
      // Focus and select so the user can type their own name straight away.
      const timer = setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [pending]);

  if (!pending) return null;

  const finalFilename = resolvePdfFilename(filename, pending.defaultFilename);
  const isEmpty = filename.trim().length === 0;

  const handleConfirm = () => {
    if (isEmpty) return;
    onConfirm(filename.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-filename-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0B2A4A] text-white">
              <FileText className="h-4 w-4 text-[#FFC94D]" />
            </div>
            <h2 id="download-filename-title" className="font-display text-base font-bold text-[#0B2A4A]">
              Name your {pending.documentLabel} file
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <label
          htmlFor="download-filename-input"
          className="mt-4 block text-sm font-medium text-slate-700"
        >
          File name
        </label>
        <div className="mt-1.5 flex items-center overflow-hidden rounded-lg border border-slate-300 focus-within:border-[#0EA5E9] focus-within:ring-2 focus-within:ring-[#0EA5E9]/30">
          <input
            ref={inputRef}
            id="download-filename-input"
            type="text"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleConfirm();
              if (e.key === 'Escape') onCancel();
            }}
            placeholder={pending.defaultFilename}
            maxLength={80}
            className="min-w-0 flex-1 px-3 py-2.5 text-sm text-[#0B2A4A] outline-none"
          />
          <span className="shrink-0 bg-[#F2F7FC] px-3 py-2.5 text-sm font-semibold text-slate-500">
            .pdf
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          {isEmpty
            ? 'Please write a file name to continue.'
            : `Your file will download as ${finalFilename} after a short ad.`}
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isEmpty}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2A4A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#184A76] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-[#FFC94D]" />
            <span>Continue to Download</span>
          </button>
        </div>
      </div>
    </div>
  );
}
