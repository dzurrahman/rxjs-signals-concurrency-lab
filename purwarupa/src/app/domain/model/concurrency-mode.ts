export type ConcurrencyMode = 'uncontrolled' | 'exhaust' | 'switch' | 'concat' | 'merge';

export interface ModeDescriptor {
  value: ConcurrencyMode;
  label: string;
  operator: string;
  role: string;
}

export const CONCURRENCY_MODES: readonly ModeDescriptor[] = [
  { value: 'uncontrolled', label: 'naif (tanpa kendali)', operator: 'mergeMap', role: 'pembanding' },
  { value: 'exhaust', label: 'exhaustMap', operator: 'exhaustMap', role: 'submit pembayaran' },
  { value: 'switch', label: 'switchMap', operator: 'switchMap', role: 'pencarian' },
  { value: 'concat', label: 'concatMap', operator: 'concatMap', role: 'antrean sinkronisasi' },
  { value: 'merge', label: 'mergeMap', operator: 'mergeMap', role: 'tugas paralel' },
];
