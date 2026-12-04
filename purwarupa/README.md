# Purwarupa — Lab Konkurensi Transaksi

Aplikasi Angular 22 untuk menguji konsekuensi pemilihan operator RxJS
(`exhaustMap`, `switchMap`, `concatMap`, `mergeMap`) pada alur transaksi,
dengan manajemen state berbasis signal (`@ngrx/signals`).

## Menjalankan

```bash
npm install
npm start          # http://localhost:4200
npm run build      # keluaran produksi di dist/purwarupa
```

## Arsitektur

Empat lapisan, dependensi hanya mengarah ke dalam:

```
presentation  →  application  →  domain
                                      ↑
                              infrastructure (implementasi port)
```

| Lapisan | Isi |
|---|---|
| `domain/model` | `Transaction`, `CallRecord`, `ConcurrencyMode`, `Emit` |
| `domain/ports` | `TransactionGateway`, `MetricsPort` (abstract class sebagai token DI) |
| `application/pipeline` | `operatorFor()` — satu-satunya pemetaan mode → operator |
| `application/use-cases` | `RunTransactionUseCase` — satu pemicu menjadi satu permintaan |
| `application/state` | `LabStore` (SignalStore): state terpusat + computed |
| `infrastructure/adapters` | `MockTransactionGateway` — server tiruan dengan latensi & kegagalan |
| `infrastructure/metrics` | `InMemoryMetrics` — pencatat klik |
| `presentation` | dashboard, metric card, tabel transaksi |

Aturan yang dijaga:

- Domain tidak mengimpor Angular. Ketergantungannya hanya RxJS sebagai abstraksi aliran.
- Presentation tidak memanggil `MockTransactionGateway` langsung; ia memakai port.
- Pemetaan operator hanya ada di satu berkas, sehingga perbandingan tetap setara.

## Cara menguji

Buka aplikasi, pilih operator di kanan atas, atur latensi dan tingkat kegagalan,
lalu jalankan salah satu aksi:

| Aksi | Tombol | Peran operator |
|---|---|---|
| Submit pembayaran | `#submitBtn` | `exhaustMap` — pemicu berulang diabaikan |
| Pencarian | `#searchBtn` | `switchMap` — hasil lama dibatalkan |
| Antrean sinkronisasi | `#syncBtn` | `concatMap` — urutan terjaga |
| Tugas paralel | `#parallelBtn` | `mergeMap` — semua berjalan bersamaan |

## API harness

Saat halaman dimuat, `window.__lab` tersedia untuk otomasi:

```js
__lab.setMode('exhaust');      // uncontrolled | exhaust | switch | concat | merge
__lab.setLatency(250);
__lab.setFailure(0);
__lab.reset();
await __lab.burst('#submitBtn', 100, 20);   // 100 klik, tiap 20 ms
__lab.metrics();               // { requests, completed, failed, cancelled, clicks, ... }
```

`metrics()` mengembalikan `requests`, `completed`, `failed`, `cancelled`, `clicks`,
`pending`, `lastQuery`, `lastResult`, `syncOrder`, dan `log` berisi setiap panggilan
beserta waktu mulai/selesai dan statusnya.

## Skenario yang direncanakan

| Kode | Aksi | Beban |
|---|---|---|
| S1 | klik submit berulang | 100 klik / 2 s |
| S2 | kueri pencarian | 20 kueri / 5 s |
| S3 | sinkronisasi berurutan | 5 permintaan |
| S4 | tugas independen | 10 permintaan |

Setiap kombinasi (4 operator + kondisi naif) × skenario diulang 30 kali.

## Batasan

- Server tiruan berjalan di dalam peramban; latensi diatur lewat `setTimeout`,
  bukan jaringan nyata.
- Satu peramban, satu perangkat.
- Metrik `requests` dihitung saat langganan terjadi, setara dengan permintaan yang
  dikirim pada implementasi HTTP.

## Diagram

- `../naskah/gambar/alur-program.png` — alur satu pemicu sampai tampilan
- `../naskah/gambar/arsitektur.png` — pembagian lapisan
