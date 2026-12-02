# Features and runtime support

The engine renders an HTML/CSS and MiniJinja template into pages, then emits a
PDF. See [CSS support](css-support.md), [paged media](paged-media.md) and the
[template DSL](dsl.md) for the supported subset and limits.

## Output and document features

| Feature | Use and limits |
| --- | --- |
| Fonts | Node, Python and MCP include default sans, serif and monospace fonts. WASM has separate lean and bundled-font packages. Callers can supply fonts and reuse a `Fonts` handle; `@font-face unicode-range` participates in face selection. |
| Images | Node and WASM accept named PNG/JPEG bytes for `<img>` and CSS backgrounds. PNG alpha and JPEG EXIF orientation are handled. The SVG Node package and Rust `svg` feature add SVG rasterization. Python currently accepts `images` but ignores it. |
| Running regions and notes | `<t:running-header>`, `<t:running-footer>`, page numbers and footnotes work in the core. Endnotes are enabled in the standard bindings and gated by `endnotes` in Rust. |
| Links | Absolute external links and internal destinations are supported; internal links use Rust's `xref` feature. See [link limits](#links). |
| PDF/A-2b and PDF/UA-1 | Opt in per render via `pdfA` / `pdfUa` in Node and WASM; use `pdf_a` / `pdf_ua` in Python. These modes change the output and have document-content requirements. |
| CMYK | Enable `cmyk` per render for DeviceCMYK output. |
| Encryption | Set `encryption` for AES-256 password protection. Encrypted output is intentionally non-deterministic. |
| Append | Pass `appendPdfs` in Node/WASM or `append_pdfs` in Python, or use `appendPdf` / `append_pdf` on existing PDFs. |
| Watermarks | Node and WASM render a text or named-image watermark behind the page. Node `stamp` overlays text onto an existing PDF, with optional decryption and re-encryption. |

Node's standard addon includes endnotes, xref, PDF/A, PDF/UA, print color,
append, encryption and stamp. Python and MCP include the same set except stamp;
WASM includes them except stamp and SVG. Rust defaults to `bundled-fonts`; enable
`endnotes`, `xref`, `print-color`, `pdf-a`, `pdf-ua`, `append`, `encrypt`,
`stamp` or `svg` as needed. See the [core manifest](../crates/turbo-html2pdf-core/Cargo.toml)
for the exact feature graph.

## Node examples

```js
const { compile, appendPdf, stamp } = require('turbo-html2pdf')
const { readFileSync } = require('node:fs')
const program = compile('<h1 id="top">{{ title }}</h1><a href="#top">Top</a><img src="logo">')
const { pdf, pageCount, diagnostics } = program.render({
  data: { title: 'Report' },
  images: [{ name: 'logo', data: readFileSync('logo.png') }],
  pdfUa: true,
  lang: 'en-US',
  watermark: { text: 'DRAFT' },
})

// Append after rendering, or pass appendPdfs: [extra] in render options.
const merged = appendPdf(pdf, [readFileSync('extra.pdf')])
const marked = stamp(merged, { watermark: { text: 'COPY' } })
```

```js
const encrypted = program.render({
  data: { title: 'Private' },
  encryption: { userPassword: 'open-me', ownerPassword: 'owner-secret' },
}).pdf
```

`stamp` is text-only; its options also accept `password` for encrypted input
and `encryption` for the output. For full Node types see
[`index.d.ts`](../crates/turbo-pdf-napi/index.d.ts). The separate
`turbo-html2pdf-svg` package has the same Node API with SVG enabled.

## Links

An element `id` or `<t:anchor name="chapter"/>` can define a destination;
`<a href="#chapter">` links to it. Absolute `https:` and `mailto:` links can
be emitted as URI links. Relative links have no base URL. A block internal
link's rectangle currently covers only its text; inline external links do not
get annotations. See [paged media](paged-media.md) for feature gates and other
pagination limits.
