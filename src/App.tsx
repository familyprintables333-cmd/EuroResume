import React, { useCallback, useEffect, useState } from 'react';
import { FileText, FolderOpen, Home, LayoutTemplate, LogIn, LogOut, Mail } from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  CoverLetterData,
  CVData,
  CVTemplateId,
  SavedCoverLetterRecord,
  SavedResumeRecord,
} from './types/resume';
import {
  createEmptyCV,
  createInitialCoverLetter,
  createSampleCV,
  getUserLocalDate,
  normalizeCVData,
} from './utils/cvHelpers';
import {
  defaultCoverLetterPdfFilename,
  defaultCvPdfFilename,
  downloadCoverLetterPdf,
  downloadCvPdf,
} from './utils/pdfExport';
import {
  deleteCoverLetterFromCloud,
  deleteResumeFromCloud,
  loadUserDocuments,
  saveCoverLetterToCloud,
  saveResumeToCloud,
  signInWithGoogle,
  signOutAccount,
  subscribeToAuth,
} from './services/firebase'; import { showInterstitialAd } from './services/admob';
import {
  AppOpenAdModal,
  RewardedAdModal,
  type RewardedActionType,
} from './components/AdMobComponents';
import { EuroResumeLogo } from './components/EuroResumeLogo';
import { HomePage } from './components/HomePage';
import { CvBuilderPage } from './components/CvBuilderPage';
import { CoverLetterPage } from './components/CoverLetterPage';
import { SavedDocumentsPage } from './components/SavedDocumentsPage';
import { WordTemplatesPage } from './components/WordTemplatesPage';
import {
  DownloadFilenameModal,
  type PendingPdfDownload,
} from './components/DownloadFilenameModal';

type PageKey = 'home' | 'cv-builder' | 'cover-letter' | 'word-templates' | 'my-documents';

const CV_STORAGE_KEY = 'euroresume_cv_draft_v1';
const CL_STORAGE_KEY = 'euroresume_cl_draft_v1';

function getPageFromPath(pathname: string): PageKey {
  if (pathname.startsWith('/cv-builder')) return 'cv-builder';
  if (pathname.startsWith('/cover-letter')) return 'cover-letter';
  if (pathname.startsWith('/word-templates') || pathname.startsWith('/free-cv-templates')) return 'word-templates';
  if (pathname.startsWith('/my-documents') || pathname.startsWith('/saved')) return 'my-documents';
  return 'home';
}

function getPathFromPage(page: PageKey): string {
  switch (page) {
    case 'cv-builder':
      return '/cv-builder';
    case 'cover-letter':
      return '/cover-letter';
    case 'word-templates':
      return '/word-templates';
    case 'my-documents':
      return '/my-documents';
    default:
      return '/';
  }
}

