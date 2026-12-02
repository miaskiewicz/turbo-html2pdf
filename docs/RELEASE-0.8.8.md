# turbo-html2pdf 0.8.8 candidate

This release is in preparation. It is not published. Its first acceptance
cohort pins turbo-dom and turbo-dom-layout to
`6d575412dc7f2789aa6d12b3d57a8617fb7630fb`, whose manifests still say 0.8.7.
The producer's final v0.8.8 source and publication are pending.

## Draft release notes

- Preserve absolute-position containing blocks during flex placement, and fix
  admission of ordinary CSS selector rules through the shared DOM and layout
  engine. The final list depends on the producer's published release.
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

The `v0.8.8` and `pyv0.8.8` release guards currently fail only because the
intentional Git patch and Git lock sources remain. The final producer repin,
registry package verification and platform CI remain outstanding.

## Before publishing

1. Wait for the final turbo-dom release. Verify its published source and exact
   core and layout versions, then update both exact requirements and the lockfile
   together. Do not treat the first cohort as the final registry source.
2. Repeat source-sensitive tests, package checks and the release guards against
   the final registry graph. Compare the published source and assets with the
   validated cohort; record any changed behavior and rerun affected controls.
3. Run all CI jobs on the final release head, including platform builds. Review
   npm and crate packages. Follow [PUBLISHING.md](../PUBLISHING.md) for the
   complete gates and publication procedure.
4. Merge and tag only after the user authorizes release. Both release tags must
   identify the verified merge commit.
