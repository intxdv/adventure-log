import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  type Firestore,
} from 'firebase/firestore';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';

export const ALLOWED_ADMIN_EMAIL = 'selvagant@gmail.com';
import { DEFAULT_RESUME_DATA, cloneResumeData, normalizeResumeData } from '../data/resume';
import type { LogbookMemo, ResumeData } from '../types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

export const app: FirebaseApp | null = isFirebaseConfigured
  ? getApps().length > 0
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

export const db: Firestore | null = app ? getFirestore(app) : null;
export const auth: Auth | null = app ? getAuth(app) : null;

const COLLECTION_NAME = 'dispatches';
const LOCAL_STORAGE_KEY = 'adventure_log_memos_v1';
const RESUME_COLLECTION = 'site_content';
const RESUME_DOC_ID = 'resume';
const RESUME_DRAFT_DOC_ID = 'resume_draft';
const LOCAL_RESUME_KEY = 'adventure_log_resume_v1';
const LOCAL_RESUME_DRAFT_KEY = 'adventure_log_resume_draft_v1';
const LOCAL_RESUME_CACHE_KEY = 'adventure_log_resume_cache_v1';

function toIsoString(value: unknown): string {
  if (typeof value === 'string') return value;
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function mapDocToMemo(id: string, data: Record<string, unknown>): LogbookMemo {
  return {
    id,
    name: typeof data.name === 'string' ? data.name : 'Anonymous',
    handle: typeof data.handle === 'string' ? data.handle : null,
    message: typeof data.message === 'string' ? data.message : '',
    is_approved: Boolean(data.is_approved),
    is_pinned: Boolean(data.is_pinned),
    created_at: toIsoString(data.created_at),
  };
}

function sortMemos(memos: LogbookMemo[], pinnedFirst = false): LogbookMemo[] {
  return [...memos].sort((a, b) => {
    if (pinnedFirst) {
      const pinDiff = (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0);
      if (pinDiff !== 0) return pinDiff;
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

function readLocalMemos(): LogbookMemo[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LogbookMemo[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((m) => typeof m?.id === 'string' && !m.id.startsWith('seed-'));
  } catch {
    return [];
  }
}

function writeLocalMemos(memos: LogbookMemo[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(memos));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

export async function fetchApprovedMemos(): Promise<LogbookMemo[]> {
  if (db) {
    const q = query(collection(db, COLLECTION_NAME), where('is_approved', '==', true));
    const snapshot = await getDocs(q);
    const memos = snapshot.docs.map((docSnap) =>
      mapDocToMemo(docSnap.id, docSnap.data() as Record<string, unknown>)
    );
    return sortMemos(memos, true);
  }

  return sortMemos(
    readLocalMemos().filter((m) => m.is_approved),
    true
  );
}

export async function fetchAllMemos(): Promise<LogbookMemo[]> {
  if (db) {
    const snapshot = await getDocs(collection(db, COLLECTION_NAME));
    const memos = snapshot.docs.map((docSnap) =>
      mapDocToMemo(docSnap.id, docSnap.data() as Record<string, unknown>)
    );
    return sortMemos(memos, false);
  }

  return sortMemos(readLocalMemos(), false);
}

function notifyMemoByEmail(payload: {
  name: string;
  handle: string | null;
  message: string;
  created_at: string;
}): void {
  if (typeof fetch !== 'function') return;

  void fetch('/api/notify-memo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {
    // Best-effort notification; Firestore persistence already succeeded.
  });
}

export async function submitMemo(payload: {
  name: string;
  handle?: string;
  message: string;
}): Promise<{ ok: boolean; error?: string }> {
  const cleanName = payload.name.trim();
  const cleanHandle = payload.handle?.trim() || null;
  const cleanMessage = payload.message.trim();

  if (!cleanName || !cleanMessage) {
    return { ok: false, error: 'Name and message are required.' };
  }

  const createdAt = new Date().toISOString();

  if (db) {
    try {
      await addDoc(collection(db, COLLECTION_NAME), {
        name: cleanName,
        handle: cleanHandle,
        message: cleanMessage,
        is_approved: false,
        is_pinned: false,
        created_at: createdAt,
      });
      notifyMemoByEmail({
        name: cleanName,
        handle: cleanHandle,
        message: cleanMessage,
        created_at: createdAt,
      });
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to submit memo.',
      };
    }
  }

  const current = readLocalMemos();
  const newMemo: LogbookMemo = {
    id: `local-${Date.now()}`,
    name: cleanName,
    handle: cleanHandle,
    message: cleanMessage,
    is_approved: false,
    is_pinned: false,
    created_at: createdAt,
  };
  writeLocalMemos([newMemo, ...current]);
  return { ok: true };
}

export async function updateMemoApproval(
  id: string,
  is_approved: boolean
): Promise<{ ok: boolean; error?: string }> {
  if (db) {
    try {
      await updateDoc(doc(db, COLLECTION_NAME, id), { is_approved });
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to update approval status.',
      };
    }
  }

  const current = readLocalMemos();
  writeLocalMemos(current.map((m) => (m.id === id ? { ...m, is_approved } : m)));
  return { ok: true };
}

export async function toggleMemoPinned(
  id: string,
  is_pinned: boolean
): Promise<{ ok: boolean; error?: string }> {
  if (db) {
    try {
      await updateDoc(doc(db, COLLECTION_NAME, id), { is_pinned });
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to update pinned status.',
      };
    }
  }

  const current = readLocalMemos();
  writeLocalMemos(current.map((m) => (m.id === id ? { ...m, is_pinned } : m)));
  return { ok: true };
}

export async function deleteMemo(id: string): Promise<{ ok: boolean; error?: string }> {
  if (db) {
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id));
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to delete memo.',
      };
    }
  }

  const current = readLocalMemos();
  writeLocalMemos(current.filter((m) => m.id !== id));
  return { ok: true };
}

