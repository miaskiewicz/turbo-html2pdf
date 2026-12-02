# turbo-html2pdf 0.8.8

This release uses the published `turbo-dom` and `turbo-dom-layout` 0.8.8 crates. Their archives identify tagged
producer commit `82d00da4e3a320aa9a18325f610c13a4fc233db2`; their packaged source
files were compared byte-for-byte with that commit. The `.cargo_vcs_info.json`
files report a dirty worktree, so the byte comparison is part of the receipt.
Relative to the first accepted cohort (`6d575412dc7f2789aa6d12b3d57a8617fb7630fb`),
the two source trees differ only in version declarations in their manifests.

## Release notes

- Preserve absolute-position containing blocks during flex placement, and fix
  admission of ordinary CSS selector rules through the shared DOM and layout
  engine.
- A local release-addon sanity check against v0.8.7 found pooled median changes
  from −4.4% to +5.9% across invoice, 100-row report, legal and mixed workloads
  in warm and cold modes. The runs shared the host with other work; they are not
  a precise performance claim. See the [raw measurements](../benches/competitive/measurements/2026-12-02-dom-088-abba.json)
  and [acceptance receipt](DOM-088-ACCEPTANCE.md).

## Local preparation checks

On macOS arm64 with Rust 1.99 and Node 22, the versioned candidate passed
workspace and feature tests, strict Clippy, formatting and complexity. The
unchanged coverage gate reported 3517/3517 lines (100%). The Node addon passed
29 tests; the SVG addon rendered an image PDF checked by qpdf. WASM Node
conformance passed 8 tests, and both web variants built; the bundled-font web
build rendered extractable text. Python passed 19 tests. React and template
packages built and passed 22 and 3 tests respectively. npm dry-run pack lists
were checked locally. Release workflow packaging stamps the public WASM names.

The initial cohort checks and benchmark remain attributed to their original
source in the [acceptance receipt](DOM-088-ACCEPTANCE.md). Both release guards
pass after the registry repin. Final registry-graph validation and platform CI
must pass on the release head before publication.

## Before publishing

1. Run the full local gates and package verification against the final registry
   graph. Keep the earlier cohort receipt under its original SHA.
2. Run all CI jobs on the final release head, including platform builds. Review
   npm and crate packages. Follow [PUBLISHING.md](../PUBLISHING.md).
3. Merge only the green release head, verify the merge tree, and tag that same
   merge commit for npm/crates and PyPI publication.
