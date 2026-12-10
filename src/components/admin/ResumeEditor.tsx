import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DEFAULT_RESUME_DATA,
  cloneResumeData,
  createEmptyResumeEntry,
  createEmptySkillGroup,
  createEmptySpecItem,
  normalizeResumeData,
  resolveResumePdfFileName,
} from '../../data/resume';
import {
  fetchAdminResumeState,
  publishResume,
  saveResumeDraft,
} from '../../lib/firebase';
import type { ResumeData, ResumeEntry, ResumeSkillGroup, ResumeSpecItem } from '../../types';
import { ResumeModal } from '../ResumeModal';
import { LiveSplitPreview } from './LiveSplitPreview';
import { PdfPreviewModal } from './PdfPreviewModal';
import './ResumeEditor.css';

type EditorSectionId =
  | 'header'
  | 'summary'
  | 'education'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'links';

type EntryListKey = 'education' | 'experience' | 'projects';

interface SectionMeta {
  id: EditorSectionId;
  index: string;
  label: string;
}

const SECTION_META: SectionMeta[] = [
  { id: 'header', index: '00', label: 'HEADER' },
  { id: 'summary', index: '01', label: 'SUMMARY' },
  { id: 'education', index: '02', label: 'EDUCATION' },
  { id: 'experience', index: '03', label: 'EXPERIENCE' },
  { id: 'projects', index: '04', label: 'PROJECTS' },
  { id: 'skills', index: '05', label: 'SKILLS' },
  { id: 'links', index: '06', label: 'LINKS' },
];

function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  return next;
}

function serializeComparable(data: ResumeData): string {
  const { updatedAt: _ignored, ...rest } = data;
  return JSON.stringify(rest);
}

interface EntrySectionEditorProps {
  sectionId: string;
  sectionTitle: string;
  sectionCode: string;
  addLabel: string;
  titleLabel: string;
  locationLabel: string;
  subtitleLabel: string;
  periodLabel: string;
  entries: ResumeEntry[];
  prefix: string;
  onChange: (next: ResumeEntry[]) => void;
}

