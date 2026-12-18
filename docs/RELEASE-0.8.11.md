# turbo-html2pdf 0.8.11 — local release candidate

**Feature-frozen; no further feature work is planned for this candidate.**
All public version fields and structural guards pass; see the
[local readiness receipt](evidence/release-0.8.11-ready.json). Producer publication
and final registry/platform acceptance remain next.

This candidate updates the shared `turbo-dom` and `turbo-dom-layout` requirements
to exact `=0.8.11` and moves the Rust workspace, public Node packages and Python
project to 0.8.11 together. The private root package stays 0.0.1. Generated WASM
package versions remain tag-stamped by the release workflow.

## Shared engine integration

The prepared candidate selects actual verified producer Cargo archives at source
`4ad6519a211d9ac2b7e0b31e2d207eead64fe99d`. The producer package receipt verifies
normal Cargo package builds and package identities. Core and layout archive SHA256
values are respectively `7644fd2639b8c8a47058f8f39177fcfa136099274a88bcff2131de5c92b3bba3`
and `39ea7ab58f23cd2e84f3a2aa8b87b32e0ba127cfb48f67b4fc766f6efca7ae9b`.
The local source replacement is build-only and must not enter the publication graph.
A registry source string in Cargo.lock is not evidence that these exact artifacts
have been published.

The producer keeps the public `FontFace::shape` and `shape_in` vector-return API;
its internal cache reuse does not require a consumer API workaround. This change
adopts the corrected shared engine rather than adding PDF-specific DOM shims.
No new PDF API or feature gate is introduced. Shared layout now avoids repeated
word splitting, style computation and text-width work. A final-candidate
[ABBABAAB comparison](evidence/perf-0.8.11-jspdf.md) against jsPDF wins three of
four warm cases; report remains slower and mixed cold is close. Results apply
only to those four fixtures and the recorded machine.
Existing HTML/CSS and PDF capability limits remain in the [feature guide](features.md).

## Local checks and remaining release gates

The earlier full local gate cohort used producer source `8110270e7`; its test,
coverage and binding receipts remain attributed to that graph. The selected final
Rust pin `4ad6519a211d9ac2b7e0b31e2d207eead64fe99d` passes an ordinary NAPI
release build against its exact verified local archives. This build includes the
real core dependency, uses two Cargo jobs and makes no consumer code changes.
No full suites, coverage, package gates or other binding builds were repeated.
See the [source-scoped validation record](RELEASE-0.8.11-VALIDATION.md) for the
new artifact hash and the separately retained earlier results.

The verified local package/build receipts do not establish final producer CI
acceptance or registry availability.
Publication still requires the actual registry graph, Linux coverage at the
unchanged 100% floor, all configured CI/platform and binding checks, and review of
packaged artifacts. Local macOS checks cannot prove Linux or other platform gates.
Follow [PUBLISHING.md](../PUBLISHING.md); do not tag or publish from this candidate
receipt alone. No tag, release, remote CI run or publication was performed here.
