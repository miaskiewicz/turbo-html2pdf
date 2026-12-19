# 0.8.11 validation receipts

## Published registry repin

The actual published producer is `e3b04b9aa37568f809c7b235343d30e0ee8a509c`.
Both 0.8.11 index entries are unyanked, downloaded archive hashes match Cargo.lock,
and all 305 DOM and 552 layout archive members match the resolved source tree.
Changed Rust members versus the earlier local candidate match the published tag.
No local source replacement remains.

The ordinary two-job NAPI release build passes with Rust 1.98.0 and strict warnings
in 84 seconds. Its real addon reports 0.8.11 and renders a one-page, 11040-byte PDF.
See the [registry receipt](evidence/release-0.8.11-registry-build.json) for exact
hashes, paths and command. Full local suites and benchmarks were not repeated;
required remote release CI retains its configured gates. Earlier receipts below
are historical and are not relabeled as runs against the published archives.

## Earlier 4ad Rust pin and benchmark

This earlier pin used exact verified producer source `4ad6519a211d9ac2b7e0b31e2d207eead64fe99d`.
Receipt SHA256: `9c1b4a6f540d20a2d322d26475796d32e32f8f530fc0546b6e648543db1a033c`. Four normal Cargo packages,
all six archive hashes and focused producer checks passed separately.

The ordinary NAPI release build includes the real core dependency and passes in
86.2 seconds with two jobs, Rust1.98.0 and `RUSTFLAGS='-D warnings'`:

```sh
CARGO_TARGET_DIR="$PWD/target/rc0811-8110270e7" cargo build --offline --locked --release --jobs 2 -p turbo-pdf-napi
```

The historical target name does not identify the producer pin. The target belongs
to this same checkout. Input hashes stayed fixed during the build. Addon SHA256:
`b09bc36de118bae41c1688cb62fbfdef05d30ba8f96cf89a29cd5ed4f9b35059`. Exact commands, SDK/archive identities and paths are
in the [build receipt](evidence/release-0.8.11-final-pin-build.json).

The actual final addon passed all render/content preflights and a quiet-slot
`ABBABAAB` comparison against locked jsPDF2.5.2 + autotable3.8.4. All four docs
ran warm/cold, with10warmups and20measured renders/cell/block; all1280samples
were kept. Native wins invoice/legal/mixed warm and invoice/legal cold. Report
remains slower; mixed cold is a near tie. See [times and limits](evidence/perf-0.8.11-jspdf.md).

No full suites, consumer coverage, other binding builds or package gates were
repeated for this repin. Earlier gates retain their original source. The prior
[1729 build receipt](evidence/release-0.8.11-1729-build.json) and artifact remain
saved. Local verification does not establish full producer CI or registry publication.

## Earlier full local gates — producer 8110270e7

This macOS arm64 candidate starts at `1594b9a193cc128aa35962318d9acf60068bf721`
with the coordinated 0.8.11 version bump and refreshed package checksums. No Rust
production source changes are part of this preparation. The recorded production
input digest is `13b8cbf0f9fb4bab87d3f1f9224d0fe6690c32894acdfdec26a9fd4e384a6380`.
The host uses Rust 1.99.0, Node 26.11.0 and CPython 3.14 for the Python checks.

The producer source is `8110270e7447645647171c6c9d1144e7fca2f0d8`. See the
[original compact receipt](evidence/release-0.8.11-local.json) for its exact
core/layout archive hashes. Builds use
an immutable checksum-verified local directory source, not a Git patch or a
published-registry claim. The coherent graph contains one DOM and one layout
0.8.11 package. The private root remains 0.0.1 and the five workspace Cargo lock
roots plus public Node/Python roots agree at 0.8.11.

## Local checks

Both structural release guards pass (`v0.8.11` and `pyv0.8.11`). Rust formatting,
JavaScript lint, full formatting, type checking and JavaScript complexity pass.
Workspace strict Clippy and SVG/all-feature strict Clippy pass. The ordinary
workspace test run passes 528 tests without failures or ignored tests. React and
template packages build and pass 22 and three tests. Python's actual built binding
passes 19 tests. The actual Node WASM package builds and passes eight conformance
tests; the browser web variant builds. The core normalized Cargo package verifies
successfully against the local candidate graph. Package notices and the Node dry
pack list pass, including the required Go-Regular.ttf asset.

The SVG core suite passes 418 tests; the all-feature suite passes 530, each with
three existing ignored hostile-SVG tests. The no-default suite passes 406 with
no ignores. All four strict Clippy modes and Rust complexity at maximum 5 pass.
The ordinary release NAPI addon and MCP server build, and the actual addon passes
29 tests without skips. Both products report version 0.8.11. The bundled-font
browser WASM variant also builds. Local npm artifacts for NAPI, React and template
plus the Python source distribution are retained with hashes; the Python source
archive contains no local Cargo source configuration.

The unchanged 100% tarpaulin gate passes **3517/3517 lines** on macOS, with
`--skip-clean --timeout 300`. Its first run timed out at the default 60-second
PDF-UA target deadline. The next complete run found 673 unexecuted duplicate lines
in this lane's generated normalized package-verification copy inside the checkout;
actual workspace lines were already 3517/3517. Only that generated verification
target was moved outside the checkout, with unchanged archive hashes. A full rerun
then passed. No product coverage exclusions, ignored tests or floor were changed.
Both red reports remain retained. This is not a Linux CI coverage result.

The three existing SVG ignores are `deep_nesting_terminates_without_overflow`,
`external_file_image_is_not_loaded` and `oversized_svg_is_scaled_down_not_cropped`,
with existing producer references #197, #196 and #198. They were not changed or
rerun as an ignored-test sweep; this receipt does not establish whether those
producer issues remain reproducible at this candidate.

See the [compact command, artifact and gate receipt](evidence/release-0.8.11-local.json)
for exact source identity, hashes, commands and results. Recorded gate durations
include shared-host work and are not performance measurements.

## Retained commands and artifacts

Raw commands, timings and logs are retained under
`.evidence/release-0.8.11/` in the release checkout. Source inputs and their hashes
are recorded there in `source-inputs.json`; the immutable producer vendor receipt
is retained with the producer's consumer-artifact evidence. Cargo targets are
source-specific children of this checkout's `target/`, never another worktree's
target. Node dependencies were installed with `pnpm install --frozen-lockfile
--ignore-scripts`; optional generated build outputs are not source commits.

## Gates this receipt does not establish

At the time of this earlier cohort the producer pin was not frozen and its
exact local archives were unpublished.
The structural release guards do not verify registry availability. Publication
requires removal of local source staging, verification of the final registry
archive identity and affected checks on that graph. Linux's configured 100%
coverage gate, multi-platform native packages/wheels, musl runtime smoke and final
release CI still need their own receipts. Local host success does not replace
those checks. No remote CI, PR, tag, main merge or publication was run here.
