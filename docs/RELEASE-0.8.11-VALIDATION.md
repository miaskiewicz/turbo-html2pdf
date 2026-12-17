# 0.8.11 local validation receipts

## Final Rust pin — build only

The current pin uses producer source
`1729f26f9d1cd63c7d731d410ae258e7b4c21a42`, with exact verified local
archives. The producer receipt SHA256 is
`499f8f6ec509b6f7f1f93aa0396cb6d9c3c4b1c86538e9b434d871636b2a1c2b`.
The ordinary NAPI release build (including its real core dependency) passes:

```sh
CARGO_TARGET_DIR="$PWD/target/rc0811-8110270e7" CARGO_BUILD_JOBS=2 \
RUSTFLAGS='-D warnings' cargo build --offline --locked --release --jobs 2 -p turbo-pdf-napi
```

The target belongs to this same checkout; its historical 811 directory name does
not identify the new producer pin. Cargo rebuilt against the verified 1729 vendor.
The build exits zero in 240.19 seconds. The actual addon SHA256 is
`e2bf2f4c1fc9927c817eb4649edab8bb694e7408638f0e835a63ba902c3d740a`.
Source input hashes match before and after the build. Exact archive hashes,
configuration, log identity and preserved artifact paths are recorded in the
[final-pin build receipt](evidence/release-0.8.11-final-pin-build.json).

This repin validation is build-only: no full suites, coverage, other binding
builds, package gates or runtime addon tests were repeated. The earlier staged
addon and package artifacts remain attributed to producer 811, and its earlier
addon bytes are preserved before target reuse. This receipt does not establish
final producer CI acceptance or registry publication. Earlier results below
retain their original source.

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
