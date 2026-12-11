import type {
  ActionMessageResponse,
  AddGradeResponse,
  ChainResponse,
  NewGradeInput,
  TamperResponse,
  VerifyResponse,
} from '../types/blockchain';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const payload = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error(payload.error || `Request gagal (${response.status})`);
  }
  return payload;
}

export function fetchChainState(): Promise<ChainResponse> {
  return requestJson<ChainResponse>('/api/chain');
}

export function createGradeBlock(input: NewGradeInput): Promise<AddGradeResponse> {
  return requestJson<AddGradeResponse>('/api/grades', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

export function verifyTranscript(query: string): Promise<VerifyResponse> {
  return requestJson<VerifyResponse>(`/api/verify?q=${encodeURIComponent(query)}`);
}

export function simulateTamper(index: number, nilai_angka: number): Promise<TamperResponse> {
  return requestJson<TamperResponse>('/api/tamper', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ index, nilai_angka }),
  });
}

export function restoreBlockchain(): Promise<ActionMessageResponse> {
  return requestJson<ActionMessageResponse>('/api/restore', {
    method: 'POST',
  });
}

export function resetBlockchainDemo(): Promise<ActionMessageResponse> {
  return requestJson<ActionMessageResponse>('/api/reset', {
    method: 'POST',
  });
}