export async function signInAdminWithGoogle(): Promise<{ ok: boolean; error?: string }> {
  if (!auth) {
    return { ok: false, error: 'Firebase Auth is not configured.' };
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({
    prompt: 'select_account',
    login_hint: ALLOWED_ADMIN_EMAIL,
  });

  try {
    const credential = await signInWithPopup(auth, provider);
    const signedEmail = credential.user.email?.toLowerCase() ?? '';
    if (signedEmail !== ALLOWED_ADMIN_EMAIL) {
      await signOut(auth);
      return {
        ok: false,
        error: 'Access denied. This account is not authorized.',
      };
    }
    return { ok: true };
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code: string }).code)
        : '';
    if (code === 'auth/popup-closed-by-user') {
      return { ok: false, error: 'Sign-in popup was closed before completing authentication.' };
    }
    if (code === 'auth/popup-blocked') {
      return {
        ok: false,
        error: 'Popup was blocked by your browser. Allow popups for this site and try again.',
      };
    }
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Google sign-in failed.',
    };
  }
}

export async function signOutAdmin(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export function onAdminAuthChanged(cb: (user: User | null) => void): () => void {
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (user) => {
    if (user && user.email?.toLowerCase() !== ALLOWED_ADMIN_EMAIL) {
      void signOut(auth);
      cb(null);
      return;
    }
    cb(user);
  });
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'JUST NOW';
  if (minutes < 60) return `${minutes}M AGO`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}H AGO`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}D AGO`;
  return new Date(isoDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
}

export type ResumeDataSource = 'firestore' | 'local' | 'default';

function readStoredResume(storageKey: string): ResumeData | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    return normalizeResumeData(JSON.parse(raw));
  } catch {
    return null;
  }
}

function writeStoredResume(storageKey: string, data: ResumeData): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

export function getCachedResumeSnapshot(): ResumeData {
  if (typeof window === 'undefined') {
    return cloneResumeData(DEFAULT_RESUME_DATA);
  }
  const key = db ? LOCAL_RESUME_CACHE_KEY : LOCAL_RESUME_KEY;
  return readStoredResume(key) ?? cloneResumeData(DEFAULT_RESUME_DATA);
}

