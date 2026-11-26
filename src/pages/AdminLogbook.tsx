import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  deleteMemo,
  fetchAllMemos,
  formatRelativeTime,
  isFirebaseConfigured,
  onAdminAuthChanged,
  signInAdmin,
  signOutAdmin,
  toggleMemoPinned,
  updateMemoApproval,
} from '../lib/firebase';
import type { LogbookMemo } from '../types';
import { ResumeEditor } from '../components/admin/ResumeEditor';
import './AdminLogbook.css';

type FilterTab = 'pending' | 'approved' | 'all';
type AdminModule = 'logbook' | 'resume';

const ADMIN_PIN = (import.meta.env.VITE_ADMIN_PIN as string | undefined) || (import.meta.env.DEV ? '123157' : '');
const SESSION_AUTH_KEY = 'adventure_admin_auth';

export const AdminLogbook: React.FC = () => {
  const [activeModule, setActiveModule] = useState<AdminModule>(() => {
    if (typeof window === 'undefined') return 'logbook';
    const tab = new URLSearchParams(window.location.search).get('tab');
    return tab === 'resume' ? 'resume' : 'logbook';
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarHidden, setIsSidebarHidden] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState<boolean>(() => {
    if (isFirebaseConfigured) return false;
    return sessionStorage.getItem(SESSION_AUTH_KEY) === '1';
  });
  const [authChecking, setAuthChecking] = useState<boolean>(isFirebaseConfigured);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  // Firebase Email/Password auth form state
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  // Local sandbox PIN auth form state
  const [pinInput, setPinInput] = useState('');

  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Curation workspace state
  const [memos, setMemos] = useState<LogbookMemo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      return;
    }

    const unsubscribe = onAdminAuthChanged((user) => {
      setIsAuthorized(Boolean(user));
      setAdminEmail(user?.email ?? null);
      setAuthChecking(false);
    });

    return () => unsubscribe();
  }, []);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchAllMemos();
      setMemos(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load dispatches.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthorized) {
      loadAll();
    } else {
      setMemos([]);
    }
  }, [isAuthorized, loadAll]);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      sessionStorage.setItem(SESSION_AUTH_KEY, '1');
      setIsAuthorized(true);
      setAuthError(null);
      setPinInput('');
    } else {
      setAuthError('Invalid curator PIN. Access denied.');
    }
  };

  const handleFirebaseSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput) {
      setAuthError('Email and password are required.');
      return;
    }

    setIsSigningIn(true);
    setAuthError(null);
    const res = await signInAdmin(emailInput, passwordInput);
    if (!res.ok) {
      setAuthError(res.error || 'Authentication failed.');
    } else {
      setPasswordInput('');
    }
    setIsSigningIn(false);
  };

  const handleSignOut = async () => {
    setActionError(null);
    setConfirmDeleteId(null);
    if (isFirebaseConfigured) {
      await signOutAdmin();
    } else {
      sessionStorage.removeItem(SESSION_AUTH_KEY);
      setIsAuthorized(false);
    }
  };

  const handleModuleChange = (module: AdminModule) => {
    setActiveModule(module);
    setIsMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (module === 'resume') {
        url.searchParams.set('tab', 'resume');
      } else {
        url.searchParams.delete('tab');
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleToggleApprove = async (memo: LogbookMemo) => {
    setActionBusyId(memo.id);
    setActionError(null);
    const nextApproved = !memo.is_approved;
    const res = await updateMemoApproval(memo.id, nextApproved);
    if (res.ok) {
      setMemos((prev) =>
        prev.map((m) => (m.id === memo.id ? { ...m, is_approved: nextApproved } : m))
      );
    } else {
      setActionError(res.error || 'Could not update approval status.');
    }
    setActionBusyId(null);
  };

  const handleTogglePinned = async (memo: LogbookMemo) => {
    setActionBusyId(memo.id);
    setActionError(null);
    const nextPinned = !memo.is_pinned;
    const res = await toggleMemoPinned(memo.id, nextPinned);
    if (res.ok) {
      setMemos((prev) =>
        prev.map((m) => (m.id === memo.id ? { ...m, is_pinned: nextPinned } : m))
      );
    } else {
      setActionError(res.error || 'Could not update pinned status.');
    }
    setActionBusyId(null);
  };

  const handleConfirmDelete = async (id: string) => {
    setActionBusyId(id);
    setActionError(null);
    const res = await deleteMemo(id);
    if (res.ok) {
      setMemos((prev) => prev.filter((m) => m.id !== id));
      setConfirmDeleteId(null);
    } else {
      setActionError(res.error || 'Could not delete dispatch.');
    }
    setActionBusyId(null);
  };

  const pendingCount = useMemo(() => memos.filter((m) => !m.is_approved).length, [memos]);
  const approvedCount = useMemo(() => memos.filter((m) => m.is_approved).length, [memos]);
  const pinnedCount = useMemo(
    () => memos.filter((m) => m.is_approved && m.is_pinned).length,
    [memos]
  );

  const filteredMemos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return memos
      .filter((m) => {
        if (activeTab === 'pending') return !m.is_approved;
        if (activeTab === 'approved') return m.is_approved;
        return true;
      })
      .filter((m) => {
        if (!query) return true;
        return (
          m.name.toLowerCase().includes(query) ||
          (m.handle ? m.handle.toLowerCase().includes(query) : false) ||
          m.message.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const pinDiff = (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0);
        if (pinDiff !== 0) return pinDiff;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [memos, activeTab, searchQuery]);

  if (authChecking || !isAuthorized) {
    return (
      <div className="admin-page">
        <div className="admin-container">
          <header className="admin-topbar font-mono">
            <div className="admin-brand">
              <span className="tag-badge">[ ADMIN // CURATOR CONSOLE ]</span>
            </div>
            <div className="admin-topbar-actions">
              <a href="/" className="admin-back-link">
                ← BACK TO LOG
              </a>
            </div>
          </header>

          {authChecking ? (
            <div className="admin-empty font-mono">VERIFYING CURATOR SESSION...</div>
          ) : (
            <section className="admin-login-card" aria-labelledby="admin-login-heading">
              <span className="admin-eyebrow font-mono">
                {isFirebaseConfigured ? '00 / FIREBASE AUTH GATE' : '00 / SANDBOX PIN GATE'}
              </span>
              <h1 id="admin-login-heading" className="admin-title font-display">
                Postbox <em className="font-serif">Curation.</em>
              </h1>
              <p className="admin-subtitle font-body">
                {isFirebaseConfigured
                  ? 'Sign in with your curator credentials to review dispatches and edit your resume.'
                  : 'Enter your local curator PIN to access the admin console.'}
              </p>

              {isFirebaseConfigured ? (
                <form onSubmit={handleFirebaseSignIn} className="admin-login-form">
                  <div className="admin-field">
                    <label htmlFor="admin-email-input" className="admin-field-label font-mono">
                      CURATOR EMAIL
                    </label>
                    <input
                      id="admin-email-input"
                      type="email"
                      autoComplete="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="curator@adventure-log.dev"
                      className="admin-input font-mono"
                      autoFocus
                    />
                  </div>

                  <div className="admin-field">
                    <label htmlFor="admin-password-input" className="admin-field-label font-mono">
                      PASSWORD
                    </label>
                    <input
                      id="admin-password-input"
                      type="password"
                      autoComplete="current-password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter password"
                      className="admin-input font-mono"
                    />
                  </div>

                  {authError && (
                    <p className="admin-auth-error font-mono" role="alert">
                      {authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSigningIn}
                    className="admin-login-btn font-mono"
                  >
                    {isSigningIn ? 'AUTHENTICATING...' : 'SIGN IN TO CONSOLE ↗'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handlePinSubmit} className="admin-login-form">
                  <div className="admin-field">
                    <label htmlFor="admin-pin-input" className="admin-field-label font-mono">
                      CURATOR PIN
                    </label>
                    <input
                      id="admin-pin-input"
                      type="password"
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder="Enter curator PIN"
                      className="admin-input font-mono"
                      autoFocus
                    />
                  </div>

                  {authError && (
                    <p className="admin-auth-error font-mono" role="alert">
                      {authError}
                    </p>
                  )}

                  <button type="submit" className="admin-login-btn font-mono">
                    UNLOCK CURATION ↗
                  </button>
                </form>
              )}
            </section>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`admin-shell ${isSidebarHidden ? 'is-sidebar-hidden' : ''}`}>
      {/* Left Sidebar Navigation */}
      <aside className="admin-sidebar font-mono" aria-label="Admin sidebar navigation">
        <div className="admin-sidebar-top">
          <div className="admin-sidebar-brand">
            <img
              src="/logo/Logo SVG/Logo-text-deep-ink.svg"
              alt="Selvagant"
              className="admin-sidebar-logo"
              width={134}
              height={20}
            />
            <button
              type="button"
              className="admin-hide-sidebar-btn"
              onClick={() => setIsSidebarHidden(true)}
              aria-label="Hide sidebar"
              title="Hide sidebar"
            >
              «
            </button>
            <button
              type="button"
              className="admin-mobile-menu-btn"
              aria-expanded={isMobileMenuOpen}
              aria-controls="admin-sidebar-drawer"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              {isMobileMenuOpen ? 'CLOSE' : 'MENU'}
            </button>
          </div>
        </div>

        <div
          id="admin-sidebar-drawer"
          className={`admin-sidebar-drawer ${isMobileMenuOpen ? 'is-open' : ''}`}
        >
          <div className="admin-sidebar-upper">
            <a href="/" className="admin-back-link">
              ← BACK TO LOG
            </a>

            <nav className="admin-sidebar-nav" aria-label="Admin modules">
              <span className="admin-sidebar-section-label">WORKSPACE</span>
              <button
                type="button"
                className={`admin-module-btn ${activeModule === 'logbook' ? 'active' : ''}`}
                aria-current={activeModule === 'logbook' ? 'page' : undefined}
                onClick={() => handleModuleChange('logbook')}
              >
                <span>01 // POSTBOX CURATION</span>
                {pendingCount > 0 && <span className="admin-module-badge">{pendingCount}</span>}
              </button>
              <button
                type="button"
                className={`admin-module-btn ${activeModule === 'resume' ? 'active' : ''}`}
                aria-current={activeModule === 'resume' ? 'page' : undefined}
                onClick={() => handleModuleChange('resume')}
              >
                <span>02 // RESUME EDITOR</span>
              </button>
            </nav>
          </div>

          <div className="admin-sidebar-footer">
            {adminEmail && <span className="admin-user-pill">{adminEmail}</span>}
            <button type="button" onClick={handleSignOut} className="admin-signout-btn">
              {isFirebaseConfigured ? 'SIGN OUT' : 'LOCK CONSOLE'}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <div className="admin-main-inner">
          {isSidebarHidden && (
            <button
              type="button"
              className="admin-show-sidebar-btn font-mono"
              onClick={() => setIsSidebarHidden(false)}
              aria-label="Show sidebar"
            >
              <img
                src="/logo/Logo SVG/Logo-deep-ink.svg"
                alt=""
                aria-hidden="true"
                className="admin-show-sidebar-icon"
                width={20}
                height={12}
              />
              <span>» SHOW SIDEBAR</span>
            </button>
          )}
          {activeModule === 'resume' ? (
            <ResumeEditor />
          ) : (
            <>
              <div className="admin-header-row">
                <div>
                  <span className="admin-eyebrow font-mono">DISPATCH MODERATION</span>
                  <h1 className="admin-title font-display">
                    Incoming <em className="font-serif">Dispatches.</em>
                  </h1>
                  <p className="admin-subtitle font-body">
                    Approve notes for the public Scrapbook Wall, star standout dispatches to pin
                    them to the top, or prune unwanted entries.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={loadAll}
                  disabled={isLoading}
                  className="admin-refresh-btn font-mono"
                >
                  {isLoading ? 'SYNCING...' : '↻ REFRESH QUEUE'}
                </button>
              </div>

            {/* Summary Telemetry Strip */}
            <section className="admin-telemetry-strip" aria-label="Logbook telemetry summary">
              <div className="admin-telemetry-cell">
                <span className="admin-telemetry-label font-mono">PENDING REVIEW</span>
                <strong className="admin-telemetry-value font-display">{pendingCount}</strong>
              </div>
              <div className="admin-telemetry-cell">
                <span className="admin-telemetry-label font-mono">APPROVED / PINNED</span>
                <strong className="admin-telemetry-value font-display">
                  {approvedCount}
                  <span className="admin-telemetry-sub font-mono"> / {pinnedCount} ★</span>
                </strong>
              </div>
              <div className="admin-telemetry-cell">
                <span className="admin-telemetry-label font-mono">TOTAL NOTES</span>
                <strong className="admin-telemetry-value font-display">{memos.length}</strong>
              </div>
            </section>

            {/* Search & Filter Controls */}
            <div className="admin-controls-bar">
              <div className="admin-search-wrap">
                <label htmlFor="admin-search-input" className="sr-only">
                  Search dispatches by author, handle, or message
                </label>
                <input
                  id="admin-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search author, @handle, or note..."
                  className="admin-search-input font-mono"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="admin-search-clear font-mono"
                    aria-label="Clear search"
                  >
                    CLEAR
                  </button>
                )}
              </div>

              <div className="admin-tabs font-mono" role="tablist" aria-label="Filter dispatches">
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

            {(loadError || actionError) && (
              <div className="admin-error-banner font-mono" role="alert">
                {loadError || actionError}
              </div>
            )}

            {isLoading ? (
              <div className="admin-empty font-mono">LOADING INCOMING DISPATCHES...</div>
            ) : filteredMemos.length === 0 ? (
              <div className="admin-empty font-mono">
                {searchQuery.trim()
                  ? 'NO DISPATCHES MATCH YOUR SEARCH.'
                  : 'NO DISPATCHES IN THIS QUEUE.'}
              </div>
            ) : (
              <div className="admin-list">
                {filteredMemos.map((memo) => {
                  const isBusy = actionBusyId === memo.id;
                  const isConfirmingDelete = confirmDeleteId === memo.id;
                  const isPinned = Boolean(memo.is_pinned);

                  return (
                    <article
                      key={memo.id}
                      className={`admin-memo-row ${isPinned ? 'is-pinned' : ''}`}
                    >
                      <div className="admin-memo-meta font-mono">
                        <div className="admin-memo-badges">
                          <span
                            className={`admin-status-badge ${
                              memo.is_approved ? 'is-approved' : 'is-pending'
                            }`}
                          >
                            {memo.is_approved ? '✓ APPROVED' : '⏳ PENDING REVIEW'}
                          </span>
                          {isPinned && (
                            <span className="admin-pin-badge">★ PINNED TO TOP</span>
                          )}
                        </div>
                        <span className="admin-memo-date">
                          {formatRelativeTime(memo.created_at)}
                        </span>
                      </div>

                      <p className="admin-memo-message font-serif">“{memo.message}”</p>

                      <div className="admin-memo-footer">
                        <div className="admin-memo-author font-mono">
                          <strong>{memo.name}</strong>
                          {memo.handle && (
                            <span className="admin-memo-handle"> · {memo.handle}</span>
                          )}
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
                            {memo.is_approved ? 'HIDE FROM WALL' : '✓ APPROVE'}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            aria-pressed={isPinned}
                            onClick={() => handleTogglePinned(memo)}
                            className={`admin-action-btn btn-pin ${isPinned ? 'is-active' : ''}`}
                          >
                            {isPinned ? '★ PINNED' : '☆ PIN TO TOP'}
                          </button>

                          {isConfirmingDelete ? (
                            <div className="admin-delete-confirm">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleConfirmDelete(memo.id)}
                                className="admin-action-btn btn-delete-confirm"
                              >
                                {isBusy ? 'DELETING...' : 'CONFIRM DELETE'}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(null)}
                                className="admin-action-btn btn-cancel"
                              >
                                CANCEL
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(memo.id)}
                              className="admin-action-btn btn-delete"
                            >
                              DELETE
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminLogbook;
