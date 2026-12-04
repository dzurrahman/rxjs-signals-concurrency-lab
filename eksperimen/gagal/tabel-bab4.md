# Tabel Hasil (dibuat otomatis)

Sumber: 4 berkas, 200 eksekusi, 10 ulangan per sel.

**Tabel A. Median permintaan ke server**

| Kondisi | S1 | S2 | S3 | S4 |
|---|---|---|---|---|
| uncontrolled | 100,0 | 20,0 | 5,0 | 10,0 |
| exhaust | 8,0 | 4,0 | 1,0 | 1,0 |
| switch | 100,0 | 20,0 | 5,0 | 10,0 |
| concat | 21,0 | 17,0 | 5,0 | 10,0 |
| merge | 100,0 | 20,0 | 5,0 | 10,0 |

**Tabel B. Median aksi yang belum dimulai**

| Kondisi | S1 | S2 | S3 | S4 |
|---|---|---|---|---|
| uncontrolled | 0,0 | 0,0 | 0,0 | 0,0 |
| exhaust | 92,0 | 16,0 | 4,0 | 9,0 |
| switch | 0,0 | 0,0 | 0,0 | 0,0 |
| concat | 79,0 | 3,0 | 0,0 | 0,0 |
| merge | 0,0 | 0,0 | 0,0 | 0,0 |

**Tabel C. Median permintaan dibatalkan**

| Kondisi | S1 | S2 | S3 | S4 |
|---|---|---|---|---|
| uncontrolled | 0,0 | 0,0 | 0,0 | 0,0 |
| exhaust | 0,0 | 0,0 | 0,0 | 0,0 |
| switch | 99,0 | 19,0 | 4,0 | 9,0 |
| concat | 0,0 | 0,0 | 0,0 | 0,0 |
| merge | 0,0 | 0,0 | 0,0 | 0,0 |

**Tabel D. Median latensi p95 (ms)**

| Kondisi | S1 | S2 | S3 | S4 |
|---|---|---|---|---|
| uncontrolled | 0,0 | 0,0 | 0,0 | 0,0 |
| exhaust | 0,0 | 0,0 | 0,0 | 0,0 |
| switch | 0,0 | 0,0 | 0,0 | 0,0 |
| concat | 0,0 | 0,0 | 0,0 | 0,0 |
| merge | 0,0 | 0,0 | 0,0 | 0,0 |

**Tabel E. Proporsi hasil segar pada S2**

| Kondisi | Proporsi |
|---|---|
| concat | 0,0% |
| exhaust | 0,0% |
| merge | 0,0% |
| switch | 0,0% |
| uncontrolled | 0,0% |

**Tabel F. Rata-rata pelanggaran urutan pada S3**

| Kondisi | Pelanggaran |
|---|---|
| concat | 0,00 |
| exhaust | 0,00 |
| merge | 0,00 |
| switch | 0,00 |
| uncontrolled | 0,00 |

**Tabel G. Uji Wilcoxon terhadap kondisi naif (koreksi Holm)**