export async function fetchResume(): Promise<{ data: ResumeData; source: ResumeDataSource }> {
  if (db) {
    try {
      const snap = await getDoc(doc(db, RESUME_COLLECTION, RESUME_DOC_ID));
      if (snap.exists()) {
        const normalized = normalizeResumeData(snap.data());
        writeStoredResume(LOCAL_RESUME_CACHE_KEY, normalized);
        return { data: normalized, source: 'firestore' };
      }
      return { data: cloneResumeData(DEFAULT_RESUME_DATA), source: 'default' };
    } catch {
      const cached = readStoredResume(LOCAL_RESUME_CACHE_KEY);
      if (cached) {
        return { data: cached, source: 'local' };
      }
      return { data: cloneResumeData(DEFAULT_RESUME_DATA), source: 'default' };
    }
  }

  const localResume = readStoredResume(LOCAL_RESUME_KEY);
  if (localResume) {
    return { data: localResume, source: 'local' };
  }
  return { data: cloneResumeData(DEFAULT_RESUME_DATA), source: 'default' };
}

export interface AdminResumeState {
  draft: ResumeData;
  published: ResumeData;
  hasSavedDraft: boolean;
}

export async function fetchAdminResumeState(): Promise<AdminResumeState> {
  const publishedResult = await fetchResume();
  const published = publishedResult.data;

  if (db) {
    try {
      const draftSnap = await getDoc(doc(db, RESUME_COLLECTION, RESUME_DRAFT_DOC_ID));
      if (draftSnap.exists()) {
        const draft = normalizeResumeData(draftSnap.data());
        writeStoredResume(LOCAL_RESUME_DRAFT_KEY, draft);
        return { draft, published, hasSavedDraft: true };
      }
      return { draft: cloneResumeData(published), published, hasSavedDraft: false };
    } catch {
      const cachedDraft = readStoredResume(LOCAL_RESUME_DRAFT_KEY);
      if (cachedDraft) {
        return { draft: cachedDraft, published, hasSavedDraft: true };
      }
      return { draft: cloneResumeData(published), published, hasSavedDraft: false };
    }
  }

  const localDraft = readStoredResume(LOCAL_RESUME_DRAFT_KEY);
  if (localDraft) {
    return { draft: localDraft, published, hasSavedDraft: true };
  }
  return { draft: cloneResumeData(published), published, hasSavedDraft: false };
}

export async function saveResumeDraft(
  payload: ResumeData
): Promise<{ ok: boolean; data?: ResumeData; error?: string }> {
  const normalized = normalizeResumeData({
    ...payload,
    updatedAt: new Date().toISOString(),
  });

  if (db) {
    try {
      await setDoc(doc(db, RESUME_COLLECTION, RESUME_DRAFT_DOC_ID), normalized);
      writeStoredResume(LOCAL_RESUME_DRAFT_KEY, normalized);
      return { ok: true, data: normalized };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to save resume draft.',
      };
    }
  }

  writeStoredResume(LOCAL_RESUME_DRAFT_KEY, normalized);
  return { ok: true, data: normalized };
}

export async function publishResume(
  payload: ResumeData
): Promise<{ ok: boolean; data?: ResumeData; error?: string }> {
  const normalized = normalizeResumeData({
    ...payload,
    updatedAt: new Date().toISOString(),
  });

  if (db) {
    try {
      await Promise.all([
        setDoc(doc(db, RESUME_COLLECTION, RESUME_DOC_ID), normalized),
        setDoc(doc(db, RESUME_COLLECTION, RESUME_DRAFT_DOC_ID), normalized),
      ]);
      writeStoredResume(LOCAL_RESUME_CACHE_KEY, normalized);
      writeStoredResume(LOCAL_RESUME_DRAFT_KEY, normalized);
      return { ok: true, data: normalized };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to publish resume to Firestore.',
      };
    }
  }

  writeStoredResume(LOCAL_RESUME_KEY, normalized);
  writeStoredResume(LOCAL_RESUME_DRAFT_KEY, normalized);
  return { ok: true, data: normalized };
}
