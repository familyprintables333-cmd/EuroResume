import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Play, ShieldCheck, X } from 'lucide-react';
import {
  ADMOB_APP_ID,
  ADMOB_APP_OPEN_UNIT,
  ADMOB_BANNER_UNIT,
  ADMOB_REWARDED_UNIT,
  getNativeAdMobBridge,
  requestBannerStatus,
  triggerRewardedAd,
} from '../services/admob';
import { EuroResumeLogo } from './EuroResumeLogo';

const APP_OPEN_SESSION_KEY = 'euroresume_app_open_shown';

export function AppOpenAdModal() {
  const [open, setOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      const alreadyShown = sessionStorage.getItem(APP_OPEN_SESSION_KEY);
      if (alreadyShown) return;
      sessionStorage.setItem(APP_OPEN_SESSION_KEY, '1');
      setOpen(true);

      const bridge = getNativeAdMobBridge();
      if (bridge?.showAppOpen) {
        void bridge.showAppOpen({ adId: ADMOB_APP_OPEN_UNIT }).catch(() => undefined);
      }
    } catch {
      // Ignore storage restriction
    }
  }, []);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-open-ad-title"
      data-admob-app-id={ADMOB_APP_ID}
      data-admob-unit={ADMOB_APP_OPEN_UNIT}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div id="app-open-ad-title">
            <EuroResumeLogo size={36} />
          </div>
          <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
            Ad
          </span>
        </div>

        <div className="my-5 flex min-h-[140px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-[#F2F7FC] p-6 text-center">
          <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Ad
          </span>
          <p className="mt-2 font-display text-sm font-bold text-[#0B2A4A]">
            Free Europass-Style CVs &amp; Cover Letters
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Build, preview, and download clean application documents for Europe and the Gulf.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen(false)}
          className="flex w-full items-center justify-center rounded-lg bg-[#0B2A4A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#184A76] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2A4A]"
        >
          Continue to App
        </button>
      </div>
    </div>
  );
}

