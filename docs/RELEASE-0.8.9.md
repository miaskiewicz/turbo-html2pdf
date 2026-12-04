# turbo-html2pdf 0.8.9

**Release candidate.** This release moves to the `turbo-dom` and
`turbo-dom-layout` 0.8.9 crates. Those crates are currently held on the
turbo-dom `release/0.8.9` branch for downstream validation and are **not yet
published to crates.io**; this branch pins them through a `[patch.crates-io]`
pointing at the local 0.8.9 worktree. Before tagging, drop the patch and repin
to the published 0.8.9 crates per [PUBLISHING.md](../PUBLISHING.md).

## Release notes

- Adopt `turbo-dom` / `turbo-dom-layout` 0.8.9. The one change on this engine's
  path is the layout text-shaping cache: it now returns `Arc<[ShapedGlyph]>` (a
  refcount bump) instead of deep-cloning the shaped-glyph vector on every cache
  hit (turbo-dom #607), reducing allocation on the hottest text path. The rest
  of turbo-dom 0.8.9 (npm CSS backend, Chrome 158 browser-env, rtdom
  `getComputedStyle`) is on the turbo-surf/browser-env path, which this engine
  does not use.
- Required adaptation: `&Arc<[ShapedGlyph]>` is not iterable like `&Vec`, so two
  call sites were switched mechanically — watermark glyph emission
  (`src/emit/watermark.rs`, `glyphs.iter()`) and a text-emit test
  (`.zip(shaped.iter().copied())`). Behavior-preserving.
- **PDF output is byte-identical.** #607 is an allocation change, not a shaping
  change; the PDF fixture/snapshot suites (emit, render, stamp, watermark,
  pdf-a, pdf-ua, xref) pass unchanged.

## Local preparation checks

Against the 0.8.9 crates (local worktree patch), on macOS arm64:

- `cargo build --workspace` and `cargo test --workspace` pass; no failures.
- PDF fixture/snapshot tests pass unchanged — output byte-identical.
- The release napi addon was rebuilt against the 0.8.9 tip (so it exercises the
  `Arc<[ShapedGlyph]>` shape cache) and the competitive harness runs against it.
- Performance is competitive with the prior release and with draw-API engines;
  final clean-host perf numbers are being captured on an unloaded machine and
  are not baked into this note. Perf is directional, not a precise claim — the
  measured split is ~80–96% layout, so engine timing tracks the layout crate.

Full strict gates (fmt, Clippy `-D warnings`, complexity, 100% coverage, binding
conformance, packaging) must pass on the final release head; see
[PUBLISHING.md](../PUBLISHING.md).

## Before publishing

1. Drop the `[patch.crates-io]` and repin `turbo-dom` / `turbo-dom-layout` (and
   the layout dev-dependency) to the published `=0.8.9` registry crates; confirm
   no Git or path sources remain. Run `release-guard.sh v0.8.9` and
   `release-guard.sh pyv0.8.9`.
2. Run the full local gates and package verification against the final registry
   graph, then all CI jobs on the final release head (platform builds included).
3. Merge only the green release head, verify the merge tree, and tag that same
   merge commit for npm/crates (`v0.8.9`) and PyPI (`pyv0.8.9`).
