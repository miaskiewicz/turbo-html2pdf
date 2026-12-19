# turbo-html2pdf 0.8.11

This release adopts the published `turbo-dom` and `turbo-dom-layout` 0.8.11 crates
with exact requirements. Cargo, public Node packages and Python release together;
the private monorepo root stays 0.0.1. Generated WASM versions are tag-stamped.

The shared engine keeps the public vector-returning font shaping API and improves
layout allocation, style reuse and text-width work. No new PDF API or feature gate
is introduced. Existing limits remain in the [feature guide](features.md).

The [recorded warm/cold jsPDF comparison](evidence/perf-0.8.11-jspdf.md) wins three
of four warm fixtures; report stays slower and mixed cold is close. Those timings
belong to the recorded earlier producer source and were not repeated for the
published registry repin.

Both registry archives and their extracted source bytes were verified. The ordinary
NAPI release build and a real one-page PDF smoke pass. See the
[registry build receipt](evidence/release-0.8.11-registry-build.json) and
[source-scoped validation record](RELEASE-0.8.11-VALIDATION.md). Earlier full-suite
results retain their original source. The release PR and tag workflows enforce
the configured coverage, platform and binding gates. Follow
[PUBLISHING.md](../PUBLISHING.md) for merge, tags and publication checks.
