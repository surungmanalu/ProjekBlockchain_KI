import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { AttackSimulationTab } from './components/AttackSimulationTab';
import { BlockExplorerTab } from './components/BlockExplorerTab';
import { KpiStrip } from './components/KpiStrip';
import { OverviewGradesTab } from './components/OverviewGradesTab';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { VerifyTranscriptTab } from './components/VerifyTranscriptTab';
import {
  fetchChainState,
  resetBlockchainDemo,
  restoreBlockchain,
} from './lib/api';
import type { ChainResponse, DashboardTab } from './types/blockchain';

export default function App() {
  const [chainData, setChainData] = useState<ChainResponse | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>('grades');
  const [verifySeedQuery, setVerifySeedQuery] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem('chaingrade-theme');
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('chaingrade-theme', theme);
    } catch {
      // ignore storage quota/privacy restrictions
    }
  }, [theme]);

  // Keyboard shortcut Ctrl+B / Cmd+B to toggle sidebar
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setDesktopSidebarOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const loadChain = useCallback(async (showFeedback = false) => {
    setIsValidating(true);
    try {
      const data = await fetchChainState();
      setChainData(data);
      setLoadError(null);
      if (showFeedback) {
        if (data.validation.is_valid) {
          toast.success('Seluruh rantai blockchain valid dan utuh');
        } else {
          toast.error(
            `Terdeteksi manipulasi pada Blok #${data.validation.invalid_indices.join(', #')}`,
          );
        }
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal terhubung ke server backend Flask.';
      setLoadError(message);
      if (showFeedback) toast.error(message);
    } finally {
      setIsValidating(false);
    }
  }, []);

  useEffect(() => {
    void loadChain(false);
  }, [loadChain]);

  const handleRestore = async () => {
    setIsRestoring(true);
    try {
      const res = await restoreBlockchain();
      toast.success(res.message);
      await loadChain(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal memulihkan data.');
    } finally {
      setIsRestoring(false);
    }
  };

  const handleResetDemo = async () => {
    setIsResetting(true);
    try {
      const res = await resetBlockchainDemo();
      toast.success(res.message);
      await loadChain(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mereset data contoh.');
    } finally {
      setIsResetting(false);
    }
  };

  const handleInspectHash = useCallback((hash: string) => {
    setVerifySeedQuery(hash);
    setActiveTab('verify');
  }, []);

  const clearVerifySeed = useCallback(() => {
    setVerifySeedQuery(null);
  }, []);

  const validation = chainData?.validation ?? null;
  const blocks = chainData?.blocks ?? [];
  const grades = chainData?.grades ?? [];
  const isChainValid = validation?.is_valid ?? true;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Toaster
        theme={theme}
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-strong)',
            color: 'var(--text-primary)',
            fontSize: '13px',
          },
        }}
      />

      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        validation={validation}
        totalGrades={grades.length}
        isResetting={isResetting}
        onResetDemo={() => void handleResetDemo()}
        desktopOpen={desktopSidebarOpen}
        onToggleDesktop={() => setDesktopSidebarOpen((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          desktopSidebarOpen ? 'lg:pl-[248px]' : 'lg:pl-[64px]'
        }`}
      >
        <Topbar
          activeTab={activeTab}
          validation={validation}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          desktopSidebarOpen={desktopSidebarOpen}
          onToggleDesktopSidebar={() => setDesktopSidebarOpen((prev) => !prev)}
          isValidating={isValidating}
          isRestoring={isRestoring}
          onValidate={() => void loadChain(true)}
          onRestore={() => void handleRestore()}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1360px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* Backend Connection Error */}
          {loadError && (
            <div
              className="flex items-center justify-between gap-4 rounded-[10px] border p-4 text-[13px]"
              style={{
                backgroundColor: 'var(--danger-bg)',
                borderColor: 'var(--danger-border)',
                color: 'var(--danger-text)',
              }}
            >
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{loadError}</span>
              </div>
              <button
                type="button"
                onClick={() => void loadChain(true)}
                className="btn-tactile btn-secondary rounded-[6px] px-3 py-1 text-[12px] font-medium cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {/* Global Tamper Alert Banner */}
          {validation && !validation.is_valid && (
            <div
              className="flex flex-col gap-3 rounded-[10px] border p-4 sm:flex-row sm:items-center sm:justify-between"
              style={{
                backgroundColor: 'var(--danger-bg)',
                borderColor: 'var(--danger-border)',
              }}
            >
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: 'var(--danger-text)' }}
                />
                <div>
                  <div
                    className="text-[13px] font-semibold"
                    style={{ color: 'var(--danger-text)' }}
                  >
                    Peringatan Keamanan: Integritas Blockchain Rusak
                  </div>
                  <p
                    className="mt-0.5 text-[12px]"
                    style={{ color: 'var(--danger-text-soft)' }}
                  >
                    Terdeteksi manipulasi pada Blok #{validation.invalid_indices.join(', #')}. Buka Blockchain Explorer untuk melihat perbedaan hash SHA-256.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleRestore()}
                disabled={isRestoring}
                className="btn-tactile btn-primary inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[6px] px-3.5 py-1.5 text-[12px] font-medium disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className={`h-3.5 w-3.5 ${isRestoring ? 'animate-spin' : ''}`} />
                <span>Pulihkan Data Asli</span>
              </button>
            </div>
          )}

          {/* KPI Summary Strip */}
          <KpiStrip validation={validation} totalGrades={grades.length} />

          {/* Active Workspace View */}
          {activeTab === 'grades' && (
            <OverviewGradesTab
              grades={grades}
              chainValid={isChainValid}
              onBlockCreated={() => loadChain(false)}
              onInspectHash={handleInspectHash}
            />
          )}

          {activeTab === 'verify' && (
            <VerifyTranscriptTab
              grades={grades}
              initialQuery={verifySeedQuery}
              onConsumeInitialQuery={clearVerifySeed}
            />
          )}

          {activeTab === 'explorer' && (
            <BlockExplorerTab
              blocks={blocks}
              isResetting={isResetting}
              onResetDemo={() => void handleResetDemo()}
            />
          )}

          {activeTab === 'tamper' && (
            <AttackSimulationTab
              grades={grades}
              chainValid={isChainValid}
              isRestoring={isRestoring}
              onMutated={() => loadChain(false)}
              onRestore={handleRestore}
              onOpenExplorer={() => setActiveTab('explorer')}
            />
          )}
        </main>

        <footer className="border-t border-[var(--border-subtle)] px-4 py-4 text-center text-[12px] text-[var(--text-muted)] sm:px-6 lg:px-8">
          ChainGrade · Custom Blockchain Academic Ledger (SHA-256 + Hash Chaining + Proof of Work)
        </footer>
      </div>
    </div>
  );
}
