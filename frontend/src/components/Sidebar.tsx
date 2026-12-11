import {
  Blocks,
  FileCheck2,
  LayoutGrid,
  Link2,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { ChainValidation, DashboardTab } from '../types/blockchain';

interface SidebarProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  validation: ChainValidation | null;
  totalGrades: number;
  isResetting: boolean;
  onResetDemo: () => void;
  desktopOpen: boolean;
  onToggleDesktop: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: DashboardTab;
  label: string;
  icon: typeof LayoutGrid;
  badge?: string | number;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  validation,
  totalGrades,
  isResetting,
  onResetDemo,
  desktopOpen,
  onToggleDesktop,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const workspaceItems: NavItem[] = [
    { id: 'grades', label: 'Overview & Nilai', icon: LayoutGrid, badge: totalGrades },
    { id: 'verify', label: 'Verifikasi Transkrip', icon: FileCheck2 },
  ];

  const networkItems: NavItem[] = [
    {
      id: 'explorer',
      label: 'Blockchain Explorer',
      icon: Blocks,
      badge: validation?.total_blocks ?? 0,
    },
    {
      id: 'tamper',
      label: 'Simulasi Serangan',
      icon: ShieldAlert,
      badge: validation && !validation.is_valid ? validation.invalid_count : undefined,
    },
  ];

  const isValid = validation?.is_valid ?? true;

  const renderNavGroup = (title: string, items: NavItem[], collapsed: boolean) => (
    <div>
      {!collapsed && (
        <div className="px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
          {title}
        </div>
      )}
      <nav className="space-y-1" aria-label={title}>
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          const isAlertBadge = item.id === 'tamper' && !isValid;

          return (
            <button
              key={item.id}
              type="button"
              title={collapsed ? item.label : undefined}
              aria-label={item.label}
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`btn-tactile group relative flex w-full items-center rounded-[6px] text-left text-[13px] font-medium cursor-pointer ${
                collapsed ? 'justify-center px-0 py-2' : 'justify-between px-2.5 py-2'
              } ${
                active
                  ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-r bg-[var(--text-primary)]"
                />
              )}

              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                  }`}
                  strokeWidth={1.75}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </span>

              {!collapsed && item.badge !== undefined && (
                <span
                  className="ml-2 rounded-full px-1.5 py-0.5 font-mono text-[11px] leading-none tabular-nums"
                  style={
                    isAlertBadge
                      ? {
                          backgroundColor: 'var(--danger-bg)',
                          color: 'var(--danger-text)',
                          border: '1px solid var(--danger-border)',
                        }
                      : {
                          backgroundColor: active ? 'var(--bg-surface)' : 'var(--bg-subtle)',
                          color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                          border: '1px solid var(--border-subtle)',
                        }
                  }
                >
                  {item.badge}
                </span>
              )}

              {/* Compact alert dot when collapsed and chain is tampered */}
              {collapsed && isAlertBadge && (
                <span
                  aria-hidden="true"
                  className="absolute right-2 top-1.5 h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--danger-dot)' }}
                />
              )}

              {/* Hover tooltip in collapsed mini rail */}
              {collapsed && (
                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-primary)] shadow-md opacity-0 translate-x-[-4px] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:opacity-100 group-hover:translate-x-0"
                >
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );

  const renderSidebarBody = (isMobile: boolean) => {
    const collapsed = !isMobile && !desktopOpen;

    return (
      <div className="flex h-full flex-col bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] select-none">
        {/* Workspace Brand Header */}
        <div
          className={`flex h-14 items-center border-b border-[var(--border-subtle)] ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={collapsed ? onToggleDesktop : undefined}
            title={collapsed ? 'ChainGrade — Klik untuk buka sidebar' : undefined}
            className={`flex items-center gap-2.5 min-w-0 text-left ${
              collapsed ? 'cursor-pointer btn-tactile' : 'cursor-default'
            }`}
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]">
              <Link2 className="h-4 w-4" strokeWidth={2.2} />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] leading-tight">
                  ChainGrade
                </div>
                <div className="truncate text-[11px] text-[var(--text-muted)] leading-tight">
                  Academic Ledger
                </div>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="btn-tactile rounded-[6px] p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Tutup navigasi"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            !collapsed && (
              <button
                type="button"
                onClick={onToggleDesktop}
                title="Perkecil sidebar (Ctrl+B)"
                aria-label="Perkecil sidebar"
                className="btn-tactile rounded-[6px] p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )
          )}
        </div>

        {/* Navigation Sections */}
        <div
          className={`flex-1 ${
            collapsed ? 'overflow-visible px-2 py-4 space-y-3' : 'overflow-y-auto px-3 py-4 space-y-6'
          }`}
        >
          {renderNavGroup('Workspace', workspaceItems, collapsed)}
          {collapsed && <div className="mx-2 border-t border-[var(--border-subtle)]" />}
          {renderNavGroup('Network & Audit', networkItems, collapsed)}
        </div>

        {/* Footer Network Status Card */}
        <div className={`border-t border-[var(--border-subtle)] ${collapsed ? 'p-2 space-y-2' : 'p-3 space-y-2.5'}`}>
          {collapsed ? (
            <>
              <button
                type="button"
                onClick={onToggleDesktop}
                title="Buka sidebar (Ctrl+B)"
                aria-label="Buka sidebar"
                className="btn-tactile btn-secondary flex h-8 w-full items-center justify-center rounded-[6px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <PanelLeftOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
              <div
                title={
                  isValid
                    ? `Synced & Valid · SHA-256 PoW (Diff ${validation?.difficulty ?? 3})`
                    : `${validation?.invalid_count ?? 0} Blok Tampered`
                }
                className="flex h-8 w-full items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-inset)]"
              >
                <span
                  className={`h-2 w-2 rounded-full ${!isValid ? 'animate-pulse' : ''}`}
                  style={{ backgroundColor: isValid ? 'var(--success-dot)' : 'var(--danger-dot)' }}
                />
              </div>
              <button
                type="button"
                onClick={onResetDemo}
                disabled={isResetting}
                title="Reset Data Contoh"
                aria-label="Reset Data Contoh"
                className="btn-tactile btn-secondary flex h-8 w-full items-center justify-center rounded-[6px] disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw
                  className={`h-3.5 w-3.5 text-[var(--text-muted)] ${isResetting ? 'animate-spin' : ''}`}
                />
              </button>
            </>
          ) : (
            <>
              <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-[var(--text-muted)]">
                    Chain Status
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: isValid ? 'var(--success-dot)' : 'var(--danger-dot)',
                      }}
                    />
                    <span style={{ color: isValid ? 'var(--success-text)' : 'var(--danger-text)' }}>
                      {isValid ? 'Synced & Valid' : `${validation?.invalid_count ?? 0} Tampered`}
                    </span>
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--text-secondary)] font-mono">
                  <span>SHA-256 PoW</span>
                  <span className="text-[var(--text-muted)]">
                    Diff {validation?.difficulty ?? 3}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onResetDemo}
                disabled={isResetting}
                className="btn-tactile btn-secondary flex w-full items-center justify-center gap-2 rounded-[6px] px-3 py-1.5 text-[12px] font-medium disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw
                  className={`h-3.5 w-3.5 text-[var(--text-muted)] ${isResetting ? 'animate-spin' : ''}`}
                />
                <span>{isResetting ? 'Mereset Data...' : 'Reset Data Contoh'}</span>
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Collapsible Sidebar (248px expanded <-> 64px mini icon rail) */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:block transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          desktopOpen ? 'lg:w-[248px]' : 'lg:w-[64px]'
        }`}
      >
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[260px] shadow-xl">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
}
