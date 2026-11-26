import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import './Sidebar.css';

const MOBILE_BREAKPOINT = 960;

export interface SidebarContextValue {
  state: 'expanded' | 'collapsed';
  open: boolean;
  setOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean | ((prev: boolean) => boolean)) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar(): SidebarContextValue {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }
  return ctx;
}

export interface SidebarProviderProps {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export const SidebarProvider: React.FC<SidebarProviderProps> = ({
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  children,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [openMobile, setOpenMobile] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= MOBILE_BREAKPOINT : false
  );

  const open = controlledOpen ?? uncontrolledOpen;

  const setOpen = useCallback(
    (value: boolean | ((prev: boolean) => boolean)) => {
      const next = typeof value === 'function' ? value(open) : value;
      if (onOpenChange) {
        onOpenChange(next);
      } else {
        setUncontrolledOpen(next);
      }
    },
    [open, onOpenChange]
  );

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth <= MOBILE_BREAKPOINT;
      setIsMobile(mobile);
      if (!mobile) {
        setOpenMobile(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const toggleSidebar = useCallback(() => {
    if (isMobile) {
      setOpenMobile((prev) => !prev);
    } else {
      setOpen((prev) => !prev);
    }
  }, [isMobile, setOpen]);

  // Ctrl+B / Cmd+B shortcut matching composable Sidebar spec
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar]);

  const state: 'expanded' | 'collapsed' = open ? 'expanded' : 'collapsed';

  const value = useMemo<SidebarContextValue>(
    () => ({
      state,
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      toggleSidebar,
    }),
    [state, open, setOpen, openMobile, isMobile, toggleSidebar]
  );

  return (
    <SidebarContext.Provider value={value}>
      <div className="sb-wrapper" data-state={state}>
        {children}
      </div>
    </SidebarContext.Provider>
  );
};

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  collapsible?: 'icon' | 'offcanvas' | 'none';
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsible = 'icon',
  className = '',
  children,
  ...props
}) => {
  const { state, isMobile, openMobile, setOpenMobile } = useSidebar();

  if (isMobile) {
    return (
      <>
        {openMobile && (
          <div
            className="sb-mobile-backdrop"
            onClick={() => setOpenMobile(false)}
            aria-hidden="true"
          />
        )}
        <aside
          className={`sb-sidebar sb-mobile-sheet ${openMobile ? 'is-open' : ''} ${className}`}
          data-mobile="true"
          data-state={openMobile ? 'expanded' : 'collapsed'}
          aria-hidden={!openMobile}
          {...props}
        >
          {children}
        </aside>
      </>
    );
  }

  const effectiveState = collapsible === 'none' ? 'expanded' : state;
  const collapsibleAttr = effectiveState === 'collapsed' ? collapsible : '';

  return (
    <div
      className="sb-desktop-slot"
      data-state={effectiveState}
      data-collapsible={collapsibleAttr}
    >
      <div className="sb-gap" aria-hidden="true" />
      <aside
        className={`sb-sidebar ${className}`}
        data-state={effectiveState}
        data-collapsible={collapsibleAttr}
        {...props}
      >
        {children}
      </aside>
    </div>
  );
};

export const SidebarHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <div className={`sb-header ${className}`} data-slot="sidebar-header" {...props}>
    {children}
  </div>
);

export const SidebarContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <div className={`sb-content ${className}`} data-slot="sidebar-content" {...props}>
    {children}
  </div>
);

export const SidebarFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <div className={`sb-footer ${className}`} data-slot="sidebar-footer" {...props}>
    {children}
  </div>
);

export const SidebarGroup: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <div className={`sb-group ${className}`} data-slot="sidebar-group" {...props}>
    {children}
  </div>
);

export const SidebarGroupLabel: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <div className={`sb-group-label font-mono ${className}`} data-slot="sidebar-group-label" {...props}>
    {children}
  </div>
);

export const SidebarGroupContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <div className={`sb-group-content ${className}`} data-slot="sidebar-group-content" {...props}>
    {children}
  </div>
);

export const SidebarMenu: React.FC<React.HTMLAttributes<HTMLUListElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <ul className={`sb-menu ${className}`} data-slot="sidebar-menu" {...props}>
    {children}
  </ul>
);

export const SidebarMenuItem: React.FC<React.LiHTMLAttributes<HTMLLIElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <li className={`sb-menu-item ${className}`} data-slot="sidebar-menu-item" {...props}>
    {children}
  </li>
);

export interface SidebarMenuButtonProps {
  isActive?: boolean;
  tooltip?: string;
  href?: string;
  size?: 'default' | 'lg';
  className?: string;
  onClick?: () => void;
  title?: string;
  'aria-current'?: 'page' | 'step' | 'location' | 'date' | 'time' | 'true' | 'false';
  children: React.ReactNode;
}

export const SidebarMenuButton: React.FC<SidebarMenuButtonProps> = ({
  isActive = false,
  tooltip,
  href,
  size = 'default',
  className = '',
  onClick,
  title,
  'aria-current': ariaCurrent,
  children,
}) => {
  const { isMobile, setOpenMobile } = useSidebar();
  const classes = `sb-menu-btn font-mono ${size === 'lg' ? 'is-lg' : ''} ${
    isActive ? 'is-active' : ''
  } ${className}`;

  const handleClick = () => {
    if (isMobile) setOpenMobile(false);
    onClick?.();
  };

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        data-active={isActive || undefined}
        data-tooltip={tooltip}
        title={title || tooltip}
        onClick={handleClick}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      data-active={isActive || undefined}
      data-tooltip={tooltip}
      title={title || tooltip}
      aria-current={ariaCurrent}
      onClick={handleClick}
    >
      {children}
    </button>
  );
};

export const SidebarMenuBadge: React.FC<React.HTMLAttributes<HTMLSpanElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <span className={`sb-badge font-mono ${className}`} data-slot="sidebar-menu-badge" {...props}>
    {children}
  </span>
);

export const SidebarRail: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className = '',
  ...props
}) => {
  const { toggleSidebar } = useSidebar();
  return (
    <button
      type="button"
      onClick={toggleSidebar}
      className={`sb-rail ${className}`}
      aria-label="Toggle sidebar"
      title="Toggle sidebar (Ctrl+B)"
      tabIndex={-1}
      {...props}
    />
  );
};

export const SidebarTrigger: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className = '',
  ...props
}) => {
  const { toggleSidebar, open, isMobile, openMobile } = useSidebar();
  const expanded = isMobile ? openMobile : open;

  return (
    <button
      type="button"
      onClick={toggleSidebar}
      className={`sb-trigger ${className}`}
      aria-label="Toggle sidebar"
      aria-expanded={expanded}
      title="Toggle sidebar (Ctrl+B)"
      {...props}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <path d="M9 3v18" />
      </svg>
    </button>
  );
};

export const SidebarInset: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <div className={`sb-inset ${className}`} data-slot="sidebar-inset" {...props}>
    {children}
  </div>
);
