import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  CoverLetterData,
  CVData,
  SavedCoverLetterRecord,
  SavedResumeRecord,
} from '../types/resume';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  await ensureUserProfile(result.user);
  return result.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserProfile(user: User): Promise<void> {
  const profilePath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        displayName: (user.displayName || 'EuroResume User').slice(0, 120),
        email: (user.email || '').slice(0, 254),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        ref,
        {
          ownerId: user.uid,
          displayName: (user.displayName || existingSnap.data().displayName || 'EuroResume User').slice(0, 120),
          email: (user.email || existingSnap.data().email || '').slice(0, 254),
          createdAt: existingSnap.data().createdAt,
          updatedAt: serverTimestamp(),
        },
        { merge: false }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

function formatTimestamp(ts: unknown): string {
  if (ts && typeof (ts as Timestamp).toDate === 'function') {
    return (ts as Timestamp).toDate().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
  return '';
}

function sanitizeForFirestore<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export async function saveResumeToCloud(
  user: User,
  resumeId: string,
  title: string,
  cvData: CVData
): Promise<string> {
  await ensureUserProfile(user);
  const cleanId = resumeId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || `cv_${Date.now()}`;
  const docPath = `users/${user.uid}/resumes/${cleanId}`;
  const ref = doc(db, 'users', user.uid, 'resumes', cleanId);
  const safeTitle = (title.trim() || cvData.personal.fullName.trim() || 'Untitled CV').slice(0, 160);
  const cleanData = sanitizeForFirestore(cvData);

  // Keep cloud payload compact if user uploaded a large image
  if (cleanData.personal.photoDataUrl && cleanData.personal.photoDataUrl.length > 250000) {
    cleanData.personal.photoDataUrl = '';
  }

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        title: safeTitle,
        data: cleanData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: user.uid,
        title: safeTitle,
        data: cleanData,
        createdAt: existingSnap.data().createdAt,
        updatedAt: serverTimestamp(),
      });
    }
    return cleanId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function saveCoverLetterToCloud(
  user: User,
  letterId: string,
  title: string,
  letterData: CoverLetterData
): Promise<string> {
  await ensureUserProfile(user);
  const cleanId = letterId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || `cl_${Date.now()}`;
  const docPath = `users/${user.uid}/coverLetters/${cleanId}`;
  const ref = doc(db, 'users', user.uid, 'coverLetters', cleanId);
  const safeTitle = (
    title.trim() ||
    [letterData.jobTitle, letterData.companyName].filter(Boolean).join(' — ') ||
    'Cover Letter'
  ).slice(0, 160);
  const cleanData = sanitizeForFirestore(letterData);

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        title: safeTitle,
        data: cleanData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: user.uid,
        title: safeTitle,
        data: cleanData,
        createdAt: existingSnap.data().createdAt,
        updatedAt: serverTimestamp(),
      });
    }
    return cleanId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function loadUserDocuments(uid: string): Promise<{
  resumes: SavedResumeRecord[];
  coverLetters: SavedCoverLetterRecord[];
}> {
  const resumesPath = `users/${uid}/resumes`;
  const lettersPath = `users/${uid}/coverLetters`;

  let resumes: SavedResumeRecord[] = [];
  let coverLetters: SavedCoverLetterRecord[] = [];

  try {
    const rq = query(
      collection(db, 'users', uid, 'resumes'),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(25)
    );
    const rSnap = await getDocs(rq);
    resumes = rSnap.docs.map((d) => {
      const payload = d.data();
      return {
        id: d.id,
        ownerId: payload.ownerId as string,
        title: payload.title as string,
        data: payload.data as CVData,
        updatedAt: formatTimestamp(payload.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, resumesPath);
  }

  try {
    const lq = query(
      collection(db, 'users', uid, 'coverLetters'),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(25)
    );
    const lSnap = await getDocs(lq);
    coverLetters = lSnap.docs.map((d) => {
      const payload = d.data();
      return {
        id: d.id,
        ownerId: payload.ownerId as string,
        title: payload.title as string,
        data: payload.data as CoverLetterData,
        updatedAt: formatTimestamp(payload.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, lettersPath);
  }

  return { resumes, coverLetters };
}

export async function deleteResumeFromCloud(uid: string, resumeId: string): Promise<void> {
  const path = `users/${uid}/resumes/${resumeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'resumes', resumeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteCoverLetterFromCloud(uid: string, letterId: string): Promise<void> {
  const path = `users/${uid}/coverLetters/${letterId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'coverLetters', letterId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
