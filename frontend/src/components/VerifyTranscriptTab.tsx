import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileSearch,
  Hash,
  Search,
  ShieldCheck,
  ShieldX,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { verifyTranscript } from '../lib/api';
import type { GradeRecord, VerifyResponse } from '../types/blockchain';

interface VerifyTranscriptTabProps {
  grades: GradeRecord[];
  initialQuery?: string | null;
  onConsumeInitialQuery?: () => void;
}

export function VerifyTranscriptTab({
  grades,
  initialQuery,
  onConsumeInitialQuery,
}: VerifyTranscriptTabProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const quickNims = useMemo(() => {
    const unique = Array.from(new Set(grades.map((g) => g.nim)));
    return unique.slice(0, 4);
  }, [grades]);

  const executeVerify = async (targetQuery: string) => {
    const cleaned = targetQuery.trim();
    if (!cleaned) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await verifyTranscript(cleaned);
      setResult(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal memverifikasi data.';
      setErrorMsg(message);
      setResult(null);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      void executeVerify(initialQuery);
      onConsumeInitialQuery?.();
    }
  }, [initialQuery, onConsumeInitialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void executeVerify(query);
  };

  return (
    <div className="animate-panel-enter space-y-5">
      {/* Search Console Card */}
      <div className="card-surface rounded-[10px] p-5">
        <div className="mb-4">
          <h2 className="text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
            Verifikasi Keaslian Transkrip &amp; Hash Blok
          </h2>
          <p className="mt-1 text-[12px] text-[var(--text-muted)]">
            Masukkan NIM mahasiswa atau minimal 8 karakter awal Hash Blok SHA-256 untuk memverifikasi integritas catatan di blockchain.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Contoh: 210101001 atau hash SHA-256 blok..."
              className="input-field !pl-9 font-mono placeholder:font-sans"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="btn-tactile btn-primary inline-flex items-center justify-center gap-2 rounded-[6px] px-4 py-2 text-[13px] font-medium disabled:opacity-45 cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{loading ? 'Memverifikasi...' : 'Verifikasi'}</span>
          </button>
        </form>

        {quickNims.length > 0 && (
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-[var(--text-muted)]">Uji cepat NIM:</span>
            {quickNims.map((nim) => (
              <button
                key={nim}
                type="button"
                onClick={() => {
                  setQuery(nim);
                  void executeVerify(nim);
                }}
                className="btn-tactile btn-secondary rounded-[5px] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] cursor-pointer"
              >
                {nim}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error State */}
      {errorMsg && (
        <div
          className="flex items-start gap-3 rounded-[10px] border p-4 text-[13px]"
          style={{
            backgroundColor: 'var(--danger-bg)',
            borderColor: 'var(--danger-border)',
            color: 'var(--danger-text)',
          }}
        >
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Initial Empty State */}
      {!result && !errorMsg && !loading && (
        <div className="flex flex-col items-center justify-center rounded-[10px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] py-14 px-6 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)]">
            <FileSearch className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <p className="mt-3 text-[13px] font-medium text-[var(--text-primary)]">
            Belum ada permintaan verifikasi
          </p>
          <p className="mt-1 max-w-md text-[12px] text-[var(--text-muted)]">
            Masukkan NIM atau salin hash dari tab Overview &amp; Nilai untuk melihat bukti kriptografi SHA-256 setiap mata kuliah.
          </p>
        </div>
      )}

      {/* Result Output */}
      {result && (
        <div className="space-y-4">
          {!result.found ? (
            <div className="card-surface flex items-start gap-3 rounded-[10px] p-4 text-[13px] text-[var(--text-secondary)]">
              <XCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{ color: 'var(--danger-text)' }}
              />
              <div>
                <span className="font-medium text-[var(--text-primary)]">Data tidak ditemukan. </span>
                Tidak ada catatan nilai untuk query{' '}
                <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[12px] text-[var(--text-primary)]">
                  {result.query}
                </code>
                .
              </div>
            </div>
          ) : (
            <>
              {/* Chain Summary Banner */}
              <div
                className="flex items-start gap-3 rounded-[10px] border p-4 text-[13px]"
                style={
                  result.chain_valid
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
                {result.chain_valid ? (
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <div>
                  <span className="font-semibold">
                    {result.chain_valid
                      ? 'Terverifikasi Asli — '
                      : 'Peringatan Integritas — '}
                  </span>
                  {result.chain_valid
                    ? `Ditemukan ${result.records.length} catatan nilai pada rantai blockchain yang utuh dan valid.`
                    : `Ditemukan ${result.records.length} catatan, namun rantai blockchain saat ini terdeteksi mengalami manipulasi.`}
                </div>
              </div>

              {/* Cryptographic Proof Cards */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {result.records.map((rec) => (
                  <div
                    key={rec.block_index}
                    className="card-surface rounded-[10px] p-5"
                    style={
                      !rec.is_valid
                        ? { borderColor: 'var(--danger-border)' }
                        : undefined
                    }
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[12px] font-semibold text-[var(--text-secondary)]">
                            Blok #{rec.block_index}
                          </span>
                          <span className="text-[var(--text-faint)]">/</span>
                          <span className="font-mono text-[12px] text-[var(--text-muted)]">
                            {rec.kode_mk}
                          </span>
                        </div>
                        <h3 className="mt-1 text-[14px] font-semibold text-[var(--text-primary)]">
                          {rec.mata_kuliah}
                        </h3>
                      </div>

                      {rec.is_valid ? (
                        <span
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                          style={{
                            backgroundColor: 'var(--success-bg)',
                            borderColor: 'var(--success-border)',
                            color: 'var(--success-text)',
                          }}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Keaslian Valid</span>
                        </span>
                      ) : (
                        <span
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                          style={{
                            backgroundColor: 'var(--danger-bg)',
                            borderColor: 'var(--danger-border)',
                            color: 'var(--danger-text)',
                          }}
                        >
                          <ShieldX className="h-3 w-3" />
                          <span>Termanipulasi</span>
                        </span>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3.5 text-[12px]">
                      <div>
                        <div className="text-[var(--text-muted)]">Mahasiswa</div>
                        <div className="mt-0.5 font-medium text-[var(--text-primary)]">
                          {rec.nama_mahasiswa}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                          {rec.nim}
                        </div>
                      </div>
                      <div>
                        <div className="text-[var(--text-muted)]">Nilai Akhir</div>
                        <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[14px] font-semibold text-[var(--text-primary)]">
                          <span>{rec.nilai_angka}</span>
                          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)]">
                            {rec.nilai_huruf}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="text-[var(--text-muted)]">Beban &amp; Semester</div>
                        <div className="mt-0.5 text-[var(--text-secondary)]">
                          {rec.sks} SKS · {rec.semester}
                        </div>
                      </div>
                      <div>
                        <div className="text-[var(--text-muted)]">Dosen Pengampu</div>
                        <div className="mt-0.5 text-[var(--text-secondary)]">{rec.dosen}</div>
                      </div>
                    </div>

                    <div className="mt-4 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                        <Hash className="h-3 w-3" />
                        <span>SHA-256 Block Hash</span>
                      </div>
                      <div className="break-all font-mono text-[11px] text-[var(--text-primary)]">
                        {rec.hash}
                      </div>
                      {rec.hash !== rec.computed_hash && (
                        <div className="pt-1.5 border-t border-[var(--border-subtle)]">
                          <div
                            className="text-[11px] font-medium"
                            style={{ color: 'var(--danger-text)' }}
                          >
                            Recomputed Hash (Mismatch)
                          </div>
                          <div
                            className="break-all font-mono text-[11px]"
                            style={{ color: 'var(--danger-text-soft)' }}
                          >
                            {rec.computed_hash}
                          </div>
                        </div>
                      )}
                    </div>

                    {rec.reasons.length > 0 && (
                      <ul
                        className="mt-3 space-y-1.5 text-[12px]"
                        style={{ color: 'var(--danger-text)' }}
                      >
                        {rec.reasons.map((reason) => (
                          <li key={reason} className="flex items-start gap-2">
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>{reason}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
