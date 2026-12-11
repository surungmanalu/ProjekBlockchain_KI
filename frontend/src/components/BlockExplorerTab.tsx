import {
  AlertTriangle,
  ArrowDown,
  Box,
  CheckCircle2,
  Clock,
  Hash,
  Link2,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import type { BlockItem } from '../types/blockchain';

interface BlockExplorerTabProps {
  blocks: BlockItem[];
  isResetting: boolean;
  onResetDemo: () => void;
}

export function BlockExplorerTab({
  blocks,
  isResetting,
  onResetDemo,
}: BlockExplorerTabProps) {
  return (
    <div className="animate-panel-enter space-y-5">
      {/* Header Toolbar */}
      <div className="card-surface flex flex-col gap-3 rounded-[10px] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
            Inspektor Rantai Blok (SHA-256 Hash Chain)
          </h2>
          <p className="mt-1 text-[12px] text-[var(--text-muted)]">
            Setiap blok mengikat{' '}
            <code className="rounded bg-[var(--bg-subtle)] px-1 py-0.5 text-[11px] text-[var(--text-primary)]">
              previous_hash
            </code>{' '}
            dari blok sebelumnya. Perubahan 1 bit saja mengubah hash blok dan memutus seluruh rantai setelahnya.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDemo}
          disabled={isResetting}
          className="btn-tactile btn-secondary inline-flex shrink-0 items-center justify-center gap-2 rounded-[6px] px-3.5 py-2 text-[12px] font-medium disabled:opacity-50 cursor-pointer"
        >
          <RotateCcw
            className={`h-3.5 w-3.5 text-[var(--text-muted)] ${isResetting ? 'animate-spin' : ''}`}
          />
          <span>{isResetting ? 'Mereset...' : 'Reset Data Contoh'}</span>
        </button>
      </div>

      {/* Chained Blocks */}
      <div className="space-y-0">
        {blocks.map((block, idx) => {
          const isGenesis = block.data.type === 'GENESIS';
          const hashMismatch = block.hash !== block.computed_hash;

          return (
            <div key={block.index}>
              <article
                className="card-surface surface-interactive rounded-[10px] p-5"
                style={
                  !block.is_valid
                    ? { borderColor: 'var(--danger-border)' }
                    : undefined
                }
              >
                {/* Block Top Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div
                      className="flex h-7 w-7 items-center justify-center rounded-[6px] border"
                      style={
                        block.is_valid
                          ? {
                              backgroundColor: 'var(--bg-subtle)',
                              borderColor: 'var(--border-subtle)',
                              color: 'var(--text-primary)',
                            }
                          : {
                              backgroundColor: 'var(--danger-bg)',
                              borderColor: 'var(--danger-border)',
                              color: 'var(--danger-text)',
                            }
                      }
                    >
                      <Box className="h-3.5 w-3.5" />
                    </div>
                    <span className="font-mono text-[13px] font-semibold text-[var(--text-primary)]">
                      Blok #{block.index}
                    </span>
                    <span className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                      {isGenesis ? 'Genesis Block' : 'Grade Record'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-muted)]">
                      <Clock className="h-3 w-3" />
                      {block.timestamp}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      Nonce:{' '}
                      <span className="text-[var(--text-primary)] font-medium">{block.nonce}</span>
                    </span>
                  </div>

                  {block.is_valid ? (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: 'var(--success-bg)',
                        borderColor: 'var(--success-border)',
                        color: 'var(--success-text)',
                      }}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Blok Valid</span>
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: 'var(--danger-bg)',
                        borderColor: 'var(--danger-border)',
                        color: 'var(--danger-text)',
                      }}
                    >
                      <ShieldAlert className="h-3 w-3" />
                      <span>Blok Tidak Valid</span>
                    </span>
                  )}
                </div>

                {/* Payload Content */}
                <div className="mt-4">
                  {block.data.type === 'GENESIS' ? (
                    <p className="text-[13px] text-[var(--text-secondary)]">{block.data.message}</p>
                  ) : (
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 text-[12px]">
                      <div>
                        <div className="text-[var(--text-muted)]">Mahasiswa</div>
                        <div className="mt-0.5 font-medium text-[var(--text-primary)]">
                          {block.data.nama_mahasiswa}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                          {block.data.nim}
                        </div>
                      </div>
                      <div>
                        <div className="text-[var(--text-muted)]">Mata Kuliah</div>
                        <div className="mt-0.5 font-medium text-[var(--text-primary)]">
                          {block.data.mata_kuliah}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                          {block.data.kode_mk} · {block.data.sks} SKS
                        </div>
                      </div>
                      <div>
                        <div className="text-[var(--text-muted)]">Nilai</div>
                        <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[13px] font-semibold text-[var(--text-primary)]">
                          <span>{block.data.nilai_angka}</span>
                          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)]">
                            {block.data.nilai_huruf}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="text-[var(--text-muted)]">Dosen &amp; Semester</div>
                        <div className="mt-0.5 text-[var(--text-secondary)]">
                          {block.data.dosen}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {block.data.semester}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Hash Matrix (stacked cleanly so 64-char hashes never clip awkwardly) */}
                <div className="mt-4 space-y-2.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)]">
                      <Link2 className="h-3 w-3" />
                      <span>Previous Hash</span>
                    </div>
                    <div className="break-all font-mono text-[11px] text-[var(--text-muted)]">
                      {block.previous_hash}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1 border-t border-[var(--border-subtle)] pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)]">
                      <Hash className="h-3 w-3" />
                      <span>Stored Hash</span>
                    </div>
                    <div className="break-all font-mono text-[11px] text-[var(--text-primary)]">
                      {block.hash}
                    </div>
                  </div>

                  {hashMismatch && (
                    <div
                      className="flex flex-col gap-1 border-t pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      style={{ borderColor: 'var(--danger-border)' }}
                    >
                      <div
                        className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.04em]"
                        style={{ color: 'var(--danger-text)' }}
                      >
                        <AlertTriangle className="h-3 w-3" />
                        <span>Computed Hash</span>
                      </div>
                      <div
                        className="break-all font-mono text-[11px]"
                        style={{ color: 'var(--danger-text)' }}
                      >
                        {block.computed_hash}
                      </div>
                    </div>
                  )}
                </div>

                {/* Validation Failure Reasons */}
                {block.reasons.length > 0 && (
                  <ul
                    className="mt-3 space-y-1.5 text-[12px]"
                    style={{ color: 'var(--danger-text)' }}
                  >
                    {block.reasons.map((reason) => (
                      <li key={reason} className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>

              {/* Vertical Chain Connector */}
              {idx < blocks.length - 1 && (
                <div className="flex items-center justify-center py-2">
                  <div className="flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-mono text-[var(--text-muted)]">
                    <ArrowDown className="h-3 w-3" />
                    <span>linked</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
