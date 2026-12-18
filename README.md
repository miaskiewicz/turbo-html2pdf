# turbo-html2pdf

Turn HTML, CSS and Jinja-style templates into PDFs with a native Rust engine.
It handles layout and pagination without Chromium or a separate service. The
same engine also runs in a browser through WebAssembly.

## Quick start

```sh
npm install turbo-html2pdf
```

```js
const { compile } = require('turbo-html2pdf')
const { writeFileSync } = require('node:fs')

const program = compile('<h1>{{ title }}</h1><p>{{ body }}</p>')
const { pdf, pageCount, diagnostics } = program.render({
  data: { title: 'Hello', body: 'World' },
  css: '@page { size: A4; margin: 20mm }',
})
writeFileSync('out.pdf', pdf)
```

Compile once and render again with different data. Node and Python include
fonts for `sans-serif`, `serif` and `monospace`; callers can also provide their
own. Body templates use top-level data keys (`{{ title }}`). Running regions
use `{{ data.title }}` and expose `page.number` and `page.total`.

## Packages

| Package | Use |
| --- | --- |
| [`turbo-html2pdf`](crates/turbo-pdf-napi/README.md) | Node native addon; `Buffer` output. |
| `turbo-html2pdf-svg` | Node addon with SVG image support. |
| `turbo-html2pdf-wasm` | Browser WASM; supply font bytes. |
| `turbo-html2pdf-wasm-fonts` | Browser WASM with bundled fonts. |
| `turbo-html2pdf-react` | Author template strings with React components. |
| `turbo-html2pdf-template` | Author template strings with plain functions. |
| [`turbo-html2pdf` on PyPI](crates/turbo-pdf-py/README.md) | Python binding; returns `bytes`. |
| [`turbo-html2pdf-core`](crates/turbo-html2pdf-core/README.md) | Rust engine with opt-in features. |
| `turbo-html2pdf-mcp` | Rust MCP server: `render`, `append_pdf`, `check_template`. |

The React and template packages create template strings; a render package turns
those strings into PDFs. See the [API guide](docs/api.md) for runtime differences,
[deployment notes](docs/deployment.md) for Lambda and Bun, and the
[font notices](THIRD_PARTY_NOTICES.md) for bundled-font licenses.

## What it can do

- Lay out the supported HTML/CSS subset, including flex, grid and tables. Paginate
  with `@page`, break rules, repeated table headers, running headers and footers,
  footnotes, and multi-column content.
- Use MiniJinja expressions, loops, includes, filters and `t:` directives.
  Endnotes and anchors are enabled in the standard Node, Python, WASM and MCP
  builds; Rust callers enable the corresponding features.
- Embed and subset fonts; render named PNG/JPEG images in Node and WASM. The SVG
  Node package and Rust `svg` feature rasterize SVG images. The Python `images`
  argument is currently accepted but does not embed images.
- Add links and watermarks, and append pages from other PDFs. Node can also
  stamp an existing PDF. Optional output modes include PDF/A-2b, PDF/UA-1,
  CMYK and AES-256 encryption.

The core does not fetch external assets: supply images and fonts to the binding.
Output is deterministic for the same inputs and settings; encryption uses random
salts and IVs. See [features and limits](docs/features.md) for options, binding
support and examples. HTML/CSS support is a subset, not browser parity; see the
[CSS guide](docs/css-support.md) and [pagination limits](docs/paged-media.md#documented-pagination-limitations).

## Docs

- [User guide](docs/guide.md) · [API](docs/api.md) · [Template DSL](docs/dsl.md)
- [Paged media](docs/paged-media.md) · [CSS support](docs/css-support.md) · [Live layout snapshots](docs/live-layout-snapshot.md)
- [Benchmarks and methodology](docs/benchmarks.md) · [Changelog](CHANGELOG.md)
- [Build and release](PUBLISHING.md) · [Agent workflows](docs/AGENTS.md)

## Development

```sh
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
pnpm install --frozen-lockfile
pnpm check
```

CI also checks Rust feature variants, complexity, 100% line coverage and binding
conformance. See [PUBLISHING.md](PUBLISHING.md) for the full gate.

Version **0.8.11** is feature-frozen on this release branch with exact
`turbo-dom` and `turbo-dom-layout` 0.8.11 requirements and verified local producer
archives from `4ad6519a2`. The ordinary NAPI release build passes on that pin;
earlier full-suite results retain their original source. Final producer CI and
registry acceptance require separate receipts. See the
[candidate notes](docs/RELEASE-0.8.11.md), [local gate receipt](docs/RELEASE-0.8.11-VALIDATION.md)
and [release readiness](docs/evidence/release-0.8.11-ready.json).

## License

MIT. Bundled fonts have separate licenses in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
