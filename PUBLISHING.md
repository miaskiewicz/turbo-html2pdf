# Publishing turbo-html2pdf

The Rust workspace, public Node packages and Python project release in lockstep.
The private root `turbo-pdf-monorepo` package remains 0.0.1; it is not published.
The workflows are the executable procedure:

| Tag | Workflow | Published artifacts |
| --- | --- | --- |
| `vX.Y.Z` | `.github/workflows/release.yml` | npm `turbo-html2pdf`, `-react`, `-template`, `-wasm`, `-wasm-fonts`, `-svg`; GitHub MCP archives |
| `vX.Y.Z` | `.github/workflows/release-crates.yml` | crates.io `turbo-html2pdf-core`, then `turbo-html2pdf-mcp` |
| `pyvX.Y.Z` | `.github/workflows/release-py.yml` | PyPI `turbo-html2pdf`: four platform wheels and an sdist |

The v0.8.7 release uses the published `turbo-dom-layout` and `turbo-dom` crates with
exact `=0.8.7` requirements. Follow the
[pre-tag steps](#pre-tag-drop-the-pre-publish-patch) when transitioning from a
temporary Git pin to registry crates. The crates release workflow waits for the
locked registry versions using `scripts/wait-crates-index.sh`. All three tag
workflows run a tag-only `release-guard` job (`scripts/release-guard.sh`) that fails
while a `[patch]` section or a git source in `Cargo.lock` remains, or when the
workspace, Cargo.lock, napi/react/template `package.json`, `pyproject.toml` or mcp's
core pin disagree with the tag.

The v0.8.8 candidate currently retains the accepted Git cohort at
`6d575412dc7f2789aa6d12b3d57a8617fb7630fb`. That commit's DOM manifests
are still 0.8.7. After the producer publishes its final release, review the
published source, coherently repin the core and layout requirements and lockfile,
and rerun the gates against that final graph. The v0.8.7 commands below are a
historical example, not instructions to release v0.8.8 against 0.8.7.
See [the candidate notes](docs/RELEASE-0.8.8.md) for the remaining steps.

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
   While the turbo-dom crates are not yet on crates.io (patch present), only a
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

## Pre-tag: drop the pre-publish patch

Once the matching dependencies are published, remove the temporary patch and
keep the exact registry requirements. Verify the v0.8.7 candidate before tagging:

```sh
# 1. turbo-dom-layout 0.8.7 and turbo-dom 0.8.7 must be on crates.io.
for c in turbo-dom turbo-dom-layout; do
  curl -fsSL "https://index.crates.io/tu/rb/$c" |
    jq -e -s 'any(.[]; .vers == "0.8.7" and .yanked == false)' >/dev/null || exit 1
  echo "$c 0.8.7 ok"
done
# 2. Delete the `[patch.crates-io]` section (and its comment) from the root Cargo.toml.
# 3. Re-lock ONLY those two crates from crates.io (no unrelated lockfile churn).
cargo update -p turbo-dom-layout -p turbo-dom
git diff --stat Cargo.lock                    # only the two entries (source + checksum)
! grep -n 'source = "git+' Cargo.lock         # no git sources left
# 4. Guards and gates against the registry crates.
sh scripts/release-guard.sh v0.8.7 && sh scripts/release-guard.sh pyv0.8.7
cargo test --workspace
cargo package -p turbo-html2pdf-core --locked # full verify now that deps are published
node scripts/package-notices.mjs --check      # notices built from the registry crate
node scripts/package-notices.mjs --pack && (cd crates/turbo-pdf-napi && npm pack --dry-run)
# 5. Commit ("release: drop the turbo-dom pre-publish patch"), push, wait for green CI.
```

Then merge with a merge commit and tag that merge SHA (next section):
`git tag -a v0.8.7 "$RELEASE_SHA" -m "Release v0.8.7"` and
`git tag -a pyv0.8.7 "$RELEASE_SHA" -m "Python release v0.8.7"`, then
`git push origin v0.8.7 pyv0.8.7`.

## Optional Amazon Linux 2023 artifacts

The [Amazon Linux 2023 workflow](.github/workflows/al2023.yml) runs independently
on version tags and can also be dispatched manually. It builds base and SVG
addons with the native GNU linker in pinned AL2023 images on x64 and arm64.
Each upload requires an ELF audit for glibc 2.34 and PDF rendering in the
corresponding official Lambda Node.js 22 image. The workflow uploads separate
Actions artifacts with version, source and checksum receipts. See the
[deployment instructions](README.md#amazon-linux-2023-and-aws-lambda).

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
