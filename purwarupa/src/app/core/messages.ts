/** Katalog pesan dan label yang dipakai antarmuka serta adapter. */

export const LOCALE = 'id-ID';

export const MESSAGES = {
  error: {
    network: 'jaringan gagal',
    elementNotFound: (selector: string) => `elemen tidak ditemukan: ${selector}`,
  },
} as const;

export const LABELS = {
  payment: (amount: number) => `Rp ${amount.toLocaleString(LOCALE)}`,
  search: (query: string) => `cari: ${query}`,
  sync: (index: number) => `sync-${index}`,
  task: (index: number) => `tugas-${index}`,
  paymentTag: (value: number) => `bayar-${value}`,
  searchTag: (value: string) => `cari-${value}`,
  taskTag: (value: number) => `tugas-${value}`,
} as const;
