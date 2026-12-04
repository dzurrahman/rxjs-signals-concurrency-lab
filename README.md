# RxJS Signals Concurrency Lab

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24816088.svg)](https://doi.org/10.5281/zenodo.24816088)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Prototipe Angular 22 dengan `@ngrx/signals` dan harness Playwright untuk mengukur
konsekuensi operator penggabungan RxJS terhadap konkurensi transaksi pada aplikasi web.
Empat operator diuji pada empat peran: `exhaustMap` (submit pembayaran), `switchMap`
(pencarian), `concatMap` (antrean sinkronisasi), dan `mergeMap` (tugas paralel), dengan
`mergeMap` tanpa kendali sebagai kondisi naif.

## Temuan utama

Dari 100 klik pada skenario pembayaran:

| Kondisi | Permintaan | Aksi dibuang | Dibatalkan | Selesai |
|---|---:|---:|---:|---:|
| Naif (`mergeMap`) | 100 | 0 | 0 | 100 |
| `exhaustMap` | 8 | 92 | 0 | 8 |
| `switchMap` | 100 | 0 | 99 | 1 |
| `concatMap` | 21 | 0 | 0 | 21 |

Latensi p95 hampir seragam (~250 ms) di semua kondisi; biaya antrean muncul sebagai aksi
yang belum dimulai, bukan sebagai latensi per permintaan.

## Struktur

| Direktori | Isi |
|---|---|
| `purwarupa/` | Aplikasi Angular 22.3.2 + `@ngrx/signals` (clean architecture) |
| `purwarupa/scripts/harness.mjs` | Harness eksperimen (Playwright) |
| `purwarupa/scripts/screenshot.mjs` | Tangkapan layar dasbor |
| `eksperimen/` | Data mentah `hasil-S1..S4.csv`, `gagal-S1..S4.csv`, dan `analisis.py` |

## Kebutuhan

- Node.js 22+ dan npm
- Python 3.11+ dengan `pandas`, `scipy`, `numpy`

## Menjalankan

```bash
cd purwarupa
npm ci
npx ng serve --port 4200 --host 127.0.0.1
```

Di terminal lain:

```bash
cd purwarupa
node scripts/harness.mjs --serve=false --scenarios=S1 --reps=30 --warmup=3 --out=../eksperimen/hasil-S1.csv
# ulangi untuk S2, S3, S4
```

Analisis:

```bash
python eksperimen/analisis.py --input "eksperimen/hasil-S*.csv" --out eksperimen
```

Kondisi kegagalan 20%:

```bash
node scripts/harness.mjs --serve=false --scenarios=S1 --reps=10 --warmup=1 --failure=20 --out=../eksperimen/gagal-S1.csv
```

## Mode jaringan

Server terpisah tidak disimpan di repositori. Untuk pengujian jaringan:

```bash
cp src/environments/environment.local.example.ts src/environments/environment.local.ts
# isi apiBase pada environment.local.ts
npx ng serve --configuration local
# buka http://localhost:4200/?remote=1
```

`environment.local.ts` dan `proxy.conf.json` diabaikan git. Untuk opsi proxy, salin
`proxy.conf.example.json` menjadi `proxy.conf.json` lalu isi target.

## Sitasi

DOI konsep: [10.5281/zenodo.24816088](https://doi.org/10.5281/zenodo.24816088)

```bibtex
@software{ibrahim_rxjs_signals_lab,
  author    = {Ibrahim, Dzurrahman Roki Muhammad},
  title     = {RxJS Signals Concurrency Lab},
  year      = {2026},
  publisher = {Zenodo},
  doi       = {10.5281/zenodo.24816088},
  url       = {https://github.com/dzurrahman/rxjs-signals-concurrency-lab}
}
```

## Lisensi

MIT — lihat [LICENSE](LICENSE). Rincian artefak ada di [ARTEFAK.md](ARTEFAK.md).
