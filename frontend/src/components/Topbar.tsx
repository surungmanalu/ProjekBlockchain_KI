import {
  ChevronRight,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  RotateCcw,
  Sun,
} from 'lucide-react';
import type { ChainValidation, DashboardTab } from '../types/blockchain';

interface TopbarProps {
  activeTab: DashboardTab;
  validation: ChainValidation | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  desktopSidebarOpen: boolean;
  onToggleDesktopSidebar: () => void;
  isValidating: boolean;
  isRestoring: boolean;
  onValidate: () => void;
  onRestore: () => void;
  onOpenMobileMenu: () => void;
}

const TAB_TITLES: Record<DashboardTab, string> = {
  grades: 'Overview & Nilai',
  verify: 'Verifikasi Transkrip',
  explorer: 'Blockchain Explorer',
  tamper: 'Simulasi Serangan',
};

export function Topbar({
  activeTab,
  validation,
  theme,
  onToggleTheme,
  desktopSidebarOpen,
  onToggleDesktopSidebar,
  isValidating,
  isRestoring,
  onValidate,
  onRestore,
  onOpenMobileMenu,
}: TopbarProps) {
  const isValid = validation?.is_valid ?? true;

  return (
    <header
      className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-4 backdrop-blur-md sm:px-6 lg:px-8"
      style={{ backgroundColor: 'var(--bg-topbar)' }}
    >
      {/* Left: Sidebar Toggle + Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="btn-tactile btn-secondary rounded-[6px] p-1.5 lg:hidden cursor-pointer"
          aria-label="Buka menu navigasi"
        >
          <Menu className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleDesktopSidebar}
          title={desktopSidebarOpen ? 'Tutup sidebar (Ctrl+B)' : 'Buka sidebar (Ctrl+B)'}
          aria-label={desktopSidebarOpen ? 'Tutup sidebar' : 'Buka sidebar'}
          className="btn-tactile hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          {desktopSidebarOpen ? (
            <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>

        <div className="flex items-center gap-1.5 text-[13px] min-w-0">
          <span className="hidden sm:inline text-[var(--text-muted)]">ChainGrade</span>
          <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-[var(--text-faint)]" />
          <span className="truncate font-medium text-[var(--text-primary)] tracking-[-0.01em]">
            {TAB_TITLES[activeTab]}
          </span>
        </div>
      </div>

      {/* Right: Status Indicator + Actions + Theme Toggle */}
      <div className="flex items-center gap-2 shrink-0">
        <div
          className="inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[12px] font-medium"
          style={
            isValid
              ? {
                  backgroundColor: 'var(--success-bg)',
                  borderColor: 'var(--success-border)',
                  color: 'var(--success-text)',
                }
              : {
                  backgroundColor: 'var(--danger-bg)',
                  borderColor: 'var(--danger-border)',
                  color: 'var(--danger-text)',
                }
          }
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${!isValid ? 'animate-pulse' : ''}`}
            style={{ backgroundColor: isValid ? 'var(--success-dot)' : 'var(--danger-dot)' }}
          />
          <span>
            {validation
              ? isValid
                ? 'Integritas Valid'
                : `Tampered (${validation.invalid_count} Blok)`
              : 'Memeriksa...'}
          </span>
        </div>

        {!isValid && (
          <button
            type="button"
            onClick={onRestore}
            disabled={isRestoring}
            className="btn-tactile btn-primary inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-[12px] font-medium disabled:opacity-50 cursor-pointer"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${isRestoring ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Pulihkan Data</span>
          </button>
        )}

        <button
          type="button"
          onClick={onValidate}
          disabled={isValidating}
          className="btn-tactile btn-secondary inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-[12px] font-medium disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 text-[var(--text-muted)] ${isValidating ? 'animate-spin' : ''}`}
          />
          <span className="hidden sm:inline">Validasi Rantai</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'light' ? 'Beralih ke Dark Mode' : 'Beralih ke Light Mode'}
          aria-label={theme === 'light' ? 'Beralih ke Dark Mode' : 'Beralih ke Light Mode'}
          className="btn-tactile btn-secondary inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-secondary)] cursor-pointer"
        >
          {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
        </button>
      </div>
    </header>
  );
}
