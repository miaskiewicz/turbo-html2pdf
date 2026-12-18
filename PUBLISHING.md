# Publishing turbo-html2pdf

The Rust workspace, public Node packages and Python project release in lockstep.
The private root `turbo-pdf-monorepo` package remains 0.0.1; it is not published.
The workflows are the executable procedure:

| Tag | Workflow | Published artifacts |
| --- | --- | --- |
| `vX.Y.Z` | `.github/workflows/release.yml` | npm `turbo-html2pdf`, `-react`, `-template`, `-wasm`, `-wasm-fonts`, `-svg`; GitHub MCP archives |
| `vX.Y.Z` | `.github/workflows/release-crates.yml` | crates.io `turbo-html2pdf-core`, then `turbo-html2pdf-mcp` |
| `pyvX.Y.Z` | `.github/workflows/release-py.yml` | PyPI `turbo-html2pdf`: four platform wheels and an sdist |

## Current 0.8.11 preparation

Feature work for **0.8.11 is frozen**. All public Cargo, Node and Python version
fields agree at 0.8.11; the unpublished private monorepo root stays 0.0.1.
Generated WASM package versions are stamped by the release workflow.

The branch uses exact DOM/layout 0.8.11 archives from producer
`4ad6519a211d9ac2b7e0b31e2d207eead64fe99d`. Its ordinary NAPI release build
and actual macOS addon load pass. The tested addon is staged beside the Node
wrapper. The final quiet warm/cold jsPDF comparison wins three of four warm
fixtures; report remains slower. Earlier full-suite/package receipts retain
their original producer source.

See the [local readiness receipt](docs/evidence/release-0.8.11-ready.json),
[candidate notes](docs/RELEASE-0.8.11.md) and
[validation record](docs/RELEASE-0.8.11-VALIDATION.md). Structural guards and
package-notice checks pass. Other platform artifacts are assembled by release CI.

The next dependency step is the producer's actual registry publication handoff.
Compare published archives/index entries with these accepted packages, remove
private source replacement in a clean registry build, and revalidate any archive
differences. Final registry/package and configured CI/platform/binding gates still
apply. Preparing or pushing this branch does not publish a release.

## Historical producer transitions