| Metrik | Skenario | Kondisi | n | Median naif | Median kondisi | p (Holm) | r |
|---|---|---|---|---|---|---|---|
| cancelled | S1 | concat | 10 | 0,0 | 0,0 | — | — (identik) |
| cancelled | S1 | exhaust | 10 | 0,0 | 0,0 | — | — (identik) |
| cancelled | S1 | merge | 10 | 0,0 | 0,0 | — | — (identik) |
| cancelled | S1 | switch | 10 | 0,0 | 99,0 | — | — (deterministik) |
| cancelled | S2 | concat | 10 | 0,0 | 0,0 | — | — (identik) |
| cancelled | S2 | exhaust | 10 | 0,0 | 0,0 | — | — (identik) |
| cancelled | S2 | merge | 10 | 0,0 | 0,0 | — | — (identik) |
| cancelled | S2 | switch | 10 | 0,0 | 19,0 | — | — (deterministik) |
| cancelled | S3 | concat | 10 | 0,0 | 0,0 | — | — (identik) |
| cancelled | S3 | exhaust | 10 | 0,0 | 0,0 | — | — (identik) |
| cancelled | S3 | merge | 10 | 0,0 | 0,0 | — | — (identik) |
| cancelled | S3 | switch | 10 | 0,0 | 4,0 | — | — (deterministik) |
| cancelled | S4 | concat | 10 | 0,0 | 0,0 | — | — (identik) |
| cancelled | S4 | exhaust | 10 | 0,0 | 0,0 | — | — (identik) |
| cancelled | S4 | merge | 10 | 0,0 | 0,0 | — | — (identik) |
| cancelled | S4 | switch | 10 | 0,0 | 9,0 | — | — (deterministik) |
| not_started | S1 | concat | 10 | 0,0 | 79,0 | — | — (deterministik) |
| not_started | S1 | exhaust | 10 | 0,0 | 92,0 | — | — (deterministik) |
| not_started | S1 | merge | 10 | 0,0 | 0,0 | — | — (identik) |
| not_started | S1 | switch | 10 | 0,0 | 0,0 | — | — (identik) |
| not_started | S2 | concat | 10 | 0,0 | 3,0 | — | — (deterministik) |
| not_started | S2 | exhaust | 10 | 0,0 | 16,0 | — | — (deterministik) |
| not_started | S2 | merge | 10 | 0,0 | 0,0 | — | — (identik) |
| not_started | S2 | switch | 10 | 0,0 | 0,0 | — | — (identik) |
| not_started | S3 | concat | 10 | 0,0 | 0,0 | — | — (identik) |
| not_started | S3 | exhaust | 10 | 0,0 | 4,0 | — | — (deterministik) |
| not_started | S3 | merge | 10 | 0,0 | 0,0 | — | — (identik) |
| not_started | S3 | switch | 10 | 0,0 | 0,0 | — | — (identik) |
| not_started | S4 | concat | 10 | 0,0 | 0,0 | — | — (identik) |
| not_started | S4 | exhaust | 10 | 0,0 | 9,0 | — | — (deterministik) |
| not_started | S4 | merge | 10 | 0,0 | 0,0 | — | — (identik) |
| not_started | S4 | switch | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S1 | concat | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S1 | exhaust | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S1 | merge | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S1 | switch | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S2 | concat | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S2 | exhaust | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S2 | merge | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S2 | switch | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S3 | concat | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S3 | exhaust | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S3 | merge | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S3 | switch | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S4 | concat | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S4 | exhaust | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S4 | merge | 10 | 0,0 | 0,0 | — | — (identik) |
| p95_ms | S4 | switch | 10 | 0,0 | 0,0 | — | — (identik) |
| requests | S1 | concat | 10 | 100,0 | 21,0 | — | — (deterministik) |
| requests | S1 | exhaust | 10 | 100,0 | 8,0 | — | — (deterministik) |
| requests | S1 | merge | 10 | 100,0 | 100,0 | — | — (identik) |
| requests | S1 | switch | 10 | 100,0 | 100,0 | — | — (identik) |
| requests | S2 | concat | 10 | 20,0 | 17,0 | — | — (deterministik) |
| requests | S2 | exhaust | 10 | 20,0 | 4,0 | — | — (deterministik) |
| requests | S2 | merge | 10 | 20,0 | 20,0 | — | — (identik) |
| requests | S2 | switch | 10 | 20,0 | 20,0 | — | — (identik) |
| requests | S3 | concat | 10 | 5,0 | 5,0 | — | — (identik) |
| requests | S3 | exhaust | 10 | 5,0 | 1,0 | — | — (deterministik) |
| requests | S3 | merge | 10 | 5,0 | 5,0 | — | — (identik) |
| requests | S3 | switch | 10 | 5,0 | 5,0 | — | — (identik) |
| requests | S4 | concat | 10 | 10,0 | 10,0 | — | — (identik) |
| requests | S4 | exhaust | 10 | 10,0 | 1,0 | — | — (deterministik) |
| requests | S4 | merge | 10 | 10,0 | 10,0 | — | — (identik) |
| requests | S4 | switch | 10 | 10,0 | 10,0 | — | — (identik) |
