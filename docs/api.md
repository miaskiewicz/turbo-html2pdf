# JavaScript, WASM and authoring APIs

Node and WASM compile a template into a reusable `Program`, then render it
with data. React and template packages author strings for that engine. See
[features](features.md) for runtime support and [paged media](paged-media.md)
for directive limits.

## 1. Node: `turbo-html2pdf`

```js
const { compile, Fonts, appendPdf, stamp } = require('turbo-html2pdf')
const { readFileSync, writeFileSync } = require('node:fs')

const program = compile('<h1>{{ title }}</h1><img src="logo">', {
  partials: { footer: '<p>Footer</p>' },
  missingPolicy: 'strict',
})
const fonts = Fonts.load([{ data: readFileSync('Go-Regular.ttf'), family: 'Go' }])
const { pdf, pageCount, diagnostics } = program.render({
  data: { title: 'Hello' },
  css: 'h1 { font-family: Go }',
  images: [{ name: 'logo', data: readFileSync('logo.png') }],
  now: 0,
}, fonts)
writeFileSync('out.pdf', pdf)
```

`compile(templateHtml, opts?)` accepts `partials`, `missingPolicy`
(`strict`, `empty` or `lenient`) and `includeMaxDepth`. `render(templateHtml,
opts?, fonts?)` is the one-shot version. `Program.render(opts?, fonts?)`
returns `{ pdf: Buffer, diagnostics, pageCount }`; `hasHeader()` and
`hasFooter()` report declared running regions. A reusable `Fonts` handle takes
`{ data: Buffer, family, weight?, italic? }` faces, as does per-render `fonts`.
Without supplied fonts the Node addon uses bundled defaults.

Render options include `data`, `css`, named `images`, `meta`, `watermark`,
`now`, `pdfA`, `pdfUa`, `lang`, `cmyk`, `encryption`, and `appendPdfs`.
`appendPdf(base, extras)` merges PDFs separately; `stamp(pdf, opts)` overlays
text on an existing PDF. The SVG package has the same API with SVG images
turned on. The complete contract, including `Encryption`, `StampOptions`,
diagnostics and `TurboPdfError`, is in [index.d.ts](../crates/turbo-pdf-napi/index.d.ts).
Fatal faults throw `TurboPdfError`; non-fatal lints are returned in diagnostics.
Body template keys come from `data` at the top level; running regions receive
them under `data` alongside the `page` object.

## 2. Browser: `turbo-html2pdf-wasm` and `turbo-html2pdf-wasm-fonts`

The lean package needs caller font bytes. The fonts package embeds the defaults:

```js
import init, { compile } from 'turbo-html2pdf-wasm-fonts'

await init()
const program = compile('<h1>{{ title }}</h1>')
const { pdf, pageCount, diagnostics } = program.render({ data: { title: 'Hello' } })
// pdf is a Uint8Array
```

The generated default initializer loads the WASM module. `compile` takes the
same compile options as Node. `Program.render(args)` accepts font objects with
`Uint8Array` data, named images `{ name, data: Uint8Array }`, metadata,
watermarks, `now`, `pdfA`, `pdfUa`, `lang`, `cmyk`, `encryption` and
`appendPdfs`. `Fonts.load(faces)` and `program.renderWithFonts(args, fonts)`
reuse parsed fonts. `appendPdf(base, extras)` merges existing PDFs. WASM does
not expose Node's post-render `stamp`; its standard builds omit SVG.

Node returns a `Buffer`, while WASM returns a `Uint8Array`. WASM diagnostics
contain `{ code, message, span }`; Node diagnostics use `{ code, message, line,
col }`. Fatal WASM errors are structured `{ code, message, span }` exceptions.
The WASM binding uses a fixed render clock when `now` is omitted; Node leaves
it unset. See [deployment](deployment.md) for Bun and the two WASM builds.

## 3. `turbo-html2pdf-react`

Author the template as React components. The components render **once at
authoring time** (via `renderToStaticMarkup`) into a turbo-html2pdf template *source
string* you then hand to `compile`. React is never on the render hot path; the
attribute values are **expression strings** resolved later in Rust, not evaluated
JS.

```ts
import { compileTemplate } from 'turbo-html2pdf-react'

const source = compileTemplate(<InvoiceDoc />)   // string: HTML + Jinja + t: directives
// → hand `source` to turbo-html2pdf or /wasm `compile(...)`
```

`compileTemplate(element, { trim?: boolean })` renders the element and trims by
default (`trim: false` to keep surrounding whitespace).

### Control-flow components → Jinja

| Component | Props | Emits |
|---|---|---|
| `If` | `cond: string` | `{% if COND %}…{% endif %}` |
| `ElseIf` | `cond: string` | `{% elif COND %}…` |
| `Else` | — | `{% else %}…` |
| `Each` | `of: string; as: string; index?: string` | `{% for AS in OF %}…{% endfor %}` (`index` adds `{% set INDEX = loop.index0 %}`) |
| `Switch` | `on: string` | `{% switch ON %}…{% endswitch %}` |
| `Case` | `value: string` | `{% case VALUE %}…` (comma in `value` = membership) |
| `Default` | — | `{% default %}…` |
| `Include` | `src: string; with?: string` | `{% include SRC [with CTX] %}` |
| `Expr` | `value: string` | `{{ VALUE }}` |
| `Raw` | `html: string` | the raw string verbatim (escape hatch for `class`/`style`/`t:style`) |

