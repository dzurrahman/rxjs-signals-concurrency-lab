"""Analisis hasil eksperimen untuk Bab 4.

Masukan : hasil CSV dari harness (satu baris = satu eksekusi)
Keluaran : ringkasan.csv, uji-wilcoxon.csv, tabel-bab4.md

Pemakaian:
    ./.venv/bin/python analisis.py --input hasil-penuh.csv
"""
from __future__ import annotations

import argparse
import glob
import json
from pathlib import Path

import numpy as np
import pandas as pd
from scipy import stats

MODES = ["uncontrolled", "exhaust", "switch", "concat", "merge"]
SCENARIOS = ["S1", "S2", "S3", "S4"]
METRICS = {
    "requests": "Permintaan",
    "not_started": "Aksi belum dimulai",
    "cancelled": "Dibatalkan",
    "p95_ms": "Latensi p95",
}


def angka(x: float, digit: int = 1) -> str:
    if pd.isna(x):
        return "—"
    return f"{x:.{digit}f}".replace(".", ",")


def holm(pvals: list[float]) -> list[float]:
    m = len(pvals)
    order = np.argsort(pvals)
    adjusted = np.empty(m)
    running = 0.0
    for rank, idx in enumerate(order):
        value = min(1.0, (m - rank) * pvals[idx])
        running = max(running, value)
        adjusted[idx] = running
    return adjusted.tolist()


def ringkas(df: pd.DataFrame) -> pd.DataFrame:
    rows = []
    for (mode, scenario), d in df.groupby(["mode", "scenario"]):
        rows.append(
            {
                "mode": mode,
                "scenario": scenario,
                "n": len(d),
                "requests_median": d.requests.median(),
                "requests_mean": d.requests.mean(),
                "completed_median": d.completed.median(),
                "cancelled_median": d.cancelled.median(),
                "not_started_median": d.not_started.median(),
                "p95_median": d.p95_ms.median(),
                "freshness_prop": (
                    d.freshness.astype(str).str.lower().isin(["true", "1", "1.0"])
                ).mean()
                if scenario == "S2"
                else np.nan,
                "order_violations_mean": d.order_violations.mean()
                if scenario == "S3"
                else np.nan,
                "active_before_max": d["active_before"].max() if "active_before" in d else np.nan,
            }
        )
    return pd.DataFrame(rows).sort_values(["scenario", "mode"])


def uji(df: pd.DataFrame) -> pd.DataFrame:
    rows = []
    for metric in METRICS:
        cells = []
        for scenario in SCENARIOS:
            base = df[(df["mode"] == "uncontrolled") & (df["scenario"] == scenario)]
            for mode in MODES[1:]:
                other = df[(df["mode"] == mode) & (df["scenario"] == scenario)]
                merged = base.merge(other, on="rep", suffixes=("_a", "_b"))
                if len(merged) < 5:
                    continue
                a = merged[f"{metric}_a"].to_numpy(float)
                b = merged[f"{metric}_b"].to_numpy(float)
                diff = b - a
                if np.allclose(diff, diff[0]):
                    cells.append(
                        {
                            "metric": metric,
                            "scenario": scenario,
                            "mode": mode,
                            "n": len(merged),
                            "median_base": np.median(a),
                            "median_mode": np.median(b),
                            "p_raw": np.nan,
                            "p_holm": np.nan,
                            "effect_r": np.nan,
                            "catatan": "identik" if diff[0] == 0 else "deterministik",
                        }
                    )
                    continue
                try:
                    res = stats.wilcoxon(b, a, correction=True, method="approx")
                    z = stats.norm.isf(res.pvalue / 2) if res.pvalue > 0 else np.inf
                    r = z / np.sqrt(len(merged))
                    cells.append(
                        {
                            "metric": metric,
                            "scenario": scenario,
                            "mode": mode,
                            "n": len(merged),
                            "median_base": np.median(a),
                            "median_mode": np.median(b),
                            "p_raw": res.pvalue,
                            "p_holm": np.nan,
                            "effect_r": r,
                            "catatan": "",
                        }
                    )
                except ValueError:
                    continue
        if cells:
            adjusted = holm([c["p_raw"] for c in cells])
            for cell, p in zip(cells, adjusted):
                cell["p_holm"] = p
            rows.extend(cells)
    return pd.DataFrame(rows)


