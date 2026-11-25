import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { LogbookMemo } from '../types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!)
  : null;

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
  if (supabase) {
    const { data, error } = await supabase
      .from('dispatches')
      .select('*')
      .eq('is_approved', true)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }
    return (data as LogbookMemo[]) ?? [];
  }

  return readLocalMemos()
    .filter((m) => m.is_approved)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function fetchAllMemos(): Promise<LogbookMemo[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('dispatches')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }
    return (data as LogbookMemo[]) ?? [];
  }

  return readLocalMemos().sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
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

  if (supabase) {
    const { error } = await supabase.from('dispatches').insert([
      {
        name: cleanName,
        handle: cleanHandle,
        message: cleanMessage,
        is_approved: false,
      },
    ]);

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }

  const current = readLocalMemos();
  const newMemo: LogbookMemo = {
    id: `local-${Date.now()}`,
    name: cleanName,
    handle: cleanHandle,
    message: cleanMessage,
    is_approved: false,
    is_pinned: false,
    created_at: new Date().toISOString(),
  };
  writeLocalMemos([newMemo, ...current]);
  return { ok: true };
}

export async function updateMemoApproval(
  id: string,
  is_approved: boolean
): Promise<{ ok: boolean; error?: string }> {
  if (supabase) {
    const { error } = await supabase
      .from('dispatches')
      .update({ is_approved })
      .eq('id', id);

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }

  const current = readLocalMemos();
  writeLocalMemos(current.map((m) => (m.id === id ? { ...m, is_approved } : m)));
  return { ok: true };
}

export async function deleteMemo(id: string): Promise<{ ok: boolean; error?: string }> {
  if (supabase) {
    const { error } = await supabase.from('dispatches').delete().eq('id', id);
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }

  const current = readLocalMemos();
  writeLocalMemos(current.filter((m) => m.id !== id));
  return { ok: true };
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
