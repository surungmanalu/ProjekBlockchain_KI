import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Cpu,
  Fingerprint,
  GitBranch,
  RotateCcw,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { simulateTamper } from '../lib/api';
import type { GradeRecord, TamperInfo } from '../types/blockchain';

interface AttackSimulationTabProps {
  grades: GradeRecord[];
  chainValid: boolean;
  isRestoring: boolean;
  onMutated: () => Promise<void>;
  onRestore: () => Promise<void>;
  onOpenExplorer: () => void;
}

export function AttackSimulationTab({
  grades,
  chainValid,
  isRestoring,
  onMutated,
  onRestore,
  onOpenExplorer,
}: AttackSimulationTabProps) {
  const [selectedIndex, setSelectedIndex] = useState<string>('');
  const [newScore, setNewScore] = useState<string>('100');
  const [submitting, setSubmitting] = useState(false);
  const [tamperInfo, setTamperInfo] = useState<TamperInfo | null>(null);

  useEffect(() => {
    if (grades.length > 0 && !grades.some((g) => String(g.block_index) === selectedIndex)) {
      setSelectedIndex(String(grades[0].block_index));
    }
  }, [grades, selectedIndex]);

  useEffect(() => {
    if (chainValid) {
      setTamperInfo(null);
    }
  }, [chainValid]);

  const handleTamper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIndex) return;
    setSubmitting(true);
    try {
      const response = await simulateTamper(Number(selectedIndex), Number(newScore));
      setTamperInfo(response.tamper_info);
      toast.error(`Manipulasi Blok #${response.tamper_info.index} terdeteksi oleh sistem`);
      await onMutated();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menjalankan simulasi.';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const securityMechanisms = [
    {
      step: '01',
      title: 'SHA-256 Hash Integrity',
      desc: 'Setiap blok nilai di-hash deterministik dari NIM, mata kuliah, nilai, timestamp, previous_hash, dan nonce.',
      icon: Fingerprint,
    },
    {
      step: '02',
      title: 'Avalanche Effect',
      desc: 'Mengubah 1 karakter nilai saja langsung menghasilkan hash SHA-256 baru yang sepenuhnya berbeda dari hash tersimpan.',
      icon: Zap,
    },
    {
      step: '03',
      title: 'Cascading Invalidation',
      desc: 'Karena Blok #N+1 menyimpan hash Blok #N sebagai previous_hash, seluruh blok setelah blok yang diubah ikut menjadi tidak valid.',
      icon: GitBranch,
    },
    {
      step: '04',
      title: 'Proof of Work Cost',
      desc: 'Untuk memalsukan data secara meyakinkan, penyerang harus menambang ulang blok target beserta seluruh blok berikutnya.',
      icon: Cpu,
    },
  ];

  return (
    <div className="animate-panel-enter grid grid-cols-1 gap-5 lg:grid-cols-2 items-start">
      {/* Left: Tamper Control Console */}
      <div className="card-surface rounded-[10px] p-5">
        <div className="mb-5">
          <div
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
            style={{
              backgroundColor: 'var(--danger-bg)',
              borderColor: 'var(--danger-border)',
              color: 'var(--danger-text)',
            }}
          >
            <ShieldAlert className="h-3 w-3" />
            <span>Audit Keamanan Interaktif</span>
          </div>
          <h2 className="mt-2.5 text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
            Simulasi Serangan Manipulasi Data (Tampering)
          </h2>
          <p className="mt-1 text-[12px] text-[var(--text-muted)]">
            Ubah paksa nilai mahasiswa langsung pada storage lokal tanpa mining ulang untuk melihat mekanisme deteksi integritas secara real-time.
          </p>
        </div>

        <form onSubmit={handleTamper} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="tamper-block"
              className="text-[12px] font-medium text-[var(--text-secondary)]"
            >
              Target Blok Nilai
            </label>
            <select
              id="tamper-block"
              value={selectedIndex}
              onChange={(e) => setSelectedIndex(e.target.value)}
              className="input-field"
            >
              {grades.map((g) => (
                <option key={g.block_index} value={g.block_index}>
                  Blok #{g.block_index} — {g.nama_mahasiswa} ({g.nim}) · {g.mata_kuliah} [
                  {g.nilai_angka}/{g.nilai_huruf}]
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="tamper-score"
              className="text-[12px] font-medium text-[var(--text-secondary)]"
            >
              Ubah Paksa Nilai Angka Menjadi (0–100)
            </label>
            <input
              id="tamper-score"
              type="number"
              min={0}
              max={100}
              step="0.5"
              required
              value={newScore}
              onChange={(e) => setNewScore(e.target.value)}
              className="input-field font-mono"
            />
          </div>

          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
            <button
              type="submit"
              disabled={submitting || grades.length === 0}
              className="btn-tactile btn-danger inline-flex flex-1 items-center justify-center gap-2 rounded-[6px] px-4 py-2 text-[13px] font-medium disabled:opacity-45 cursor-pointer"
            >
              <Zap className="h-4 w-4" />
              <span>{submitting ? 'Menjalankan...' : 'Jalankan Simulasi Manipulasi'}</span>
            </button>

            <button
              type="button"
              onClick={() => void onRestore()}
              disabled={isRestoring}
              className="btn-tactile btn-secondary inline-flex items-center justify-center gap-2 rounded-[6px] px-4 py-2 text-[13px] font-medium disabled:opacity-45 cursor-pointer"
            >
              <RotateCcw className={`h-4 w-4 ${isRestoring ? 'animate-spin' : ''}`} />
              <span>Pulihkan Data Asli</span>
            </button>
          </div>
        </form>

        {/* Live Hash Diff Card */}
        {tamperInfo && (
          <div
            className="mt-5 rounded-[8px] border p-4 space-y-3"
            style={{
              backgroundColor: 'var(--danger-bg)',
              borderColor: 'var(--danger-border)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div
                className="flex items-center gap-2 text-[13px] font-semibold"
                style={{ color: 'var(--danger-text)' }}
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Manipulasi Terdeteksi pada Blok #{tamperInfo.index}</span>
              </div>
              <button
                type="button"
                onClick={onOpenExplorer}
                className="btn-tactile inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-primary)] underline-offset-2 hover:underline cursor-pointer"
              >
                <span>Buka Explorer</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="flex items-center gap-2 font-mono text-[12px] text-[var(--text-primary)]">
              <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5">
                {tamperInfo.old_nilai}
              </span>
              <ArrowRight className="h-3.5 w-3.5" style={{ color: 'var(--danger-text)' }} />
              <span
                className="rounded border px-2 py-0.5 font-semibold"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--danger-border)',
                  color: 'var(--danger-text)',
                }}
              >
                {tamperInfo.new_nilai}
              </span>
            </div>

            <div className="space-y-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-[11px]">
              <div>
                <div className="text-[var(--text-muted)]">Stored Hash (Asli)</div>
                <div className="mt-0.5 break-all font-mono text-[var(--text-primary)]">
                  {tamperInfo.stored_hash}
                </div>
              </div>
              <div className="border-t border-[var(--border-subtle)] pt-2">
                <div style={{ color: 'var(--danger-text)' }}>
                  Recomputed SHA-256 (Avalanche Effect)
                </div>
                <div
                  className="mt-0.5 break-all font-mono"
                  style={{ color: 'var(--danger-text)' }}
                >
                  {tamperInfo.computed_hash}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right: Cryptographic Defense Architecture */}
      <div className="card-surface rounded-[10px] p-5">
        <div className="mb-5">
          <h2 className="text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
            Bagaimana Blockchain Mendeteksi Manipulasi?
          </h2>
          <p className="mt-1 text-[12px] text-[var(--text-muted)]">
            Empat lapisan pengamanan kriptografi yang bekerja otomatis setiap kali data diaudit.
          </p>
        </div>

        <div className="space-y-3">
          {securityMechanisms.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex items-start gap-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3.5"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {item.step}
                    </span>
                    <h3 className="text-[13px] font-medium text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed text-[var(--text-muted)]">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