const EntrySectionEditor: React.FC<EntrySectionEditorProps> = ({
  sectionId,
  sectionTitle,
  sectionCode,
  addLabel,
  titleLabel,
  locationLabel,
  subtitleLabel,
  periodLabel,
  entries,
  prefix,
  onChange,
}) => {
  const updateEntry = (index: number, patch: Partial<ResumeEntry>) => {
    onChange(entries.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const updateBullet = (entryIndex: number, bulletIndex: number, value: string) => {
    const target = entries[entryIndex];
    if (!target) return;
    const nextBullets = target.bullets.map((b, i) => (i === bulletIndex ? value : b));
    updateEntry(entryIndex, { bullets: nextBullets });
  };

  const addBullet = (entryIndex: number) => {
    const target = entries[entryIndex];
    if (!target) return;
    updateEntry(entryIndex, { bullets: [...target.bullets, ''] });
  };

  const removeBullet = (entryIndex: number, bulletIndex: number) => {
    const target = entries[entryIndex];
    if (!target) return;
    updateEntry(entryIndex, {
      bullets: target.bullets.filter((_, i) => i !== bulletIndex),
    });
  };

  const moveBullet = (entryIndex: number, bulletIndex: number, direction: -1 | 1) => {
    const target = entries[entryIndex];
    if (!target) return;
    updateEntry(entryIndex, {
      bullets: moveItem(target.bullets, bulletIndex, direction),
    });
  };

  return (
    <section id={sectionId} className="re-panel" aria-label={sectionTitle}>
      <div className="re-panel-head">
        <div>
          <span className="re-section-code font-mono">{sectionCode}</span>
          <h2 className="re-panel-title font-display">{sectionTitle}</h2>
        </div>
        <button
          type="button"
          className="re-btn re-btn-outline font-mono"
          onClick={() => onChange([...entries, createEmptyResumeEntry(prefix)])}
        >
          + {addLabel}
        </button>
      </div>

      {entries.length === 0 ? (
        <div className="re-empty font-mono">
          NO ENTRIES YET. CLICK &ldquo;+ {addLabel}&rdquo; TO ADD ONE.
        </div>
      ) : (
        <div className="re-cards-stack">
          {entries.map((entry, idx) => (
            <article key={entry.id} className="re-entry-card">
              <div className="re-entry-head font-mono">
                <span className="re-entry-index">
                  #{String(idx + 1).padStart(2, '0')} {entry.title.trim() ? `— ${entry.title}` : ''}
                </span>
                <div className="re-entry-controls">
                  <button
                    type="button"
                    className="re-icon-btn"
                    disabled={idx === 0}
                    onClick={() => onChange(moveItem(entries, idx, -1))}
                    title="Move entry up"
                    aria-label={`Move ${entry.title || 'entry'} up`}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="re-icon-btn"
                    disabled={idx === entries.length - 1}
                    onClick={() => onChange(moveItem(entries, idx, 1))}
                    title="Move entry down"
                    aria-label={`Move ${entry.title || 'entry'} down`}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="re-icon-btn is-danger"
                    onClick={() => onChange(entries.filter((_, i) => i !== idx))}
                    title="Remove entry"
                    aria-label={`Remove ${entry.title || 'entry'}`}
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="re-grid-2">
                <div className="re-field">
                  <label className="re-label font-mono">{titleLabel}</label>
                  <input
                    type="text"
                    className="re-input"
                    value={entry.title}
                    onChange={(e) => updateEntry(idx, { title: e.target.value })}
                    placeholder="Organization or project name"
                  />
                </div>
                <div className="re-field">
                  <label className="re-label font-mono">{locationLabel}</label>
                  <input
                    type="text"
                    className="re-input"
                    value={entry.location}
                    onChange={(e) => updateEntry(idx, { location: e.target.value })}
                    placeholder="Semarang, Indonesia / Remote"
                  />
                </div>
                <div className="re-field">
                  <label className="re-label font-mono">{subtitleLabel}</label>
                  <input
                    type="text"
                    className="re-input"
                    value={entry.subtitle}
                    onChange={(e) => updateEntry(idx, { subtitle: e.target.value })}
                    placeholder="Role, degree, or platform"
                  />
                </div>
                <div className="re-field">
                  <label className="re-label font-mono">{periodLabel}</label>
                  <input
                    type="text"
                    className="re-input"
                    value={entry.period}
                    onChange={(e) => updateEntry(idx, { period: e.target.value })}
                    placeholder="Jan – May 2026"
                  />
                </div>
              </div>

              <div className="re-bullets-block">
                <div className="re-bullets-head">
                  <span className="re-label font-mono">HIGHLIGHTS / BULLET POINTS</span>
                  <button
                    type="button"
                    className="re-btn re-btn-ghost font-mono"
                    onClick={() => addBullet(idx)}
                  >
                    + ADD BULLET
                  </button>
                </div>

                {entry.bullets.length === 0 ? (
                  <p className="re-hint font-mono">No bullets added for this entry.</p>
                ) : (
                  <div className="re-bullets-list">
                    {entry.bullets.map((bullet, bIdx) => (
                      <div key={bIdx} className="re-bullet-row">
                        <span className="re-bullet-num font-mono">{bIdx + 1}.</span>
                        <textarea
                          rows={3}
                          className="re-textarea is-compact"
                          value={bullet}
                          onChange={(e) => updateBullet(idx, bIdx, e.target.value)}
                          placeholder="Describe impact, architecture, or measurable result..."
                        />
                        <div className="re-bullet-actions font-mono">
                          <button
                            type="button"
                            className="re-icon-btn"
                            disabled={bIdx === 0}
                            onClick={() => moveBullet(idx, bIdx, -1)}
                            title="Move bullet up"
                            aria-label="Move bullet up"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="re-icon-btn"
                            disabled={bIdx === entry.bullets.length - 1}
                            onClick={() => moveBullet(idx, bIdx, 1)}
                            title="Move bullet down"
                            aria-label="Move bullet down"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            className="re-icon-btn is-danger"
                            onClick={() => removeBullet(idx, bIdx)}
                            title="Delete bullet"
                            aria-label="Delete bullet"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export interface ResumeEditorProps {
  headerActionsContainer?: HTMLElement | null;
}

export const ResumeEditor: React.FC<ResumeEditorProps> = ({
  headerActionsContainer = null,
}) => {
  const [draft, setDraft] = useState<ResumeData>(() => cloneResumeData(DEFAULT_RESUME_DATA));
  const [savedDraftSnapshot, setSavedDraftSnapshot] = useState<ResumeData>(() =>
    cloneResumeData(DEFAULT_RESUME_DATA)
  );
  const [publishedSnapshot, setPublishedSnapshot] = useState<ResumeData>(() =>
    cloneResumeData(DEFAULT_RESUME_DATA)
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [activeSection, setActiveSection] = useState<EditorSectionId>('header');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [isHeaderMenuOpen, setIsHeaderMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const headerMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminResumeState().then((state) => {
      if (cancelled) return;
      setDraft(cloneResumeData(state.draft));
      setSavedDraftSnapshot(cloneResumeData(state.draft));
      setPublishedSnapshot(cloneResumeData(state.published));
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const isDraftDirty = useMemo(
    () => serializeComparable(draft) !== serializeComparable(savedDraftSnapshot),
    [draft, savedDraftSnapshot]
  );

  const hasUnpublishedChanges = useMemo(
    () => serializeComparable(draft) !== serializeComparable(publishedSnapshot),
    [draft, publishedSnapshot]
  );

  useEffect(() => {
    if (!isDraftDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDraftDirty]);

  // Tactical ScrollSpy for right-rail dot progress navigation
  useEffect(() => {
    if (isLoading) return;
    let rafId: number | null = null;

    const updateActiveSection = () => {
      rafId = null;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0 && window.scrollY >= docHeight - 40) {
        setActiveSection('links');
        return;
      }

      const threshold = window.innerHeight * 0.32;
      let current: EditorSectionId = 'header';
      for (const sec of SECTION_META) {
        const el = document.getElementById(`re-sec-${sec.id}`);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = sec.id;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isLoading]);

  const scrollToSection = (id: EditorSectionId) => {
    setActiveSection(id);
    const el = document.getElementById(`re-sec-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSaveDraft = useCallback(async () => {
    if (!draft.headline.trim()) {
      setStatusMessage({ type: 'error', text: 'Headline cannot be empty.' });
      scrollToSection('header');
      return;
    }

    setIsSavingDraft(true);
    setStatusMessage(null);
    const res = await saveResumeDraft(draft);
    if (res.ok && res.data) {
      setDraft(cloneResumeData(res.data));
      setSavedDraftSnapshot(cloneResumeData(res.data));
      setConfirmReset(false);
      setStatusMessage({
        type: 'success',
        text: 'Draft saved privately. Click PUBLISH when ready to update the live site and downloadable PDF.',
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: res.error || 'Failed to save draft.',
      });
    }
    setIsSavingDraft(false);
  }, [draft]);

  const handlePublish = useCallback(async () => {
    if (!draft.headline.trim()) {
      setStatusMessage({ type: 'error', text: 'Headline cannot be empty.' });
      scrollToSection('header');
      return;
    }

    setIsPublishing(true);
    setStatusMessage(null);
    const res = await publishResume(draft);
    if (res.ok && res.data) {
      setDraft(cloneResumeData(res.data));
      setSavedDraftSnapshot(cloneResumeData(res.data));
      setPublishedSnapshot(cloneResumeData(res.data));
      setConfirmReset(false);
      setStatusMessage({
        type: 'success',
        text: 'Published live! Public Resume modal and downloadable PDF are now updated.',
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: res.error || 'Failed to publish resume.',
      });
    }
    setIsPublishing(false);
  }, [draft]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!isSavingDraft && !isPublishing && !isLoading) {
          handleSaveDraft();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSaveDraft, isSavingDraft, isPublishing, isLoading]);

  const handleResetUnsaved = () => {
    setDraft(cloneResumeData(savedDraftSnapshot));
    setConfirmReset(false);
    setStatusMessage({
      type: 'success',
      text: 'Unsaved edits discarded. Reverted to your last saved draft.',
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `adventure-log-resume-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const normalized = normalizeResumeData(parsed);
      setDraft(normalized);
      setStatusMessage({
        type: 'success',
        text: `Imported "${file.name}" into editor. Preview, Save Draft, or Publish when ready.`,
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Invalid JSON file. Please upload a valid exported resume JSON.',
      });
    }
  };

  const updateSpecItem = (index: number, patch: Partial<ResumeSpecItem>) => {
    setDraft((prev) => ({
      ...prev,
      specStrip: prev.specStrip.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const updateEntrySection = (key: EntryListKey, next: ResumeEntry[]) => {
    setDraft((prev) => ({ ...prev, [key]: next }));
  };

  const updateSkillGroup = (index: number, patch: Partial<ResumeSkillGroup>) => {
    setDraft((prev) => ({
      ...prev,
      skills: prev.skills.map((group, i) => (i === index ? { ...group, ...patch } : group)),
    }));
  };

  const activeIndex = Math.max(
    0,
    SECTION_META.findIndex((s) => s.id === activeSection)
  );
  const activeMeta = SECTION_META[activeIndex] ?? SECTION_META[0];
  const progressPct = Math.round((activeIndex / Math.max(1, SECTION_META.length - 1)) * 100);

  useEffect(() => {
    if (!isHeaderMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (headerMenuRef.current && !headerMenuRef.current.contains(e.target as Node)) {
        setIsHeaderMenuOpen(false);
        setConfirmReset(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsHeaderMenuOpen(false);
        setConfirmReset(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isHeaderMenuOpen]);

  const isBusy = isSavingDraft || isPublishing || isLoading;

  const headerPopoverContent = (
    <div ref={headerMenuRef} className="re-hdr-menu-wrap font-mono">
      <button
        type="button"
        className={`re-hdr-menu-trigger ${isHeaderMenuOpen ? 'is-open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={isHeaderMenuOpen}
        aria-controls="re-header-actions-menu"
        onClick={() => {
          setIsHeaderMenuOpen((v) => {
            if (v) setConfirmReset(false);
            return !v;
          });
        }}
      >
        {isDraftDirty && (
          <span className="re-hdr-dirty-dot" title="Unsaved draft changes" aria-hidden="true" />
        )}
        <span>ACTIONS</span>
        <span className="re-hdr-caret" aria-hidden="true">
          ▾
        </span>
      </button>

      {isHeaderMenuOpen && (
        <div
          id="re-header-actions-menu"
          className="re-hdr-menu-popover"
          role="menu"
          aria-label="Resume quick actions"
        >
          <span className="re-hdr-menu-group-label">PREVIEW</span>
          <button
            type="button"
            role="menuitem"
            className="re-hdr-menu-item"
            disabled={isLoading}
            onClick={() => {
              setIsHeaderMenuOpen(false);
              setIsPdfPreviewOpen(true);
            }}
          >
            <span>PREVIEW PDF</span>
            <span className="re-hdr-menu-tag">.PDF</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="re-hdr-menu-item"
            disabled={isLoading}
            onClick={() => {
              setIsHeaderMenuOpen(false);
              setIsPreviewOpen(true);
            }}
          >
            <span>PREVIEW MODAL</span>
            <span className="re-hdr-menu-tag">UI</span>
          </button>

          <div className="re-hdr-menu-sep" role="separator" />
          <span className="re-hdr-menu-group-label">PERSIST</span>
          <button
            type="button"
            role="menuitem"
            className="re-hdr-menu-item"
            disabled={!isDraftDirty || isBusy}
            onClick={() => {
              setIsHeaderMenuOpen(false);
              handleSaveDraft();
            }}
          >
            <span>{isSavingDraft ? 'SAVING...' : 'SAVE DRAFT'}</span>
            {isDraftDirty && <span className="re-hdr-menu-tag is-olive">MOD</span>}
          </button>
          <button
            type="button"
            role="menuitem"
            className="re-hdr-menu-item is-primary"
            disabled={(!hasUnpublishedChanges && !isDraftDirty) || isBusy}
            onClick={() => {
              setIsHeaderMenuOpen(false);
              handlePublish();
            }}
          >
            <span>{isPublishing ? 'PUBLISHING...' : 'PUBLISH ↗'}</span>
          </button>
          {confirmReset ? (
            <div className="re-hdr-reset-confirm">
              <button
                type="button"
                role="menuitem"
                className="re-hdr-menu-item is-danger-fill"
                onClick={() => {
                  handleResetUnsaved();
                  setIsHeaderMenuOpen(false);
                }}
              >
                <span>CONFIRM RESET</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="re-hdr-menu-item"
                onClick={() => setConfirmReset(false)}
              >
                <span>CANCEL</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              role="menuitem"
              className="re-hdr-menu-item is-danger"
              disabled={!isDraftDirty || isBusy}
              onClick={() => setConfirmReset(true)}
            >
              <span>RESET UNSAVED</span>
            </button>
          )}

          <div className="re-hdr-menu-sep" role="separator" />
          <span className="re-hdr-menu-group-label">DATA JSON</span>
          <button
            type="button"
            role="menuitem"
            className="re-hdr-menu-item"
            disabled={isLoading}
            onClick={() => {
              setIsHeaderMenuOpen(false);
              handleExportJson();
            }}
          >
            <span>EXPORT JSON</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="re-hdr-menu-item"
            disabled={isLoading}
            onClick={() => {
              setIsHeaderMenuOpen(false);
              fileInputRef.current?.click();
            }}
          >
            <span>IMPORT JSON</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="re-root">
      {headerActionsContainer ? createPortal(headerPopoverContent, headerActionsContainer) : null}
      <div className="admin-header-row">
        <div>
          <span className="admin-eyebrow font-mono">DOSSIER &amp; CV MANAGEMENT</span>
          <h1 className="admin-title font-display">
            Resume <em>Editor.</em>
          </h1>
          <p className="admin-subtitle font-body">
            Preview updates live as you type. Save Draft to store work privately, or Publish to
            update the public Resume modal and downloadable PDF.
          </p>
        </div>

        <div className="re-header-tools font-mono">
          <button
            type="button"
            className="re-btn re-btn-outline re-mobile-preview-btn"
            onClick={() => setIsPreviewOpen(true)}
          >
            PREVIEW MODAL
          </button>
          <button
            type="button"
            className="re-btn re-btn-outline re-mobile-preview-btn"
            onClick={() => setIsPdfPreviewOpen(true)}
          >
            PREVIEW PDF
          </button>
          <button
            type="button"
            className="re-btn re-btn-ghost"
            disabled={isLoading}
            onClick={handleExportJson}
          >
            EXPORT JSON
          </button>
          <button
            type="button"
            className="re-btn re-btn-ghost"
            disabled={isLoading}
            onClick={() => fileInputRef.current?.click()}
          >
            IMPORT JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportJson}
            className="sr-only"
            aria-label="Import resume JSON file"
          />
        </div>
      </div>

      {statusMessage && (
        <div
          className={`re-status-banner font-mono ${
            statusMessage.type === 'error' ? 'is-error' : 'is-success'
          }`}
          role="status"
          aria-live="polite"
        >
          {statusMessage.text}
        </div>
      )}

      {isLoading ? (
        <div className="admin-empty font-mono">LOADING RESUME DOSSIER...</div>
      ) : (
        <>
          {/* Mobile Floating Telemetry Navigation Pill (Matches Main Page TacticalNav) */}
          <nav className="re-mobile-dot-nav font-mono" aria-label="Resume sections">
            <div className="re-mobile-pill">
              <div className="re-mobile-telemetry">
                <span className="re-mobile-pct">[{activeMeta.index}/06]</span>
                <span className="re-mobile-sec-name">{activeMeta.label}</span>
              </div>
              <div className="re-mobile-dots">
                {SECTION_META.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className={`re-mobile-dot-btn ${activeSection === sec.id ? 'active' : ''}`}
                    aria-label={`Jump to ${sec.label}`}
                    aria-current={activeSection === sec.id ? 'true' : undefined}
                  >
                    <span className="re-mobile-dot-circle">{sec.index}</span>
                  </button>
                ))}
              </div>
            </div>
          </nav>

          {/* Desktop Right-Rail Tactical Dot Progress */}
          <nav className="re-dot-rail font-mono" aria-label="Resume sections progress">
            <div className="re-dot-header">
              <span>SECTION</span>
              <strong>[{activeMeta.index}/06]</strong>
            </div>
            <div className="re-dot-spine">
              <div className="re-dot-track" aria-hidden="true">
                <div
                  className="re-dot-track-fill"
                  style={{ height: `${progressPct}%` }}
                />
              </div>
              {SECTION_META.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className={`re-dot-item ${isActive ? 'active' : ''}`}
                    aria-label={`Jump to ${sec.label}`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <span className="re-dot-tooltip">
                      <span className="re-dot-idx">[{sec.index}]</span> {sec.label}
                    </span>
                    <span className="re-dot-pip" />
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Split Workspace: Editor Left + Live Preview Right (>= 1280px) */}
          <div className="re-workspace-split">
            <div className="re-editor-col">
              <div className="re-sections-flow">
            {/* 00 // Header & Spec Strip */}
            <section id="re-sec-header" className="re-panel" aria-label="Header and Spec Strip">
              <div className="re-panel-head">
                <div>
                  <span className="re-section-code font-mono">00 // IDENTITY HEADER</span>
                  <h2 className="re-panel-title font-display">Headline &amp; Spec Strip</h2>
                </div>
                <button
                  type="button"
                  className="re-btn re-btn-outline font-mono"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      specStrip: [...prev.specStrip, createEmptySpecItem()],
                    }))
                  }
                >
                  + ADD SPEC ITEM
                </button>
              </div>

              <div className="re-field re-field-spaced">
                <label htmlFor="re-headline-input" className="re-label font-mono">
                  MAIN RESUME HEADLINE
                </label>
                <input
                  id="re-headline-input"
                  type="text"
                  className="re-input re-input-lg"
                  value={draft.headline}
                  onChange={(e) => setDraft((prev) => ({ ...prev, headline: e.target.value }))}
                  placeholder="Software Engineer & Builder."
                />
              </div>

              <div className="re-cards-stack">
                {draft.specStrip.map((spec, idx) => (
                  <div key={spec.id} className="re-spec-row">
                    <div className="re-grid-2 re-spec-inputs">
                      <div className="re-field">
                        <label className="re-label font-mono">LABEL</label>
                        <input
                          type="text"
                          className="re-input font-mono"
                          value={spec.label}
                          onChange={(e) => updateSpecItem(idx, { label: e.target.value })}
                          placeholder="IDENTITY"
                        />
                      </div>
                      <div className="re-field">
                        <label className="re-label font-mono">VALUE</label>
                        <input
                          type="text"
                          className="re-input"
                          value={spec.value}
                          onChange={(e) => updateSpecItem(idx, { value: e.target.value })}
                          placeholder="Syafiq Abiyyu Taqi (Taki)"
                        />
                      </div>
                    </div>
                    <div className="re-entry-controls font-mono">
                      <button
                        type="button"
                        className="re-icon-btn"
                        disabled={idx === 0}
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            specStrip: moveItem(prev.specStrip, idx, -1),
                          }))
                        }
                        title="Move up"
                        aria-label="Move spec item up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="re-icon-btn"
                        disabled={idx === draft.specStrip.length - 1}
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            specStrip: moveItem(prev.specStrip, idx, 1),
                          }))
                        }
                        title="Move down"
                        aria-label="Move spec item down"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="re-icon-btn is-danger"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            specStrip: prev.specStrip.filter((_, i) => i !== idx),
                          }))
                        }
                        title="Remove spec item"
                        aria-label="Remove spec item"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 01 // Summary */}
            <section id="re-sec-summary" className="re-panel" aria-label="Professional Summary">
              <div className="re-panel-head">
                <div>
                  <span className="re-section-code font-mono">01 // OVERVIEW</span>
                  <h2 className="re-panel-title font-display">Professional Summary</h2>
                </div>
                <span className="re-char-count font-mono">{draft.summary.length} CHARS</span>
              </div>

              <div className="re-field">
                <label htmlFor="re-summary-input" className="re-label font-mono">
                  SUMMARY PARAGRAPH
                </label>
                <textarea
                  id="re-summary-input"
                  rows={4}
                  className="re-textarea"
                  value={draft.summary}
                  onChange={(e) => setDraft((prev) => ({ ...prev, summary: e.target.value }))}
                  placeholder="Write a concise summary of your background, focus areas, and engineering craft..."
                />
              </div>
            </section>

            {/* 02 // Education */}
            <EntrySectionEditor
              sectionId="re-sec-education"
              sectionCode="02 // ACADEMIC RECORD"
              sectionTitle="Education"
              addLabel="ADD EDUCATION"
              titleLabel="INSTITUTION"
              locationLabel="LOCATION"
              subtitleLabel="DEGREE / PROGRAM & GPA"
              periodLabel="PERIOD"
              entries={draft.education}
              prefix="edu"
              onChange={(next) => updateEntrySection('education', next)}
            />

            {/* 03 // Experience */}
            <EntrySectionEditor
              sectionId="re-sec-experience"
              sectionCode="03 // WORK & LEADERSHIP"
              sectionTitle="Experience"
              addLabel="ADD EXPERIENCE"
              titleLabel="ORGANIZATION / COMPANY"
              locationLabel="LOCATION"
              subtitleLabel="ROLE / POSITION"
              periodLabel="PERIOD"
              entries={draft.experience}
              prefix="exp"
              onChange={(next) => updateEntrySection('experience', next)}
            />

            {/* 04 // Selected Projects */}
            <EntrySectionEditor
              sectionId="re-sec-projects"
              sectionCode="04 // SELECTED WORK"
              sectionTitle="Selected Projects"
              addLabel="ADD PROJECT"
              titleLabel="PROJECT TITLE"
              locationLabel="PLATFORM / CONTEXT"
              subtitleLabel="SUBTITLE / TYPE"
              periodLabel="PERIOD"
              entries={draft.projects}
              prefix="proj"
              onChange={(next) => updateEntrySection('projects', next)}
            />

            {/* 05 // Technical Skills */}
            <section id="re-sec-skills" className="re-panel" aria-label="Technical Skills">
              <div className="re-panel-head">
                <div>
                  <span className="re-section-code font-mono">05 // CAPABILITIES</span>
                  <h2 className="re-panel-title font-display">Technical Skills &amp; Languages</h2>
                </div>
                <button
                  type="button"
                  className="re-btn re-btn-outline font-mono"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      skills: [...prev.skills, createEmptySkillGroup()],
                    }))
                  }
                >
                  + ADD SKILL GROUP
                </button>
              </div>

              <div className="re-cards-stack">
                {draft.skills.map((group, idx) => (
                  <div key={group.id} className="re-entry-card">
                    <div className="re-entry-head font-mono">
                      <span className="re-entry-index">
                        #{String(idx + 1).padStart(2, '0')}{' '}
                        {group.category.trim() ? `— ${group.category}` : ''}
                      </span>
                      <div className="re-entry-controls">
                        <button
                          type="button"
                          className="re-icon-btn"
                          disabled={idx === 0}
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              skills: moveItem(prev.skills, idx, -1),
                            }))
                          }
                          title="Move up"
                          aria-label="Move skill group up"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="re-icon-btn"
                          disabled={idx === draft.skills.length - 1}
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              skills: moveItem(prev.skills, idx, 1),
                            }))
                          }
                          title="Move down"
                          aria-label="Move skill group down"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="re-icon-btn is-danger"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              skills: prev.skills.filter((_, i) => i !== idx),
                            }))
                          }
                          title="Remove skill group"
                          aria-label="Remove skill group"
                        >
                          ✕
                        </button>
                      </div>
                    </div>

                    <div className="re-grid-skills">
                      <div className="re-field">
                        <label className="re-label font-mono">CATEGORY LABEL</label>
                        <input
                          type="text"
                          className="re-input font-mono"
                          value={group.category}
                          onChange={(e) => updateSkillGroup(idx, { category: e.target.value })}
                          placeholder="LANGUAGES"
                        />
                      </div>
                      <div className="re-field">
                        <label className="re-label font-mono">SKILLS / TOOLS (COMMA SEPARATED)</label>
                        <textarea
                          rows={3}
                          className="re-textarea is-compact"
                          value={group.items}
                          onChange={(e) => updateSkillGroup(idx, { items: e.target.value })}
                          placeholder="TypeScript, Dart, Python, React 19..."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 06 // Links & PDF */}
            <section id="re-sec-links" className="re-panel" aria-label="Links and PDF Export Settings">
              <div className="re-panel-head">
                <div>
                  <span className="re-section-code font-mono">06 // ACTIONS &amp; EXPORT</span>
                  <h2 className="re-panel-title font-display">Footer Links &amp; PDF Filename</h2>
                </div>
              </div>

              <div className="re-grid-2">
                <div className="re-field">
                  <label htmlFor="re-pdf-filename" className="re-label font-mono">
                    DOWNLOAD FILENAME
                  </label>
                  <input
                    id="re-pdf-filename"
                    type="text"
                    className="re-input font-mono"
                    value={draft.links.pdfFileName}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        links: { ...prev.links, pdfFileName: e.target.value },
                      }))
                    }
                    placeholder="Resume_Syafiq_Abiyyu_Taqi.pdf"
                  />
                  <label htmlFor="re-pdf-include-date" className="re-checkbox-row font-mono">
                    <input
                      id="re-pdf-include-date"
                      type="checkbox"
                      className="re-checkbox"
                      checked={draft.links.includeUpdatedDateInFileName}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          links: {
                            ...prev.links,
                            includeUpdatedDateInFileName: e.target.checked,
                          },
                        }))
                      }
                    />
                    <span>INCLUDE LAST UPDATED DATE (YYYY-MM-DD)</span>
                  </label>
                  <div className="re-field-meta font-mono" aria-live="polite">
                    OUTPUT: {resolveResumePdfFileName(draft)}
                  </div>
                </div>
                <div className="re-field">
                  <label htmlFor="re-email" className="re-label font-mono">
                    CONTACT EMAIL
                  </label>
                  <input
                    id="re-email"
                    type="email"
                    className="re-input font-mono"
                    value={draft.links.email}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        links: { ...prev.links, email: e.target.value },
                      }))
                    }
                    placeholder="selvagant@gmail.com"
                  />
                </div>
                <div className="re-field">
                  <label htmlFor="re-github" className="re-label font-mono">
                    GITHUB URL
                  </label>
                  <input
                    id="re-github"
                    type="url"
                    className="re-input font-mono"
                    value={draft.links.githubUrl}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        links: { ...prev.links, githubUrl: e.target.value },
                      }))
                    }
                    placeholder="https://github.com/intxdv"
                  />
                </div>
                <div className="re-field">
                  <label htmlFor="re-linkedin" className="re-label font-mono">
                    LINKEDIN URL
                  </label>
                  <input
                    id="re-linkedin"
                    type="url"
                    className="re-input font-mono"
                    value={draft.links.linkedinUrl}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        links: { ...prev.links, linkedinUrl: e.target.value },
                      }))
                    }
                    placeholder="https://linkedin.com/in/syafiq-abiyyu-taqi"
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Save & Publish Footer Bar */}
          <div className="re-bottom-save-bar font-mono">
            <div className="re-save-secondary">
              {confirmReset ? (
                <div className="re-confirm-group">
                  <button
                    type="button"
                    className="re-btn re-btn-danger"
                    onClick={handleResetUnsaved}
                  >
                    CONFIRM RESET
                  </button>
                  <button
                    type="button"
                    className="re-btn re-btn-ghost"
                    onClick={() => setConfirmReset(false)}
                  >
                    CANCEL
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="re-btn re-btn-ghost is-danger-text"
                  disabled={!isDraftDirty || isBusy}
                  onClick={() => setConfirmReset(true)}
                  title="Discard unsaved edits and revert to last saved draft"
                >
                  RESET
                </button>
              )}
            </div>

            <div className="re-save-primary-pair">
              <button
                type="button"
                className="re-btn re-btn-outline"
                disabled={!isDraftDirty || isBusy}
                onClick={handleSaveDraft}
                title="Save private draft without publishing (Ctrl+S)"
              >
                {isSavingDraft ? 'SAVING...' : 'SAVE DRAFT'}
              </button>
              <button
                type="button"
                className="re-btn re-btn-primary"
                disabled={(!hasUnpublishedChanges && !isDraftDirty) || isBusy}
                onClick={handlePublish}
                title="Publish changes live to public portfolio and downloadable PDF"
              >
                {isPublishing ? 'PUBLISHING...' : 'PUBLISH ↗'}
              </button>
            </div>
          </div>
            </div>

            <LiveSplitPreview
              data={draft}
              onExpandModal={() => setIsPreviewOpen(true)}
              onExpandPdf={() => setIsPdfPreviewOpen(true)}
            />
          </div>
        </>
      )}

      <ResumeModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        previewData={draft}
      />

      <PdfPreviewModal
        isOpen={isPdfPreviewOpen}
        onClose={() => setIsPdfPreviewOpen(false)}
        data={draft}
      />
    </div>
  );
};
