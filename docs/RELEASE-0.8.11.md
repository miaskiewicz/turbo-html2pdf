# turbo-html2pdf 0.8.11 — local release candidate

This candidate updates the shared `turbo-dom` and `turbo-dom-layout` requirements
to exact `=0.8.11` and moves the Rust workspace, public Node packages and Python
project to 0.8.11 together. The private root package stays 0.0.1. Generated WASM
package versions remain tag-stamped by the release workflow.

## Shared engine integration

The prepared candidate selects actual verified producer Cargo archives at source
`1729f26f9d1cd63c7d731d410ae258e7b4c21a42`. The producer package receipt verifies
normal Cargo package builds and package identities. Core and layout archive SHA256
values are respectively `bd1dec0f97ba3422ccdbc895c21751dacfdef7a92281c86aaa26f53891a1747a`
and `4d08b5e35656859032ba60d1fe65c11ff3608f7c9732066364dc8cd83164718a`.
The local source replacement is build-only and must not enter the publication graph.
A registry source string in Cargo.lock is not evidence that these exact artifacts
have been published.

The producer keeps the public `FontFace::shape` and `shape_in` vector-return API;
its internal cache reuse does not require a consumer API workaround. This change
adopts the corrected shared engine rather than adding PDF-specific DOM shims.
No new PDF API, feature gate or performance gain is claimed by this dependency bump.
Existing HTML/CSS and PDF capability limits remain in the [feature guide](features.md).

## Local checks and remaining release gates

The earlier full local gate cohort used producer source `8110270e7`; its test,
coverage and binding receipts remain attributed to that graph. The selected final
Rust pin `1729f26f9d1cd63c7d731d410ae258e7b4c21a42` passes an ordinary NAPI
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
