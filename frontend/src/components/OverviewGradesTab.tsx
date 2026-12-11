import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Plus,
  Search,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { createGradeBlock } from '../lib/api';
import { previewLetterGrade, shortHash, splitTimestamp } from '../lib/utils';
import type { AddGradeResponse, GradeRecord } from '../types/blockchain';

interface OverviewGradesTabProps {
  grades: GradeRecord[];
  chainValid: boolean;
  onBlockCreated: () => Promise<void>;
  onInspectHash: (hash: string) => void;
}

const INITIAL_FORM = {
  nim: '',
  nama_mahasiswa: '',
  kode_mk: '',
  mata_kuliah: '',
  sks: '3',
  semester: 'Ganjil 2026/2027',
  nilai_angka: '',
  dosen: '',
};

export function OverviewGradesTab({
  grades,
  chainValid,
  onBlockCreated,
  onInspectHash,
}: OverviewGradesTabProps) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [lastMined, setLastMined] = useState<AddGradeResponse | null>(null);
  const [filterText, setFilterText] = useState('');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const letterPreview = previewLetterGrade(form.nilai_angka);

  const filteredGrades = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const reversed = grades.slice().reverse();
    if (!q) return reversed;
    return reversed.filter(
      (g) =>
        g.nim.toLowerCase().includes(q) ||
        g.nama_mahasiswa.toLowerCase().includes(q) ||
        g.mata_kuliah.toLowerCase().includes(q) ||
        g.kode_mk.toLowerCase().includes(q) ||
        g.hash.toLowerCase().includes(q),
    );
  }, [grades, filterText]);

  const handleChange = (field: keyof typeof INITIAL_FORM, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await createGradeBlock({
        nim: form.nim.trim(),
        nama_mahasiswa: form.nama_mahasiswa.trim(),
        kode_mk: form.kode_mk.trim(),
        mata_kuliah: form.mata_kuliah.trim(),
        sks: Number(form.sks),
        semester: form.semester.trim(),
        nilai_angka: Number(form.nilai_angka),
        dosen: form.dosen.trim(),
      });
      setLastMined(response);
      setForm(INITIAL_FORM);
      toast.success(`Blok #${response.block.index} berhasil di-mining (${response.mining_ms} ms)`);
      await onBlockCreated();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan blok nilai.';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyHash = async (hash: string) => {
    try {
      await navigator.clipboard.writeText(hash);
      setCopiedHash(hash);
      toast.success('Hash blok disalin ke clipboard');
      window.setTimeout(() => {
        setCopiedHash((prev) => (prev === hash ? null : prev));
      }, 1800);
    } catch {
      toast.info(`Hash: ${hash}`);
    }
  };

  const labelClass = 'text-[12px] font-medium text-[var(--text-secondary)]';

  return (
    <div className="animate-panel-enter grid grid-cols-1 gap-5 xl:grid-cols-[400px_minmax(0,1fr)] items-start">
      {/* Left Column: Mining Form */}
      <div className="card-surface rounded-[10px] p-5">
        <div className="mb-5">
          <h2 className="text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
            Input Nilai &amp; Mining Blok
          </h2>
          <p className="mt-1 text-[12px] text-[var(--text-muted)]">
            Nilai akan di-hash dengan SHA-256 dan melewati Proof of Work sebelum masuk ke rantai.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="nim" className={labelClass}>
                NIM
              </label>
              <input
                id="nim"
                type="text"
                required
                value={form.nim}
                onChange={(e) => handleChange('nim', e.target.value)}
                placeholder="210101003"
                className="input-field font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="kode_mk" className={labelClass}>
                Kode MK
              </label>
              <input
                id="kode_mk"
                type="text"
                required
                value={form.kode_mk}
                onChange={(e) => handleChange('kode_mk', e.target.value)}
                placeholder="IF405"
                className="input-field font-mono uppercase"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="nama_mahasiswa" className={labelClass}>
              Nama Mahasiswa
            </label>
            <input
              id="nama_mahasiswa"
              type="text"
              required
              value={form.nama_mahasiswa}
              onChange={(e) => handleChange('nama_mahasiswa', e.target.value)}
              placeholder="Budi Doremi"
              className="input-field"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="mata_kuliah" className={labelClass}>
              Mata Kuliah
            </label>
            <input
              id="mata_kuliah"
              type="text"
              required
              value={form.mata_kuliah}
              onChange={(e) => handleChange('mata_kuliah', e.target.value)}
              placeholder="Keamanan Jaringan"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor="sks" className={labelClass}>
                SKS
              </label>
              <input
                id="sks"
                type="number"
                min={1}
                max={6}
                required
                value={form.sks}
                onChange={(e) => handleChange('sks', e.target.value)}
                className="input-field font-mono"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="semester" className={labelClass}>
                Semester
              </label>
              <input
                id="semester"
                type="text"
                required
                value={form.semester}
                onChange={(e) => handleChange('semester', e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="nilai_angka" className={labelClass}>
                  Nilai Angka
                </label>
                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-primary)]">
                  Huruf: {letterPreview}
                </span>
              </div>
              <input
                id="nilai_angka"
                type="number"
                min={0}
                max={100}
                step="0.5"
                required
                value={form.nilai_angka}
                onChange={(e) => handleChange('nilai_angka', e.target.value)}
                placeholder="0 – 100"
                className="input-field font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dosen" className={labelClass}>
                Dosen Pengampu
              </label>
              <input
                id="dosen"
                type="text"
                required
                value={form.dosen}
                onChange={(e) => handleChange('dosen', e.target.value)}
                placeholder="Dr. Budi Santoso"
                className="input-field"
              />
            </div>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={submitting || !chainValid}
              className="btn-tactile btn-primary flex w-full items-center justify-center gap-2 rounded-[6px] px-4 py-2 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Cpu className="h-4 w-4 animate-spin" />
                  <span>Mining Blok...</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" strokeWidth={2.2} />
                  <span>Simpan &amp; Mining Blok</span>
                </>
              )}
            </button>
            {!chainValid && (
              <p className="mt-2 text-[11px]" style={{ color: 'var(--danger-text)' }}>
                Penambahan blok dinonaktifkan saat rantai rusak. Pulihkan data terlebih dahulu.
              </p>
            )}
          </div>
        </form>

        {/* Mining Receipt */}
        {lastMined && (
          <div
            className="mt-4 rounded-[8px] border p-3.5 text-[12px]"
            style={{
              backgroundColor: 'var(--success-bg)',
              borderColor: 'var(--success-border)',
            }}
          >
            <div
              className="flex items-center gap-2 font-medium"
              style={{ color: 'var(--success-text)' }}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Blok #{lastMined.block.index} berhasil ditambahkan</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
              <div>
                <span className="text-[var(--text-muted)]">PoW Time: </span>
                <span className="text-[var(--text-primary)]">{lastMined.mining_ms} ms</span>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Nonce: </span>
                <span className="text-[var(--text-primary)]">{lastMined.block.nonce}</span>
              </div>
            </div>
            <div className="mt-2 truncate font-mono text-[11px] text-[var(--text-secondary)]">
              {lastMined.block.hash}
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Grades Ledger Table */}
      <div className="card-surface rounded-[10px] overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Ledger Nilai Mahasiswa
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
              Salin hash blok atau klik ikon panah untuk mengaudit keaslian data.
            </p>
          </div>

          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter NIM, nama, MK..."
              className="input-field !py-1.5 !pl-8 !text-[12px]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                <th className="py-2.5 pl-5 pr-3">Blok</th>
                <th className="px-3 py-2.5">Mahasiswa</th>
                <th className="px-3 py-2.5">Mata Kuliah</th>
                <th className="px-3 py-2.5">Nilai</th>
                <th className="px-3 py-2.5">Hash Blok</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-[13px]">
              {filteredGrades.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[13px] text-[var(--text-muted)]">
                    Tidak ada catatan nilai yang cocok.
                  </td>
                </tr>
              ) : (
                filteredGrades.map((g) => {
                  const ts = splitTimestamp(g.timestamp);
                  const isCopied = copiedHash === g.hash;

                  return (
                    <tr
                      key={g.block_index}
                      className="transition-colors duration-100 hover:bg-[var(--bg-hover)]"
                    >
                      <td className="whitespace-nowrap py-3.5 pl-5 pr-3 align-top">
                        <div className="font-mono text-[12px] font-medium text-[var(--text-primary)]">
                          #{g.block_index}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                          {ts.time || ts.date}
                        </div>
                      </td>

                      <td className="px-3 py-3.5 align-top">
                        <div className="font-medium text-[var(--text-primary)] leading-snug">
                          {g.nama_mahasiswa}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                          {g.nim}
                        </div>
                      </td>

                      <td className="px-3 py-3.5 align-top">
                        <div className="font-medium text-[var(--text-primary)] leading-snug">
                          {g.mata_kuliah}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                          <span className="font-mono">{g.kode_mk}</span> · {g.sks} SKS · {g.dosen}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3 py-3.5 align-top">
                        <div className="inline-flex items-center gap-1.5">
                          <span className="font-mono text-[13px] font-semibold text-[var(--text-primary)] tabular-nums">
                            {g.nilai_angka}
                          </span>
                          <span className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-primary)]">
                            {g.nilai_huruf}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3 py-3.5 align-top">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopyHash(g.hash)}
                            title="Salin hash SHA-256 penuh"
                            className="btn-tactile inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2 py-1 font-mono text-[11px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <span>{shortHash(g.hash, 8, 6)}</span>
                            {isCopied ? (
                              <Check className="h-3 w-3" style={{ color: 'var(--success-text)' }} />
                            ) : (
                              <Copy className="h-3 w-3 text-[var(--text-muted)]" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onInspectHash(g.hash)}
                            title="Audit di Verifikasi Transkrip"
                            className="btn-tactile rounded-[5px] border border-transparent p-1 text-[var(--text-muted)] hover:border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>

                      <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right align-top">
                        {g.is_valid ? (
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium"
                            style={{
                              backgroundColor: 'var(--success-bg)',
                              borderColor: 'var(--success-border)',
                              color: 'var(--success-text)',
                            }}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Valid</span>
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium"
                            style={{
                              backgroundColor: 'var(--danger-bg)',
                              borderColor: 'var(--danger-border)',
                              color: 'var(--danger-text)',
                            }}
                          >
                            <XCircle className="h-3 w-3" />
                            <span>Tampered</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
