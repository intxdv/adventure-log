import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  getDocs,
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
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';
import type { LogbookMemo } from '../types';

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

const SEED_MEMOS: LogbookMemo[] = [
  {
    id: 'seed-042',
    name: 'Alex Rivera',
    handle: '@alex.design · Studio North',
    message:
      "The 3D compass choreography and Swiss editorial typography feel super intentional. Cleanest developer portfolio I've seen this year — let's collaborate soon!",
    is_approved: true,
    is_pinned: true,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'seed-041',
    name: 'Dzikri Rabbani',
    handle: '@dzikriii24 · Fullstack Dev',
    message:
      'Mantap banget konsep Adventure Log-nya! Dari Preloader sampe Skills transisinya mulus parah. Keep shipping!',
    is_approved: true,
    is_pinned: false,
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'seed-040',
    name: 'Maya Lin',
    handle: '@mayalin · Product Lead',
    message:
      'Love the tactile editorial direction. The pacing across each case study feels like reading a curated field journal.',
    is_approved: true,
    is_pinned: false,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'seed-039',
    name: 'Kevin Pratama',
    handle: '@kvn.dev',
    message:
      'The XHTML Reader case study and live footnotes architecture is super thoughtful engineering.',
    is_approved: true,
    is_pinned: false,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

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
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(SEED_MEMOS));
      return SEED_MEMOS;
    }
    const parsed = JSON.parse(raw) as LogbookMemo[];
    return Array.isArray(parsed) ? parsed : SEED_MEMOS;
  } catch {
    return SEED_MEMOS;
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

export async function signInAdmin(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  if (!auth) {
    return { ok: false, error: 'Firebase Auth is not configured.' };
  }

  try {
    await signInWithEmailAndPassword(auth, email.trim(), password);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to sign in.',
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
  return onAuthStateChanged(auth, cb);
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
