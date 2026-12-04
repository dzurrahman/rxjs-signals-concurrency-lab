/** Konfigurasi koneksi ke server transaksi. */

import { environment } from '../../environments/environment';

export const QUERY = {
  remote: 'remote',
  remoteValue: '1',
  base: 'base',
} as const;

export const API = {
  transaction: '/api/transaction',
  config: '/config',
  reset: '/reset',
  stats: '/stats',
  health: '/health',
} as const;

function params(): URLSearchParams {
  return typeof window === 'undefined'
    ? new URLSearchParams()
    : new URLSearchParams(window.location.search);
}

/** Aktif bila halaman dibuka dengan ?remote=1. */
export function isRemote(): boolean {
  return params().get(QUERY.remote) === QUERY.remoteValue;
}

/** Alamat server; dapat ditimpa dengan ?base=http://host:port. */
export function serverBase(): string {
  return params().get(QUERY.base) ?? environment.apiBase;
}
