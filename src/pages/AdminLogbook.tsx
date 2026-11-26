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
import { useCursorMode } from '../lib/cursorMode';
import type { LogbookMemo } from '../types';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from '../components/ui/Sidebar';
import { ResumeEditor } from '../components/admin/ResumeEditor';
import './AdminLogbook.css';

type FilterTab = 'pending' | 'approved' | 'all';
type AdminModule = 'logbook' | 'resume';

const SidebarBrandHeader: React.FC = () => {
  const { state, isMobile, toggleSidebar } = useSidebar();
  const isIconMode = !isMobile && state === 'collapsed';

  return (
    <SidebarHeader>
      <div className="admin-sb-brand-row">
        {isIconMode ? (
          <button
            type="button"
            onClick={toggleSidebar}
            className="admin-sb-emblem-btn"
            aria-label="Expand sidebar"
            title="Expand sidebar (Ctrl+B)"
          >
            <img
              src="/logo/Logo SVG/Logo-deep-ink.svg"
              alt="Selvagant"
              className="admin-sb-logo-icon"
              width={24}
              height={14}
            />
          </button>
        ) : (
          <>
            <img
              src="/logo/Logo SVG/Logo-text-deep-ink.svg"
              alt="Selvagant"
              className="admin-sb-logo-full"
              width={134}
              height={20}
            />
            <SidebarTrigger />
          </>
        )}
      </div>
    </SidebarHeader>
  );
};

const ADMIN_PIN = (import.meta.env.VITE_ADMIN_PIN as string | undefined) || (import.meta.env.DEV ? '123157' : '');
const SESSION_AUTH_KEY = 'adventure_admin_auth';

export const AdminLogbook: React.FC = () => {
  const [cursorMode, updateCursorMode] = useCursorMode();
  const [activeModule, setActiveModule] = useState<AdminModule>(() => {
    if (typeof window === 'undefined') return 'logbook';
    const tab = new URLSearchParams(window.location.search).get('tab');
    return tab === 'resume' ? 'resume' : 'logbook';
  });
  const [isAuthorized, setIsAuthorized] = useState<boolean>(() => {
    if (isFirebaseConfigured) return false;
    return sessionStorage.getItem(SESSION_AUTH_KEY) === '1';
  });
  const [authChecking, setAuthChecking] = useState<boolean>(isFirebaseConfigured);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [headerActionsEl, setHeaderActionsEl] = useState<HTMLDivElement | null>(null);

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
    <SidebarProvider>
      <Sidebar collapsible="icon" aria-label="Admin sidebar navigation">
        <SidebarBrandHeader />

        <SidebarContent>
          {/* Top Navigation: Back to Public Portfolio */}
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton href="/" tooltip="Back to Adventure Log">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="19" y1="12" x2="5" y2="12" />
                      <polyline points="12 19 5 12 12 5" />
                    </svg>
                    <span className="sb-btn-label">BACK TO LOG</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Workspace Modules */}
          <SidebarGroup>
            <SidebarGroupLabel>WORKSPACE</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={activeModule === 'logbook'}
                    aria-current={activeModule === 'logbook' ? 'page' : undefined}
                    tooltip="Postbox Curation"
                    onClick={() => handleModuleChange('logbook')}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
                      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
                    </svg>
                    <span className="sb-btn-label">POSTBOX CURATION</span>
                    {pendingCount > 0 && <SidebarMenuBadge>{pendingCount}</SidebarMenuBadge>}
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={activeModule === 'resume'}
                    aria-current={activeModule === 'resume' ? 'page' : undefined}
                    tooltip="Resume Editor"
                    onClick={() => handleModuleChange('resume')}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                    <span className="sb-btn-label">RESUME EDITOR</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        {/* Footer: User Info & Sign Out */}
        <SidebarFooter>
          {adminEmail && (
            <div className="admin-sb-user font-mono" title={`Taki · ${adminEmail}`}>
              <img
                src="/images/taki-portrait.webp"
                alt="Taki"
                className="admin-sb-avatar-img"
                width={32}
                height={32}
              />
              <div className="admin-sb-user-meta sb-hide-on-collapse">
                <strong>Taki</strong>
                <span>{adminEmail}</span>
              </div>
            </div>
          )}

          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() =>
                  updateCursorMode(cursorMode === 'tactical' ? 'default' : 'tactical')
                }
                tooltip={
                  cursorMode === 'tactical'
                    ? 'Cursor: Tactical (Switch to Default)'
                    : 'Cursor: Default (Switch to Tactical)'
                }
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="2" />
                  <line x1="12" y1="2" x2="12" y2="5" />
                  <line x1="12" y1="19" x2="12" y2="22" />
                  <line x1="2" y1="12" x2="5" y2="12" />
                  <line x1="19" y1="12" x2="22" y2="12" />
                </svg>
                <span className="sb-btn-label">
                  CURSOR: {cursorMode === 'tactical' ? 'TACTICAL' : 'DEFAULT'}
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={handleSignOut}
                tooltip={isFirebaseConfigured ? 'Sign Out' : 'Lock Console'}
                className="admin-sb-signout"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span className="sb-btn-label">
                  {isFirebaseConfigured ? 'SIGN OUT' : 'LOCK CONSOLE'}
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header
          className={`admin-inset-header ${
            activeModule === 'resume' ? 'is-resume-mode' : 'admin-mobile-only-header'
          } font-mono`}
        >
          <div className="admin-inset-header-left">
            <SidebarTrigger />
            <span className="admin-inset-sep" aria-hidden="true" />
            <span className="admin-inset-crumb">
              {activeModule === 'resume' ? '02 // RESUME EDITOR' : '01 // POSTBOX CURATION'}
            </span>
          </div>
          <div ref={setHeaderActionsEl} className="admin-inset-header-right" />
        </header>

        <main className="admin-main">
          <div className={`admin-main-inner ${activeModule === 'resume' ? 'is-wide' : ''}`}>
            {activeModule === 'resume' ? (
            <ResumeEditor headerActionsContainer={headerActionsEl} />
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
      </SidebarInset>
    </SidebarProvider>
  );
};

export default AdminLogbook;
