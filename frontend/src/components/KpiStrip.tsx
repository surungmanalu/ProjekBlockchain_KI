import { Blocks, Cpu, Database, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { ChainValidation } from '../types/blockchain';

interface KpiStripProps {
  validation: ChainValidation | null;
  totalGrades: number;
}

export function KpiStrip({ validation, totalGrades }: KpiStripProps) {
  const isValid = validation?.is_valid ?? true;

  const cards = [
    {
      label: 'Total Blok',
      value: String(validation?.total_blocks ?? 0),
      sub: 'Termasuk Genesis Block',
      icon: Blocks,
      tone: 'neutral' as const,
    },
    {
      label: 'Nilai Tercatat',
      value: String(totalGrades),
      sub: 'Tersimpan permanen di ledger',
      icon: Database,
      tone: 'neutral' as const,
    },
    {
      label: 'Konsensus & Hash',
      value: 'SHA-256',
      sub: `Proof of Work (Difficulty ${validation?.difficulty ?? 3})`,
      icon: Cpu,
      tone: 'neutral' as const,
    },
    {
      label: 'Status Integritas',
      value: isValid ? 'VALID' : 'RUSAK',
      sub: isValid
        ? 'Seluruh hash & tautan cocok'
        : `Blok terdampak: #${validation?.invalid_indices.join(', #')}`,
      icon: isValid ? ShieldCheck : ShieldAlert,
      tone: isValid ? ('success' as const) : ('danger' as const),
    },
  ];

  return (
    <section
      className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
      aria-label="Ringkasan Blockchain"
    >
      {cards.map((card, index) => {
        const Icon = card.icon;
        const toneColor =
          card.tone === 'success'
            ? 'var(--success-text)'
            : card.tone === 'danger'
              ? 'var(--danger-text)'
              : 'var(--text-primary)';
        const iconColor =
          card.tone === 'success'
            ? 'var(--success-text)'
            : card.tone === 'danger'
              ? 'var(--danger-text)'
              : 'var(--text-muted)';

        return (
          <div
            key={card.label}
            style={{ animationDelay: `${index * 45}ms` }}
            className="animate-card-enter card-surface surface-interactive rounded-[10px] p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[var(--text-muted)]">{card.label}</span>
              <Icon className="h-4 w-4" style={{ color: iconColor }} strokeWidth={1.75} />
            </div>

            <div className="mt-2.5 flex items-baseline gap-2">
              <span
                className="text-[22px] font-semibold tracking-[-0.03em] tabular-nums leading-none"
                style={{ color: toneColor }}
              >
                {card.value}
              </span>
            </div>

            <p className="mt-1.5 truncate text-[12px] text-[var(--text-muted)]">{card.sub}</p>
          </div>
        );
      })}
    </section>
  );
}
