export function shortHash(hash: string, prefixLen = 10, suffixLen = 6): string {
  if (!hash) return '-';
  if (hash.length <= prefixLen + suffixLen + 3) return hash;
  return `${hash.slice(0, prefixLen)}...${hash.slice(-suffixLen)}`;
}

export function previewLetterGrade(raw: string | number): string {
  const value = typeof raw === 'number' ? raw : parseFloat(raw);
  if (Number.isNaN(value) || value < 0 || value > 100) return '-';
  if (value >= 85) return 'A';
  if (value >= 80) return 'AB';
  if (value >= 70) return 'B';
  if (value >= 65) return 'BC';
  if (value >= 55) return 'C';
  if (value >= 40) return 'D';
  return 'E';
}

export function splitTimestamp(ts: string): { date: string; time: string } {
  const parts = ts.trim().split(/\s+/);
  return {
    date: parts[0] || ts,
    time: parts[1] || '',
  };
}