The v0.8.7 release uses the published `turbo-dom-layout` and `turbo-dom` crates with
exact `=0.8.7` requirements. Follow the
[pre-tag steps](#pre-tag-switch-to-published-turbo-dom-crates) when transitioning from a
temporary Git pin to registry crates. The crates release workflow waits for the
locked registry versions using `scripts/wait-crates-index.sh`. All three tag
workflows run a tag-only `release-guard` job (`scripts/release-guard.sh`) that fails
while a `[patch]` section or a git source in `Cargo.lock` remains, or when the
workspace, Cargo.lock, napi/react/template `package.json`, `pyproject.toml` or mcp's
core pin disagree with the tag.

The v0.8.8 release uses exact `=0.8.8` registry requirements for both
`turbo-dom` and `turbo-dom-layout`. Its initial Git acceptance cohort is recorded
separately in [the candidate notes](docs/RELEASE-0.8.8.md).

The npm packages `turbo-html2pdf` and `turbo-html2pdf-svg` ship
`assets/fonts/Go-Regular.ttf`, which is not tracked (no vendored font copy): the
publish jobs run `node scripts/package-notices.mjs --pack` (fails on a stale tracked
notice, then writes the font from turbo-dom-layout's `assets/fonts`) and assert the
packed file list contains it. Run the same command before `npm pack` locally.

Both annotated tags must identify the same actual release **merge commit**.
Pushing them publishes immutable registry versions; do this only with release
authorization. Merging an ordinary PR does not publish a version.

## Prepare one release after all prerequisite PRs

1. Read the actual registry versions, open PR heads and CI. Preserve stacked
   branches with ordinary merges; retarget their bases to main as ancestors land.
   Do not squash away required changes or tag individual prerequisite merges.
2. Update the workspace version, five package entries in `Cargo.lock`, Node
   packages under `crates/turbo-pdf-napi` and `packages/{react,template}`, and the
   Python `crates/turbo-pdf-py/pyproject.toml` version. Keep README and changelog
   current. Generated WASM package versions are stamped from the release tag.
   Leave unrelated third-party dependency versions and the private root alone.
3. Run the repository gates on the final production candidate. Existing exact
   source receipts may be reused only with an explicit byte comparison; do not
   relabel their source commits or claim a later source was executed.

   ```sh
   cargo fmt --all -- --check
   cargo clippy --workspace --all-targets -- -D warnings
   cargo test --workspace
   cargo run --manifest-path tools/cc-check/Cargo.toml -- --max 5 crates
   pnpm lint
   pnpm format:check
   node scripts/package-notices.mjs --check
   ```

   CI additionally enforces 100% Rust coverage and builds/tests the actual NAPI,
   WASM and Python bindings. Require all three CI jobs green on the final release
   PR head. Keep feature-specific and genuine Chrome regression receipts for
   changed native layout/font behavior. Commit through the normal pre-commit
   hook; do not bypass its gates.
4. Inspect `cargo package -p turbo-html2pdf-core --list` and package verification.
   While the exact turbo-dom candidate crates are not yet on crates.io, only a
   content listing is possible: `cargo package -p turbo-html2pdf-core --list`
   (no fonts, no layout sources). This does not verify the future registry package;
   run full package verification after both dependency versions are published.
   The crates release workflow runs `cargo package` before uploading core. MCP
   can resolve its registry core dependency only after core is published. Review
   npm package contents; native binaries and WASM outputs are assembled by the
   release matrix, not assumed present in a source-only checkout.
5. Merge every prerequisite PR, then the single release PR using merge commits.
   Resolve the final merge SHA from GitHub; verify its two parents and exact tree
   against the green release head. Recheck all open PRs and registry versions.

## Pre-tag: switch to published turbo-dom crates

Wait until the producer confirms publication. Check both the `turbo-dom` and
`turbo-dom-layout` 0.8.11 index entries are present and not yanked. Compare the
published source and assets with the accepted cohort; record differences and
rerun affected controls. The local candidate receipt is not evidence that the
final published 0.8.11 archives are identical.

Keep both exact requirements in `crates/turbo-html2pdf-core/Cargo.toml`
(including the layout dev-dependency) at `=0.8.11`, remove any root Git patch
and local source-replacement config,
and update the lockfile. Check `cargo metadata --locked` for one coherent DOM
family and verify no Git sources remain. Run both `release-guard.sh v0.8.11` and
`release-guard.sh pyv0.8.11`, the full gates and
`cargo package -p turbo-html2pdf-core --locked`. Check package notices and npm
pack contents against the registry dependency. Preserve the earlier acceptance
receipt under its original SHA; do not relabel it as the final registry test.

Commit and push the final repin, open the release PR when authorized, and wait
for all required checks on its exact head. After a merge commit, verify its tree
against the tested head. Only then create `v0.8.11` and `pyv0.8.11` on that same
merge SHA and push the tags when publication is authorized.

## Optional Amazon Linux 2023 artifacts

The [Amazon Linux 2023 workflow](.github/workflows/al2023.yml) runs independently
on version tags and can also be dispatched manually. It builds base and SVG
addons with the native GNU linker in pinned AL2023 images on x64 and arm64.
Each upload requires an ELF audit for glibc 2.34 and PDF rendering in the
corresponding official Lambda Node.js 22 image. The workflow uploads separate
Actions artifacts with version, source and checksum receipts. See the
[deployment instructions](docs/deployment.md#amazon-linux-2023-and-aws-lambda).

## Tag, monitor and verify

After authorization and the green release merge, create annotated `vX.Y.Z` and
`pyvX.Y.Z` tags at that merge SHA, then push both. Never tag the PR branch tip.
The npm workflow requires real musl binaries and a successful Rust quality gate.
The crates workflow packages core, then publishes core before MCP. PyPI builds
wheels and sdist independently. Repository secrets `NPM_TOKEN`,
`CARGO_REGISTRY_TOKEN` and `PYPI_TOKEN` supply publication credentials; never put
credentials in files or logs. The crates/PyPI workflows can skip upload when a
secret is absent, so green build jobs alone are not registry publication proof.

Monitor all three tag workflows. Verify all six npm `latest` versions and packed
metadata/binaries, both crates.io versions and registry core dependency, and all
PyPI wheel/sdist versions. Verify the GitHub MCP archives too. Preserve failed
jobs and actual upload/index-wait outcomes; registry versions cannot be replaced.
If one registry fails after another succeeded, repair the concrete workflow
failure and retry only the missing publication, keeping the same release source.
