# turbo-dom acceptance: 6d575412

Base: turbo-html2pdf `origin/main` at `0f11fee`, version 0.8.7. The temporary
workspace patch pins `turbo-dom` and `turbo-dom-layout` to
`6d575412dc7f2789aa6d12b3d57a8617fb7630fb`. Both report version 0.8.7 at
that commit. All-feature `cargo metadata` resolved exactly one copy of each;
raster and browser-env are not dependencies. SVG uses registry tiny-skia
0.11.4. The producer's generated `turbo-dom-tiny-skia` source passed
`generate.py --check` (tree `cbd40574c263`), but is not in this graph and
needs no override. Remove the Git patch before publishing.

Local run: macOS 27.3 arm64, Rust/Cargo 1.99.0, Node 22.23.3 for binding
conformance, pnpm 9.0.0. Cargo used an isolated target and one compiler job.
No V8 SDK was used.

- `cargo fmt --all -- --check`, strict workspace Clippy, workspace tests,
  strict Clippy and tests for core `--features svg`, `--all-features`, and
  `--no-default-features`, and `cargo run --manifest-path tools/cc-check/Cargo.toml -- --max 5 crates` passed.
- `cargo tarpaulin --out Xml` passed the unchanged 100% floor: 3517/3517
  lines. The existing exclusions were unchanged.
- Release N-API build and Node conformance passed 29/29; WASM node package and
  conformance passed 8/8; `maturin develop` and Python tests passed 19/19.
  WASM used cached wasm-bindgen 0.2.125 and wasm-opt 117 with
  `wasm-pack --mode no-install`; the first sandboxed default-mode attempt
  compiled but failed when trying to install its tool.
- JS lint, typecheck, complexity, tracked-file formatting, package notices and
  npm dry-run pack passed. Full checkout `pnpm check` hit pre-existing ignored
  `.claude` worktrees and benchmark output during Biome formatting. A clean
  archive of the base passed Biome formatting. The npm dry run used a temporary
  npm cache and included `assets/fonts/Go-Regular.ttf`.
- On the actual release N-API binaries, fixed text, two-page and named PNG
  controls produced byte-identical PDFs between the registry 0.8.7 baseline
  and this pin. The candidate PDFs passed qpdf, and the image PDF contains an
  image object. Workspace tests also passed Chrome 156 page and image controls.

Baseline binary SHA-256: `79f9627a0f77572d75db4780bd2af82a5c63dde45e68c3b83b429f6f0e3b4e41`.
Candidate binary SHA-256: `7d6b64680ecd05a128a31997ff79936776bbd96fc040ca4facf0ba994d40e51a`.
These are local macOS arm64 artifacts. Other platform release builds and tests
still require CI; no cross-platform result is implied.

## Performance sanity check

On 2026-12-02, the two release N-API artifacts above were compared on the
same host with Node 22.23.3. A is the published 0.8.7 DOM baseline; B is the
frozen pin. For each workload and mode, the sequence `ABBA BAAB` was run
once per round, twice, with 20 renders per block and 10 warmups per engine.
Each workload/mode produced byte-identical PDFs in preflight. Warm reuses the
compiled template and fonts; cold includes template compilation and font setup,
not process startup. This is a shared-host sanity check: a Next server used up
to about 2.8 CPU cores in sampled checks, alongside other processes.

Pooled median render times across both rounds (milliseconds; positive change
means B took longer):

| Workload | Mode | A | B | Change |
| --- | --- | ---: | ---: | ---: |
| invoice | warm | 1.56 | 1.66 | +5.9% |
| invoice | cold | 1.94 | 2.00 | +3.5% |
| report-100 | warm | 10.97 | 10.93 | -0.4% |
| report-100 | cold | 11.35 | 11.27 | -0.7% |
| legal | warm | 11.34 | 10.83 | -4.4% |
| legal | cold | 11.41 | 11.59 | +1.6% |
| mixed | warm | 5.71 | 5.86 | +2.6% |
| mixed | cold | 6.18 | 6.26 | +1.2% |

Raw block samples, hashes and per-block summaries are in
[`2026-12-02-dom-088-abba.json`](../benches/competitive/measurements/2026-12-02-dom-088-abba.json).
Reproduce with Node 22 and the sealed local addons using
`node --experimental-strip-types benches/competitive/scripts/repin-abba.ts BASE_ADDON CANDIDATE_ADDON OUTPUT 20`.
The two rounds vary, so these numbers support a rough sanity check, not a
precise speedup claim.
