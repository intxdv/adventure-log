import React, { useCallback, useEffect, useState } from 'react';
import {
  deleteMemo,
  fetchAllMemos,
  formatRelativeTime,
  isSupabaseConfigured,
  updateMemoApproval,
} from '../lib/supabase';
import type { LogbookMemo } from '../types';
import './AdminLogbook.css';

type FilterTab = 'pending' | 'approved' | 'all';

const ADMIN_PIN = (import.meta.env.VITE_ADMIN_PIN as string | undefined) || '2026';

export const AdminLogbook: React.FC = () => {
  const [isAuthorized, setIsAuthorized] = useState<boolean>(() => {
    return sessionStorage.getItem('adventure_admin_auth') === '1';
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const [memos, setMemos] = useState<LogbookMemo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>('pending');
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchAllMemos();
      setMemos(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthorized) {
      loadAll();
    }
  }, [isAuthorized, loadAll]);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      sessionStorage.setItem('adventure_admin_auth', '1');
      setIsAuthorized(true);
      setPinError(null);
    } else {
      setPinError('Invalid PIN. Access denied.');
    }
  };

  const handleToggleApprove = async (memo: LogbookMemo) => {
    setActionBusyId(memo.id);
    const res = await updateMemoApproval(memo.id, !memo.is_approved);
    if (res.ok) {
      setMemos((prev) =>
        prev.map((m) => (m.id === memo.id ? { ...m, is_approved: !memo.is_approved } : m))
      );
    }
    setActionBusyId(null);
  };

  const handleDelete = async (id: string) => {
    setActionBusyId(id);
    const res = await deleteMemo(id);
    if (res.ok) {
      setMemos((prev) => prev.filter((m) => m.id !== id));
    }
    setActionBusyId(null);
  };

  const pendingCount = memos.filter((m) => !m.is_approved).length;
  const approvedCount = memos.filter((m) => m.is_approved).length;

  const filteredMemos = memos.filter((m) => {
    if (activeTab === 'pending') return !m.is_approved;
    if (activeTab === 'approved') return m.is_approved;
    return true;
  });

  return (
    <div className="admin-page">
      <div className="admin-container">
        <header className="admin-topbar font-mono">
          <div className="admin-brand">
            <span className="tag-badge">[ ADMIN // POSTBOX CURATION ]</span>
            <span className="admin-storage-pill">
              {isSupabaseConfigured ? '● SUPABASE CONNECTED' : '● LOCAL SANDBOX MODE'}
            </span>
          </div>

          <a href="/" className="admin-back-link">
            ← BACK TO ADVENTURE LOG
          </a>
        </header>

        {!isAuthorized ? (
          <div className="admin-login-card">
            <h1 className="admin-title font-display">
              Postbox <em className="font-serif">Curation.</em>
            </h1>
            <p className="admin-subtitle font-body">
              Enter your curator PIN to review incoming visitor memos.
            </p>
            <form onSubmit={handlePinSubmit} className="admin-login-form">
              <label htmlFor="admin-pin-input" className="sr-only">
                Admin PIN
              </label>
              <input
                id="admin-pin-input"
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter PIN (default: 2026)"
                className="admin-pin-input font-mono"
                autoFocus
              />
              {pinError && <p className="admin-pin-error font-mono">{pinError}</p>}
              <button type="submit" className="admin-login-btn font-mono">
                UNLOCK CURATION ↗
              </button>
            </form>
          </div>
        ) : (
          <main className="admin-workspace">
            <div className="admin-header-row">
              <div>
                <h1 className="admin-title font-display">
                  Incoming <em className="font-serif">Memos.</em>
                </h1>
                <p className="admin-subtitle font-body">
                  Approve notes to pin them onto the public Scrapbook Wall, or remove unwanted
                  entries.
                </p>
              </div>

              <div className="admin-tabs font-mono" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'pending'}
                  className={`admin-tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
                  onClick={() => setActiveTab('pending')}
                >
                  PENDING ({pendingCount})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'approved'}
                  className={`admin-tab-btn ${activeTab === 'approved' ? 'active' : ''}`}
                  onClick={() => setActiveTab('approved')}
                >
                  APPROVED ({approvedCount})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'all'}
                  className={`admin-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                  onClick={() => setActiveTab('all')}
                >
                  ALL ({memos.length})
                </button>
              </div>
            </div>

            {isLoading ? (
              <div className="admin-empty font-mono">LOADING INCOMING MEMOS...</div>
            ) : filteredMemos.length === 0 ? (
              <div className="admin-empty font-mono">
                NO MEMOS IN THIS QUEUE.
              </div>
            ) : (
              <div className="admin-list">
                {filteredMemos.map((memo) => {
                  const isBusy = actionBusyId === memo.id;
                  return (
                    <article key={memo.id} className="admin-memo-row">
                      <div className="admin-memo-meta font-mono">
                        <span
                          className={`admin-status-badge ${
                            memo.is_approved ? 'is-approved' : 'is-pending'
                          }`}
                        >
                          {memo.is_approved ? '✓ PINNED TO WALL' : '⏳ PENDING REVIEW'}
                        </span>
                        <span className="admin-memo-date">
                          {formatRelativeTime(memo.created_at)}
                        </span>
                      </div>

                      <p className="admin-memo-message font-serif">“{memo.message}”</p>

                      <div className="admin-memo-footer">
                        <div className="admin-memo-author font-mono">
                          <strong>{memo.name}</strong>
                          {memo.handle && <span> · {memo.handle}</span>}
                        </div>

                        <div className="admin-memo-actions font-mono">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleApprove(memo)}
                            className={`admin-action-btn ${
                              memo.is_approved ? 'btn-hide' : 'btn-approve'
                            }`}
                          >
                            {memo.is_approved ? 'HIDE FROM WALL' : '✓ PIN TO WALL'}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(memo.id)}
                            className="admin-action-btn btn-delete"
                          >
                            DELETE
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </main>
        )}
      </div>
    </div>
  );
};

export default AdminLogbook;