def matriks(summary: pd.DataFrame, column: str, title: str, digit: int = 1) -> str:
    lines = [f"**{title}**", "", "| Kondisi | " + " | ".join(SCENARIOS) + " |",
             "|---|" + "---|" * len(SCENARIOS)]
    for mode in MODES:
        values = []
        for scenario in SCENARIOS:
            row = summary[(summary["mode"] == mode) & (summary["scenario"] == scenario)]
            values.append(angka(row[column].iloc[0], digit) if len(row) else "—")
        lines.append(f"| {mode} | " + " | ".join(values) + " |")
    return "\n".join(lines)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", default="hasil-penuh.csv")
    ap.add_argument("--out", default=".")
    args = ap.parse_args()

    matches = sorted(glob.glob(args.input))
    paths = [Path(m) for m in matches] if matches else [Path(args.input)]
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    frames = []
    for p in paths:
        frame = pd.read_csv(p)
        frame["source"] = p.name
        frames.append(frame)
    df = pd.concat(frames, ignore_index=True)
    df = df.drop_duplicates(subset=["mode", "scenario", "rep"])
    summary = ringkas(df)
    summary.to_csv(out / "ringkasan.csv", index=False)

    tests = uji(df)
    if not tests.empty:
        tests.to_csv(out / "uji-wilcoxon.csv", index=False)

    md = ["# Tabel Hasil (dibuat otomatis)", "",
          f"Sumber: {len(paths)} berkas, {len(df)} eksekusi, "
          f"{df.rep.nunique()} ulangan per sel.", ""]
    md += [matriks(summary, "requests_median", "Tabel A. Median permintaan ke server"), ""]
    md += [matriks(summary, "not_started_median", "Tabel B. Median aksi yang belum dimulai"), ""]
    md += [matriks(summary, "cancelled_median", "Tabel C. Median permintaan dibatalkan"), ""]
    md += [matriks(summary, "p95_median", "Tabel D. Median latensi p95 (ms)"), ""]

    fresh = summary[summary.scenario == "S2"][["mode", "freshness_prop"]]
    md += ["**Tabel E. Proporsi hasil segar pada S2**", "",
           "| Kondisi | Proporsi |", "|---|---|"]
    for _, row in fresh.iterrows():
        md.append(f"| {row['mode']} | {angka(row['freshness_prop'] * 100, 1)}% |")
    md.append("")

    order = summary[summary.scenario == "S3"][["mode", "order_violations_mean"]]
    md += ["**Tabel F. Rata-rata pelanggaran urutan pada S3**", "",
           "| Kondisi | Pelanggaran |", "|---|---|"]
    for _, row in order.iterrows():
        md.append(f"| {row['mode']} | {angka(row['order_violations_mean'], 2)} |")
    md.append("")

    if not tests.empty:
        md += ["**Tabel G. Uji Wilcoxon terhadap kondisi naif (koreksi Holm)**", "",
               "| Metrik | Skenario | Kondisi | n | Median naif | Median kondisi | p (Holm) | r |",
               "|---|---|---|---|---|---|---|---|"]
        for _, row in tests.sort_values(["metric", "scenario", "mode"]).iterrows():
            p = ("—" if pd.isna(row["p_holm"]) or row["catatan"]
                 else f"{row['p_holm']:.4f}".replace(".", ","))
            tanda = f" ({row['catatan']})" if row["catatan"] else ""
            md.append(
                f"| {row['metric']} | {row['scenario']} | {row['mode']} | {int(row['n'])} | "
                f"{angka(row['median_base'])} | {angka(row['median_mode'])} | {p} | "
                f"{angka(row['effect_r'], 2)}{tanda} |"
            )

    (out / "tabel-bab4.md").write_text("\n".join(md) + "\n")
    print("tersimpan:", out / "tabel-bab4.md")
    print("berkas masukan:", ", ".join(p.name for p in paths))
    print(summary.to_string(index=False))
    if not tests.empty:
        print("\nuji:", len(tests), "perbandingan")


if __name__ == "__main__":
    main()