export default function App() {
  const [page, setPage] = useState<PageKey>(() => getPageFromPath(window.location.pathname));

  const [cvData, setCvData] = useState<CVData>(() => {
    try {
      const saved = localStorage.getItem(CV_STORAGE_KEY);
      if (saved) {
        return normalizeCVData(JSON.parse(saved) as Partial<CVData>);
      }
    } catch {
      // Ignore parse errors
    }
    return createEmptyCV();
  });

  const [coverLetterData, setCoverLetterData] = useState<CoverLetterData>(() => {
    const base = createInitialCoverLetter(createEmptyCV());
    try {
      const saved = localStorage.getItem(CL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<CoverLetterData>;
        const tone =
          parsed.tone === 'Professional' || parsed.tone === 'Warm' || parsed.tone === 'Confident'
            ? parsed.tone
            : 'Professional';
        const length =
          parsed.length === 'Short' || parsed.length === 'Standard' || parsed.length === 'Detailed'
            ? parsed.length
            : 'Standard';
        return {
          ...base,
          ...parsed,
          tone,
          length,
          cvSource: parsed.cvSource === 'upload' ? 'upload' : 'builder',
          letterDate: parsed.letterDate || getUserLocalDate(),
        };
      }
    } catch {
      // Ignore parse errors
    }
    return base;
  });

  const [activeResumeId, setActiveResumeId] = useState<string>(() => `cv_${Date.now()}`);
  const [activeLetterId, setActiveLetterId] = useState<string>(() => `cl_${Date.now()}`);

  const [user, setUser] = useState<User | null>(null);
  const [docsLoading, setDocsLoading] = useState(false);
  const [savedResumes, setSavedResumes] = useState<SavedResumeRecord[]>([]);
  const [savedLetters, setSavedLetters] = useState<SavedCoverLetterRecord[]>([]);
  const [consentChoice,setConsentChoice]=useState<string|null>(()=>{try{return localStorage.getItem("euroresume-consent");}catch{return null;}}); const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [pendingPdfDownload, setPendingPdfDownload] = useState<PendingPdfDownload | null>(null);
  const [rewardedAction, setRewardedAction] = useState<RewardedActionType | null>(null);
  const [pendingActionCallback, setPendingActionCallback] = useState<(() => void) | null>(null);
  const [pendingCancelCallback, setPendingCancelCallback] = useState<(() => void) | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CV_STORAGE_KEY, JSON.stringify(cvData));
    } catch {
      // Ignore storage limits
    }
  }, [cvData]);

  useEffect(() => {
    try {
      localStorage.setItem(CL_STORAGE_KEY, JSON.stringify(coverLetterData));
    } catch {
      // Ignore storage limits
    }
  }, [coverLetterData]);

  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute('href', canonicalUrl);
    }
    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) {
      ogUrlEl.setAttribute('content', canonicalUrl);
    }
  }, [page]);

  useEffect(() => {
    const onPopState = () => {
      setPage(getPageFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshCloudDocs = useCallback(async (uid: string) => {
    setDocsLoading(true);
    try {
      const result = await loadUserDocuments(uid);
      setSavedResumes(result.resumes);
      setSavedLetters(result.coverLetters);
    } catch (err) {
      console.error('Could not load saved documents:', err);
    } finally {
      setDocsLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToAuth((nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        void refreshCloudDocs(nextUser.uid);
      } else {
        setSavedResumes([]);
        setSavedLetters([]);
      }
    });
    return unsubscribe;
  }, [refreshCloudDocs]);

  const navigate = (nextPage: PageKey) => {
    setPage(nextPage);
    setSaveMessage(null);
    const targetPath = getPathFromPage(nextPage);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to complete sign-in. Please try again.'
      );
    }
  };

  const clearDeviceData=()=>{try{Object.keys(localStorage).filter(k=>/euroresume|cv|cover/i.test(k)).forEach(k=>localStorage.removeItem(k));}catch{}}; const handleDeleteAllData=async()=>{if(!window.confirm("Delete all my data? This removes data from this device and, if signed in, your saved documents. This cannot be undone."))return; try{if(user){const docs=await listUserDocuments(user.uid); for(const d of docs){await deleteUserDocument(user.uid,d.id);}}}catch{} clearDeviceData(); window.location.reload();}; const handleSignOut=async()=>{const clear=window.confirm("Sign out and also clear CV and cover letter data stored on this device? OK clears device data. Cancel signs out and keeps the device draft."); await signOutAccount(); setSaveMessage(null); if(clear){clearDeviceData(); window.location.reload();}}; const openRewardedGate=(type:RewardedActionType,callback:()=>void,onCancel?:()=>void)=>{if(type!=='cv-pdf'&&type!=='cover-letter-pdf'){callback();return;}setRewardedAction(type);setPendingActionCallback(()=>callback);setPendingCancelCallback(()=>onCancel??null);}; const requestPdfDownload=(request:PendingPdfDownload)=>{setPendingPdfDownload(request);};const handleFilenameConfirm = (filename: string) => {
    const pending = pendingPdfDownload;
    setPendingPdfDownload(null);
    if (!pending) return;
    openRewardedGate(pending.actionType, () => { void Promise.resolve(pending.download(filename) as unknown as Promise<void> | undefined); });
  };

  const handleRewardedProceed = useCallback(() => {
    const fn = pendingActionCallback;
    setRewardedAction(null);
    setPendingActionCallback(null);
    setPendingCancelCallback(null);
    if (fn) fn();
  }, [pendingActionCallback]);

  const handleRewardedClose = () => {
    const onCancel = pendingCancelCallback;
    setRewardedAction(null);
    setPendingActionCallback(null);
    setPendingCancelCallback(null);
    if (onCancel) onCancel();
  };

  const handleSaveCvToAccount = async (title: string) => {
    let activeUser = user;
    if (!activeUser) {
      try {
        activeUser = await signInWithGoogle();
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : 'Sign-in was cancelled before saving.'
        );
        return;
      }
    }
    const targetUser = activeUser;
    openRewardedGate('save-account', () => {
      void saveResumeToCloud(targetUser, activeResumeId, title, cvData)
        .then((savedId) => {
          setActiveResumeId(savedId);
          setSaveMessage('CV saved to My Documents. You can access it anytime on any phone.'); void showInterstitialAd('save-account');
          void refreshCloudDocs(targetUser.uid);
        })
        .catch((err) => {
          setAuthError(err instanceof Error ? err.message : 'Could not save CV to account.');
        });
    });
  };

  const handleSaveLetterToAccount = async (title: string) => {
    let activeUser = user;
    if (!activeUser) {
      try {
        activeUser = await signInWithGoogle();
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : 'Sign-in was cancelled before saving.'
        );
        return;
      }
    }
    const targetUser = activeUser;
    openRewardedGate('save-account', () => {
      void saveCoverLetterToCloud(targetUser, activeLetterId, title, coverLetterData)
        .then((savedId) => {
          setActiveLetterId(savedId);
          setSaveMessage(
            'Cover letter saved to My Documents. You can download it again anytime on any phone.'
          );
          void refreshCloudDocs(targetUser.uid);
        })
        .catch((err) => {
          setAuthError(
            err instanceof Error ? err.message : 'Could not save cover letter to account.'
          );
        });
    });
  };

  const handleSelectTemplate = (templateId: CVTemplateId) => {
    setCvData((prev) => ({
      ...prev,
      templateId,
    }));
    navigate('cv-builder');
  };

  const navItems: { key: PageKey; label: string; mobileLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'home', label: 'Home', mobileLabel: 'Home', icon: Home },
    { key: 'cv-builder', label: 'CV Builder', mobileLabel: 'CV Builder', icon: FileText },
    { key: 'cover-letter', label: 'Cover Letter', mobileLabel: 'Cover', icon: Mail },
    { key: 'word-templates', label: 'Templates', mobileLabel: 'Templates', icon: LayoutTemplate },
    { key: 'my-documents', label: 'My Documents', mobileLabel: 'Documents', icon: FolderOpen },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F2F7FC] pb-16 text-[#0B2A4A] md:pb-0">

      <DownloadFilenameModal
        pending={pendingPdfDownload}
        onCancel={() => setPendingPdfDownload(null)}
        onConfirm={handleFilenameConfirm}
      />

      <RewardedAdModal
        actionType={rewardedAction}
        onClose={handleRewardedClose}
        onProceed={handleRewardedProceed}
      />

      {/* Top Bar: 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white no-print">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('home');
            }}
            className="whitespace-nowrap shrink-0"
          >
            <EuroResumeLogo size={36} />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
          >
            {navItems.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => navigate(key)}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  page === key
                    ? 'border-[#0EA5E9] font-semibold text-[#0B2A4A]'
                    : 'border-transparent hover:border-slate-300 hover:text-[#0B2A4A]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B2A4A] hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2A4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#184A76] whitespace-nowrap shrink-0"
              >
                <LogIn className="h-3.5 w-3.5 text-[#FFC94D]" />
                <span>Sign in with Google</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {authError && (
        <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8 no-print">
          <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError(null)}
              className="text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {page === 'home' && (
          <HomePage
            onNavigate={navigate}
            onSelectTemplate={handleSelectTemplate}
            onLoadSampleAndOpenBuilder={() => {
              const sample = createSampleCV();
              setCvData(sample);
              navigate('cv-builder');
            }}
          />
        )}

        {page === 'cv-builder' && (
          <CvBuilderPage
            cv={cvData}
            onChange={setCvData}
            onLoadSample={() => {
              setCvData(createSampleCV());
              setSaveMessage(null);
            }}
            onResetEmpty={() => {
              setCvData(createEmptyCV());
              setActiveResumeId(`cv_${Date.now()}`);
              setSaveMessage(null);
            }}
            onRequestDownloadPdf={() =>
              requestPdfDownload({
                documentLabel: 'CV',
                defaultFilename: defaultCvPdfFilename(cvData),
                actionType: 'cv-pdf',
                download: (filename) => downloadCvPdf(cvData, filename),
              })
            }
            onRequestSaveToAccount={(title) => void handleSaveCvToAccount(title)}
            onNavigateCoverLetter={() => navigate('cover-letter')}
            user={user}
            saveStatusMessage={saveMessage}
          />
        )}

        {page === 'cover-letter' && (
          <CoverLetterPage
            cv={cvData}
            letter={coverLetterData}
            onChange={setCoverLetterData}
            onRequestDownloadPdf={() =>
              requestPdfDownload({
                documentLabel: 'Cover Letter',
                defaultFilename: defaultCoverLetterPdfFilename(cvData, coverLetterData),
                actionType: 'cover-letter-pdf',
                download: (filename) =>
                  downloadCoverLetterPdf(cvData, coverLetterData, filename),
              })
            }
            onRequestSaveToAccount={(title) => void handleSaveLetterToAccount(title)}
            onSignIn={() => void handleSignIn()}
            user={user}
            saveStatusMessage={saveMessage}
          />
        )}

        {page === 'word-templates' && (
          <WordTemplatesPage
            onRequestDownload={(startDownload, onCancel) =>
              openRewardedGate('word-template', startDownload, onCancel)
            }
          />
        )}

        {page === 'my-documents' && (
          <SavedDocumentsPage
            user={user}
            loading={docsLoading}
            resumes={savedResumes}
            coverLetters={savedLetters}
            onSignIn={() => void handleSignIn()}
            onLoadResume={(record) => {
              setCvData(normalizeCVData(record.data));
              setActiveResumeId(record.id);
              navigate('cv-builder');
            }}
            onLoadCoverLetter={(record) => {
              setCoverLetterData({
                ...createInitialCoverLetter(cvData),
                ...record.data,
                letterDate: record.data.letterDate || getUserLocalDate(),
              });
              setActiveLetterId(record.id);
              navigate('cover-letter');
            }}
            onDownloadResume={(record) => {
              const savedCv = normalizeCVData(record.data);
              requestPdfDownload({
                documentLabel: 'CV',
                defaultFilename: defaultCvPdfFilename(savedCv),
                actionType: 'cv-pdf',
                download: (filename) => downloadCvPdf(savedCv, filename),
              });
            }}
            onDownloadCoverLetter={(record) =>
              requestPdfDownload({
                documentLabel: 'Cover Letter',
                defaultFilename: defaultCoverLetterPdfFilename(cvData, record.data),
                actionType: 'cover-letter-pdf',
                download: (filename) => downloadCoverLetterPdf(cvData, record.data, filename),
              })
            }
            onDeleteResume={(id) => {
              if (!user) return;
              void deleteResumeFromCloud(user.uid, id).then(() => refreshCloudDocs(user.uid));
            }}
            onDeleteCoverLetter={(id) => {
              if (!user) return;
              void deleteCoverLetterFromCloud(user.uid, id).then(() =>
                refreshCloudDocs(user.uid)
              );
            }}
          />
        )}
      </main>

      {/* Zeenix Technologies Footer */}
      <footer className="border-t border-slate-200 bg-white py-10 text-xs text-slate-600 no-print">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 md:flex-row md:items-center">
            <div className="flex flex-col items-start gap-2">
              <EuroResumeLogo size={30} />
              <p className="max-w-2xl text-xs leading-relaxed text-slate-600">
                EuroResume helps you create a polished European-style CV and matching cover letter in minutes. Choose from 50 free resume templates, add your experience, and download a clean A4 PDF. Sign in with Google to save your work and update it for each new application in Europe, the Gulf, or beyond.</p>
            </div>

            
          </div>

          <div className="mt-5 flex flex-col items-center gap-3 text-center md:text-left">
            
            <div className="space-y-1 shrink-0 text-center">
              <img src="https://snaptools-rho.vercel.app/assets/aistudio/zeenix-logo-circular-profile_8105af0f.png" alt="Zeenix Technologies" className="w-11 h-11 rounded-full object-cover mx-auto md:ml-auto md:mr-0 mb-1" />
              <p className="font-medium text-[#0B2A4A]">
                © 2026 Zeenix Technologies — Innovating Beyond Limits.</p><p className="mt-2 text-xs">EuroResume is not affiliated with the European Union, the European Commission or Europass.</p><p className="hidden">
              </p>
              <p className="text-[11px] text-slate-500">
              </p>
            </div>
          </div><div aria-label="Zeenix Technologies on social media" className="mt-4 flex flex-wrap items-center justify-center gap-3"><a href="https://www.instagram.com/zeenix_technologies/" target="_blank" rel="noreferrer" aria-label="Zeenix Technologies on Instagram" title="Instagram" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-500/50 text-inherit no-underline"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg></a><a href="https://www.facebook.com/profile.php?id=61597232351770" target="_blank" rel="noopener noreferrer" aria-label="Zeenix Technologies on Facebook" title="Facebook" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-500/50"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></a><span aria-label="YouTube" title="YouTube" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-500/50"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg></span><span aria-label="Twitter / X" title="Twitter / X" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-500/50"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></span></div><div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-slate-200 pt-5 text-xs font-semibold text-[#184A76]"><a href="/privacy.html" className="hover:text-[#0EA5E9] hover:underline">Privacy Policy</a><a href="/terms.html" className="hover:text-[#0EA5E9] hover:underline">Terms &amp; Conditions</a></div>
        </div>
      </footer>

      {!consentChoice && (<div role="dialog" aria-label="Cookie and privacy choices" className="fixed bottom-20 left-3 right-3 z-50 mx-auto max-w-2xl rounded-2xl border bg-white p-4 shadow-xl text-sm"><p className="font-semibold">Your privacy choices</p><p>EuroResume uses only storage needed to run the builder on this device. We do not use tracking or personalized advertising cookies in this web app. Refusing optional storage does not block the builder or downloads.</p><div className="mt-3 flex gap-2"><button className="rounded-lg bg-[#0B2A4A] px-4 py-2 font-semibold text-white" onClick={()=>{localStorage.setItem("euroresume-consent","accepted");setConsentChoice("accepted");}}>Accept</button><button className="rounded-lg border px-4 py-2 font-semibold" onClick={()=>{localStorage.setItem("euroresume-consent","refused");setConsentChoice("refused");}}>Refuse</button><a className="px-2 py-2 font-semibold" href="/privacy.html">Privacy Policy</a></div></div>)}{/* Bottom Navigation: Home, CV Builder, Cover Letter, Templates, My Documents */}
      <nav
        aria-label="Bottom navigation"
        className="fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white md:hidden no-print"
      >
        <div className="grid h-14 grid-cols-5">
          {navItems.map(({ key, label, mobileLabel, icon: Icon }) => {
            const active = page === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => navigate(key)}
                className={`flex min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 text-[10px] leading-none font-semibold transition-colors ${
                  active ? 'text-[#0EA5E9]' : 'text-slate-600 hover:text-[#0B2A4A]'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-[#0EA5E9]' : 'text-[#184A76]'}`} />
                <span className="max-w-full truncate whitespace-nowrap" aria-label={label}>{mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
