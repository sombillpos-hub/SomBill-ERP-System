// Offline POS Queue & Auto-Sync Engine (idempotent clientRef → POST /api/v1/pos/sales).
import { sombillApi } from '@/lib/sombill-api';

const QUEUE_KEY = 'sombill-offline-pos-queue';

export interface OfflineSaleItem {
  clientRef: string;
  queuedAt: string;
  total: number;
  customer?: string;
  payload: Record<string, unknown>;
}

const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((fn) => fn());
}

export function subscribeOfflineQueue(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function listOfflineSales(): OfflineSaleItem[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as OfflineSaleItem[]) : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineSale(item: Omit<OfflineSaleItem, 'queuedAt'>): OfflineSaleItem {
  const next: OfflineSaleItem = { ...item, queuedAt: new Date().toISOString() };
  const cur = listOfflineSales();
  cur.push(next);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(cur));
  emit();
  return next;
}

export async function syncOfflineSales(): Promise<{ synced: number; remaining: number }> {
  const cur = listOfflineSales();
  if (cur.length === 0 || !navigator.onLine) {
    return { synced: 0, remaining: cur.length };
  }
  const remaining: OfflineSaleItem[] = [];
  let synced = 0;
  for (const item of cur) {
    try {
      await sombillApi.post('/pos/sales', { ...item.payload, clientRef: item.clientRef });
      synced++;
    } catch {
      remaining.push(item);
    }
  }
  localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
  emit();
  return { synced, remaining: remaining.length };
}
