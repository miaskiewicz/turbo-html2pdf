# Benchmarks

### Benchmarks — 0.8.7 candidate

Measured **2026-11-26** on macOS arm64 with Node 26.11.0. The N-API addon comes
from turbo-html2pdf commit `b41fb12892e5b0c03cb4949781c26215eff29567`, with
turbo-dom pinned to `dd2771f6`. The comparison used jsPDF 2.5.2 and
jspdf-autotable 3.8.4. Three Turbo → jsPDF → jsPDF → Turbo cycles had 10
warmups and 20 measured renders per mode and workload in each block. The
table gives the median of the six block p50 values per engine, in milliseconds.

| Workload | Turbo warm | jsPDF warm | Turbo cold | jsPDF cold |
|---|---:|---:|---:|---:|
| Invoice | **1.43** | 2.57 | **1.88** | 2.51 |
| 100-row report | 10.54 | **7.41** | 11.09 | **6.99** |
| Legal + footnotes | 10.43 | **8.00** | 10.91 | **8.18** |
| Mixed | 5.61 | **4.97** | 6.17 | **4.63** |

Warm Turbo renders reuse compiled HTML and a font handle. Cold renders compile
HTML and prepare fonts per document. The timings measure render latency with
both engines already loaded. Both engines use the same Evolventa fonts. The
harness validates the full document content across all pages before timing.
jsPDF draws its own layout, so rasterized pages may differ.

See the [competitive harness](../benches/competitive/README.md) for methodology
and the [0.8.4 ABBA report](../benches/competitive/ABBA-0.8.4.md) for earlier
measurements on its original source revision.


See also [benchmark history](BENCHMARKS-history.md) and the [0.8.8 acceptance sanity check](DOM-088-ACCEPTANCE.md#performance-sanity-check).
