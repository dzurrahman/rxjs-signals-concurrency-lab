# Artefak perangkat lunak: Manajemen State Reaktif RxJS dan Angular Signals

Repositori: <https://github.com/dzurrahman/rxjs-signals-concurrency-lab>

Arsip ber-DOI: **10.5281/zenodo.24816088** (DOI konsep; versi terakhir v1.0.1)

Repositori ini memuat **prototipe dan perangkat eksperimen** untuk mengukur
konsekuensi operator penggabungan RxJS terhadap konkurensi transaksi. Naskah artikel
tidak disertakan.

## Isi

| Direktori | Isi |
|---|---|
| `purwarupa/` | Aplikasi Angular 22.3.2 + `@ngrx/signals` (clean architecture) |
| `purwarupa/scripts/` | `harness.mjs` (Playwright) dan `screenshot.mjs` |
| `eksperimen/` | Data mentah `hasil-S1..S4.csv`, `gagal-S1..S4.csv`, dan `analisis.py` |

## Prasyarat

- Node.js 22+ dan npm
- Python 3.11+ dengan `pandas`, `scipy`, `numpy`

## Reproduksi

```bash
# 1. pasang dependensi
cd purwarupa
npm ci

# 2. jalankan aplikasi
npx ng serve --port 4200 --host 127.0.0.1

# 3. jalankan eksperimen (terminal lain)
node scripts/harness.mjs --serve=false --scenarios=S1 --reps=30 --warmup=3 --out=../eksperimen/hasil-S1.csv
# ulangi untuk S2, S3, S4

# 4. analisis
python ../eksperimen/analisis.py --input "../eksperimen/hasil-S*.csv" --out ../eksperimen
```

## Mode jaringan

Alamat server tidak disertakan di repositori. Salin
`purwarupa/src/environments/environment.local.example.ts` menjadi `environment.local.ts`,
isi `apiBase`, lalu jalankan `npx ng serve --configuration local`. Berkas
`environment.local.ts` dan `proxy.conf.json` diabaikan git.

## Lisensi

MIT — lihat [LICENSE](LICENSE).
