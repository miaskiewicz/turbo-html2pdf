# turbo-html2pdf 0.8.11 — local release candidate

This candidate updates the shared `turbo-dom` and `turbo-dom-layout` requirements
to exact `=0.8.11` and moves the Rust workspace, public Node packages and Python
project to 0.8.11 together. The private root package stays 0.0.1. Generated WASM
package versions remain tag-stamped by the release workflow.

## Shared engine integration

The candidate is built from actual verified producer Cargo archives at source
`8110270e7447645647171c6c9d1144e7fca2f0d8`. The producer package receipt verifies
normal Cargo package builds and package identities. Core and layout archive SHA256
values are respectively `c5467db01940243a7d7ab3a27eaa1bf2a1c3210e694b757429bb05fa9c181deb`
and `4dede72877107e78e7fb33c7f475267336f3510d9830f311d511e39f1e77778a`.
The local source replacement is build-only and must not enter the publication graph.
A registry source string in Cargo.lock is not evidence that these exact artifacts
have been published.

The producer keeps the public `FontFace::shape` and `shape_in` vector-return API;
its internal cache reuse does not require a consumer API workaround. This change
adopts the corrected shared engine rather than adding PDF-specific DOM shims.
No new PDF API, feature gate or performance gain is claimed by this dependency bump.
Existing HTML/CSS and PDF capability limits remain in the [feature guide](features.md).

## Local checks and remaining release gates

Local build, test, lint, package and coverage gates pass against this exact package
cohort in source-specific targets. Existing SVG ignores remain visible. Exact
results, coverage reruns and limits are recorded in the
[local gate receipt](RELEASE-0.8.11-VALIDATION.md). Historical 0.8.8 and earlier
candidate receipts keep their own source labels and are not final-pin evidence.

The producer cohort is unpublished and the final producer pin is not frozen.
A later producer source needs affected validation and matching archive checksums.
Publication still requires the actual registry graph, Linux coverage at the
unchanged 100% floor, all configured CI/platform and binding checks, and review of
packaged artifacts. Local macOS checks cannot prove Linux or other platform gates.
Follow [PUBLISHING.md](../PUBLISHING.md); do not tag or publish from this candidate
receipt alone. No tag, release, remote CI run or publication was performed here.
