export type TransactionStatus = 'pending' | 'ok' | 'failed' | 'cancelled';

export type CallKind = 'submit' | 'search' | 'sync' | 'parallel';

export interface Transaction {
  id: number;
  reference: string;
  status: TransactionStatus;
  startedAt: number;
  endedAt?: number;
}

export interface CallRecord {
  id: number;
  kind: CallKind;
  label: string;
  start: number;
  end: number;
  status: TransactionStatus;
}

/** Hasil satu permintaan yang sudah diselesaikan atau gagal. */
export interface SettledCall {
  id: number;
  kind: CallKind;
  status: TransactionStatus;
  value: string;
}

/** Satu pemicu dari antarmuka. */
export interface Emit<T> {
  id: number;
  value: T;
}