### Paged-media components → `t:` directives

| Component | Props | Emits |
|---|---|---|
| `RunningHeader` | `extent?` | `<t:running-header>…</t:running-header>` |
| `RunningFooter` | `extent?` | `<t:running-footer>…</t:running-footer>` |
| `Footnote` | `mark?; reset?` | `<t:footnote mark=… t:footnote-reset=…>…</t:footnote>` |
| `FootnoteSeparator` | — | `<t:footnote-separator>…</t:footnote-separator>` |
| `Page` | — | `<t:page>` (current page number) |
| `Pages` | — | `<t:pages>` (total page count) |
| `Leader` | — | `<t:leader>…</t:leader>` |
| `PageMaster` | `name; size?; orientation?; margin?` | `<t:page-master …>…</t:page-master>` |
| `Region` | `slot; extent?` | `<t:region …>…</t:region>` |
| `Variant` | `kind` | `<t:variant kind=…>…</t:variant>` |
| `UseMaster` | `name` | `<t:use-master name=…>` |
| `Counter` | `name; action?; step?; start?` | `<t:counter …>` |
| `Anchor` | `id` | `<t:anchor id=…>` |
| `Endnote` | — | `<t:endnote>…</t:endnote>` |
| `Endnotes` | — | `<t:endnotes>` |
| `Running` | `name; as?; policy?` | a host element (default `<span>`) with a `t:running="NAME"` **attribute** (this one emits an attribute, not a `t:` element) |

These emit the markup 1:1 — but remember that only the directives marked
**implemented** in [paged-media.md](paged-media.md#1-the-t-directives) actually do
anything at render time. Running regions, footnotes, page numbers, anchors and endnotes are implemented
in the standard bindings. `PageMaster`, `Region`, `Variant`, `UseMaster`,
`Counter` and `Leader` are deferred; custom footnote separator content is not
wired in. Rust callers enable `xref` and `endnotes` for anchors and endnotes.

---

## 4. `turbo-html2pdf-template`

A framework-free authoring frontend that emits the **same** template source
string as the React frontend (byte-identical to `renderToStaticMarkup` output),
with no React dependency. Everything is a plain function taking expression
strings (`packages/template/src/index.ts`):

```ts
// control flow → Jinja
ifBlock(cond, ...children)        // {% if %}…{% endif %}
elseIf(cond, ...children)         // {% elif %}…
elseBlock(...children)            // {% else %}…
each(of, as, ...children)         // {% for as in of %}…{% endfor %}
switchBlock(on, ...children)      // {% switch %}…{% endswitch %}
caseBlock(value, ...children)     // {% case %}…
defaultBlock(...children)         // {% default %}…
include(src, withCtx?)            // {% include … [with …] %}
expr(value)                       // {{ value }}

// paged media → t: directives
runningHeader({ extent? }, ...children)
runningFooter({ extent? }, ...children)
footnote({ mark?, reset? }, ...children)   // reset → t:footnote-reset attr
page()                            // <t:page></t:page>
pages()                           // <t:pages></t:pages>
leader()
pageMaster({ name, size?, orientation?, margin? }, ...children)
region({ slot, extent? }, ...children)
variant(kind, ...children)
useMaster(name)
counter({ name, action?, step?, start? })
running({ name, tag?, policy? }, ...children)   // t:running attr on host (default span)

// assembly
compileTemplate(...children)      // join + trim → the source string
```

Note: `running` here takes `tag?` (the React component takes `as?`). Author plain
text is *not* auto-escaped in this frontend, so you escape it yourself.

## 5. Python: `turbo-html2pdf`

```python
import turbo_html2pdf as pdf

program = pdf.compile('<h1>{{ title }}</h1>')
content, diagnostics, page_count = program.render_full(
    data={'title': 'Hello'}, pdf_ua=True, lang='en-US'
)
with open('out.pdf', 'wb') as output:
    output.write(content)
```

`render` returns PDF `bytes`; `render_full` also returns diagnostics and the
page count. `Fonts.load` accepts raw font bytes and assigns `font0`, `font1`,
and so on as family names. Python exposes `pdf_a`, `pdf_ua`, `lang`, `cmyk`,
`encryption`, `append_pdfs` and the separate `append_pdf` function. Its
`images` argument and `compile` options are currently ignored. It does not
expose Node's `stamp`. See the [Python README](../crates/turbo-pdf-py/README.md).

## 6. MCP: `turbo-html2pdf-mcp`

The native binary speaks MCP over stdio. Its tools are `render`, `append_pdf`,
and `check_template`. For example, a `tools/call` request can use:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "render",
    "arguments": {
      "templateHtml": "<h1>{{ title }}</h1>",
      "data": { "title": "Hello" },
      "pdfUa": true,
      "lang": "en-US"
    }
  }
}
```

`render` accepts CSS, metadata, watermarks, conformance and encryption options,
partials and named fonts/images. Binary inputs use `{ path }` or `{ dataBase64 }`.
Without `out` the result contains a base64 PDF; `out` writes a file instead.
The standard MCP build has bundled fonts and omits SVG; its Rust crate has an
optional `svg` feature. See the [tool schemas](../crates/turbo-html2pdf-mcp/src/lib.rs)
for the exact argument shapes.
