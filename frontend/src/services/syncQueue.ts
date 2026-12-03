import { api } from './api';

export const SYNC_QUEUE_KEY = 'LMS_SYNC_QUEUE_V1';

export type SyncActionType = 'progress' | 'jobApply' | 'profileUpdate' | 'proofSubmit';

export interface SyncQueueItem {
  id: string;
  type: SyncActionType;
  payload: any;
  createdAt: number;
}

export function getSyncQueue(): SyncQueueItem[] {
  try {
    const raw = localStorage.getItem(SYNC_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSyncQueue(items: SyncQueueItem[]) {
  try {
    localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('lms-sync-queue-updated', { detail: items.length }));
  } catch (e) {
    console.error('Failed to persist sync queue', e);
  }
}

export function enqueueSyncAction(type: SyncActionType, payload: any) {
  const queue = getSyncQueue();
  queue.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    payload,
    createdAt: Date.now()
  });
  saveSyncQueue(queue);
}

let isFlushing = false;

export async function flushSyncQueue(): Promise<{ synced: number; remaining: number }> {
  if (isFlushing) return { synced: 0, remaining: getSyncQueue().length };
  const queue = getSyncQueue();
  if (queue.length === 0) return { synced: 0, remaining: 0 };

  isFlushing = true;
  const remaining: SyncQueueItem[] = [];
  let synced = 0;

  for (const item of queue) {
    try {
      let ok = false;
      if (item.type === 'progress') {
        const res = await api.syncProgress(
          item.payload.trackId || '',
          item.payload.progress || 0,
          item.payload.xpEarned || 0
        );
        ok = !res.isOffline;
      } else if (item.type === 'jobApply') {
        const res = await api.applyJob(item.payload.jobId);
        ok = !res.isOffline;
      } else if (item.type === 'profileUpdate') {
        const res = await api.updateProfile(item.payload);
        ok = !res.isOffline;
      } else if (item.type === 'proofSubmit') {
        const res = await api.submitProof(item.payload);
        ok = !res.isOffline;
      }

      if (ok) {
        synced += 1;
      } else {
        remaining.push(item);
      }
    } catch {
      remaining.push(item);
    }
  }

  saveSyncQueue(remaining);
  isFlushing = false;
  return { synced, remaining: remaining.length };
}
