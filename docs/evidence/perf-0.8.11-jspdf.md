# Final verified 0.8.11 HTML2PDF vs jsPDF

Producer4ad6519a211d9ac2b7e0b31e2d207eead64fe99d; consumer3147d9816 with only package checksum repin. Ordinary release addon b09bc36de118bae41c1688cb62fbfdef05d30ba8f96cf89a29cd5ed4f9b35059. Verified package source, not a research override.

A=TurboHTML2PDF0.8.11. B=jsPDF2.5.2+autotable3.8.4. ABBABAAB;10warmups and20samples per cell/block; all1280measurements retained. Coordinated quiet compiler/coverage window after obsolete AVIF worker stopped. Process snapshots retained; ordinary OS background noise is not ruled out. All-page content, page-count, font and tagged/plain native preflight checks passed outside timers.

| Case | Mode | Turbo ms | jsPDF ms | Turbo faster pairs |
|---|---|---:|---:|---:|
| invoice | warm | 1.091 | 2.498 | 4/4 |
| invoice | cold | 1.546 | 2.582 | 4/4 |
| report-100 | warm | 7.984 | 6.773 | 0/4 |
| report-100 | cold | 8.161 | 6.670 | 0/4 |
| legal | warm | 6.900 | 7.565 | 4/4 |
| legal | cold | 7.239 | 7.603 | 4/4 |
| mixed | warm | 3.992 | 4.413 | 4/4 |
| mixed | cold | 4.319 | 4.397 | 3/4 |

Times are medians of four block p50s. Full ranges/pair ratios in timing/results.json. Warm reuses compiled Program and parsed Fonts; cold compiles per document with raw fonts. Both exclude process startup and font IO. Plain/default output is timed; tagged output is an untimed preflight.

Turbo wins all4pairs on invoice/legal/mixed warm and invoice/legal cold. Report loses all4pairs in both modes. Mixed cold is a near tie (+1.8% median advantage,3/4pairs, overlapping block ranges). One eight-block run is not proof of all workloads or machines. Earlier experimental trials and historical full-suite/coverage results retain their original source. No full suites or consumer coverage repeated for this repin.

[Compact results](perf-0.8.11-jspdf.json).