export function FooterBannerAd() {
  const [status, setStatus] = useState<'loading' | 'filled' | 'unfilled'>('loading');

  useEffect(() => {
    let active = true;
    void requestBannerStatus(ADMOB_BANNER_UNIT).then((result) => {
      if (active) {
        setStatus(result);
      }
    });

    const handleUnfilled = () => {
      if (active) setStatus('unfilled');
    };
    window.addEventListener('euroresume-ad-unfilled', handleUnfilled);
    return () => {
      active = false;
      window.removeEventListener('euroresume-ad-unfilled', handleUnfilled);
    };
  }, []);

  if (status === 'unfilled' || status === 'loading') {
    return null;
  }

  return (
    <aside
      aria-label="Ad"
      data-admob-app-id={ADMOB_APP_ID}
      data-admob-unit={ADMOB_BANNER_UNIT}
      className="mt-8 rounded-xl border border-slate-200 bg-white px-4 py-3 text-center no-print"
    >
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-left">
          <span className="rounded border border-slate-200 bg-[#F2F7FC] px-2 py-0.5 text-[11px] font-semibold text-slate-500">
            Ad
          </span>
          <span className="text-xs text-slate-500">
            Ad space
          </span>
        </div>
        <button
          type="button"
          onClick={() => setStatus('unfilled')}
          aria-label="Hide ad"
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}

export type RewardedActionType = 'cv-pdf' | 'cover-letter-pdf' | 'save-account' | 'word-template';

interface RewardedAdModalProps {
  actionType: RewardedActionType | null;
  onClose: () => void;
  onProceed: () => void;
}

export function RewardedAdModal({ actionType, onClose, onProceed }: RewardedAdModalProps) {
  const [phase, setPhase] = useState<'prompt' | 'watching' | 'fallback' | 'done'>('prompt');
  const [secondsLeft, setSecondsLeft] = useState<number>(3);
  const proceededRef = useRef(false);
  const onProceedRef = useRef(onProceed);

  useEffect(() => {
    onProceedRef.current = onProceed;
  });

  // Fire the pending action exactly once, whichever path finishes first
  // (countdown, native reward, fallback, or "Continue now").
  const proceedOnce = useCallback(() => {
    if (proceededRef.current) return;
    proceededRef.current = true;
    onProceedRef.current();
  }, []);

  useEffect(() => {
    setPhase('prompt');
    setSecondsLeft(3);
    proceededRef.current = false;
  }, [actionType]);

  // Countdown only ticks / advances the phase. It must not own the proceed
  // timer: changing phase re-runs this effect, and its cleanup would clear
  // a timer scheduled here before it could fire (the "Ready" hang).
  useEffect(() => {
    if (phase !== 'watching') return;
    if (secondsLeft <= 0) {
      setPhase('done');
      return;
    }
    const tick = setTimeout(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => clearTimeout(tick);
  }, [phase, secondsLeft]);

  // Proceed from a dedicated effect keyed on the terminal phases, so the
  // timer survives until it fires. Cleanup only runs if the modal is
  // closed/reset first, in which case proceeding would be wrong anyway.
  useEffect(() => {
    if (phase !== 'done' && phase !== 'fallback') return;
    const timer = setTimeout(proceedOnce, phase === 'done' ? 300 : 1200);
    return () => clearTimeout(timer);
  }, [phase, proceedOnce]);

  if (!actionType) return null;

  const promptText =
    actionType === 'cv-pdf'
      ? 'Watch a short ad to download your CV free.'
      : actionType === 'cover-letter-pdf'
        ? 'Watch a short ad to download your cover letter free.'
        : actionType === 'word-template'
          ? 'Watch a short ad to download your Word template free.'
          : 'Watch a short ad to save your document to your account free.';

  const startAdFlow = async () => {
    setPhase('watching');
    const nativeResult = await triggerRewardedAd(ADMOB_REWARDED_UNIT);
    // The countdown / "Continue now" may already have proceeded while the
    // native call was in flight; don't reopen or re-fire the action.
    if (proceededRef.current) return;
    if (nativeResult === 'rewarded') {
      setPhase('done');
      return;
    }

    const bridge = getNativeAdMobBridge();
    if (bridge) {
      setPhase('fallback');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rewarded-ad-title"
      data-admob-app-id={ADMOB_APP_ID}
      data-admob-unit={ADMOB_REWARDED_UNIT}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0B2A4A] text-white">
              <Play className="h-4 w-4 text-[#FFC94D]" />
            </div>
            <div>
              <h2 id="rewarded-ad-title" className="font-display text-base font-bold text-[#0B2A4A]">
                Free Download Support
              </h2>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Ad</span>
            </div>
          </div>
          {phase === 'prompt' && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {phase === 'prompt' && (
          <>
            <p className="mt-4 text-sm leading-relaxed text-slate-700">{promptText}</p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>If an ad is unavailable, your action proceeds automatically.</span>
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void startAdFlow()}
                className="rounded-lg bg-[#0B2A4A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#184A76]"
              >
                Watch Ad &amp; Continue
              </button>
            </div>
          </>
        )}

        {phase === 'watching' && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-[#F2F7FC] p-5 text-center">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Ad</span>
            <p className="mt-1 text-sm font-semibold text-[#0B2A4A]">Short sponsored preview</p>
            <p className="mt-1 text-xs text-slate-600">
              Preparing your file in{' '}
              <span className="font-mono font-semibold tabular-nums">{secondsLeft}s</span>
            </p>
            <button
              type="button"
              onClick={proceedOnce}
              className="mt-4 text-xs font-medium text-[#184A76] underline hover:text-[#0B2A4A]"
            >
              Continue now
            </button>
          </div>
        )}

        {phase === 'fallback' && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-[#F2F7FC] p-5 text-center">
            <p className="text-sm font-medium text-slate-700">
              Ad unavailable right now — proceeding with your free download...
            </p>
          </div>
        )}

        {phase === 'done' && (
          <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            <span>Ready — completing your request.</span>
          </div>
        )}
      </div>
    </div>
  );
}
