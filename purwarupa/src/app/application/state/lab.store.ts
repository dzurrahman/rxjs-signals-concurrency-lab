import { computed } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import { Transaction, TransactionStatus } from '../../domain/model/transaction';

interface LabState {
  items: Transaction[];
  status: 'idle' | 'running' | 'done';
  lastQuery: string;
  lastResult: string;
  syncOrder: string[];
}

const initial: LabState = {
  items: [],
  status: 'idle',
  lastQuery: '',
  lastResult: '',
  syncOrder: [],
};

/**
 * State terpusat berbasis signal. Seluruh tampilan membaca dari sini;
 * pembaruan hanya memicu render pada komponen yang bergantung padanya.
 */
export const LabStore = signalStore(
  { providedIn: 'root' },
  withState(initial),
  withComputed(({ items }) => ({
    total: computed(() => items().length),
    pending: computed(() => items().filter((t) => t.status === 'pending').length),
    ok: computed(() => items().filter((t) => t.status === 'ok').length),
    failed: computed(() => items().filter((t) => t.status === 'failed').length),
    cancelled: computed(() => items().filter((t) => t.status === 'cancelled').length),
  })),
  withMethods((store) => {
    let nextId = 1;
    return {
      add(reference: string): number {
        const id = nextId++;
        patchState(store, {
          items: [
            ...store.items(),
            { id, reference, status: 'pending', startedAt: performance.now() },
          ],
          status: 'running',
        });
        return id;
      },
      settle(id: number, status: TransactionStatus): void {
        patchState(store, {
          items: store.items().map((t) =>
            t.id === id ? { ...t, status, endedAt: performance.now() } : t,
          ),
        });
      },
      setQuery(query: string): void {
        patchState(store, { lastQuery: query });
      },
      setResult(result: string): void {
        patchState(store, { lastResult: result });
      },
      pushSync(label: string): void {
        patchState(store, { syncOrder: [...store.syncOrder(), label] });
      },
      setStatus(status: LabState['status']): void {
        patchState(store, { status });
      },
      reset(): void {
        nextId = 1;
        patchState(store, { ...initial, items: [], syncOrder: [] });
      },
    };
  }),
);
