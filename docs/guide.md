# turbo-html2pdf user guide

turbo-html2pdf turns a **template** + **data** (+ optional CSS and fonts) into a PDF.
The template is HTML markup with embedded [MiniJinja](https://github.com/mitsuhiko/minijinja)
logic and `t:` paged-media directives. Pagination is automatic — **page count is
an output, never an input.**

This guide is split into focused pages. Deferred and partial features are
flagged alongside the supported behavior.

## Contents

- **[Templating DSL](dsl.md)** — the Jinja base, the `{% switch %}` extension,
  the document-domain filters (`currency`, `number`, `percent`, `ordinal`, `pad`,
  `truncate`, `wordwrap`, `date`, `datetime`), and `now()`.
- **[Paged media](paged-media.md)** — the `t:` directives (with
  implemented/deferred status), running headers/footers and the per-page context
  (`page.number` / `page.total` / `page.is_first` / `page.is_last`), footnotes
  (marks, auto-numbering, reset modes, separator, oversized continuation), and
  pagination (`@page` geometry, break rules, orphans/widows, repeated table
  headers).
- **[CSS support](css-support.md)** — the supported selector / property / unit /
  color subset and the UA default stylesheet.
- **[JS / React / WASM API](api.md)** — `turbo-html2pdf`, `turbo-html2pdf-wasm`,
  `turbo-html2pdf-react`, `turbo-html2pdf-template`, and the **compile-once / render-many**
  `Program` warm-start pattern.

## A minimal example

Template:

```html
<h1>{{ title }}</h1>
<t:running-footer>Page <t:page/> of <t:pages/></t:running-footer>
{% for line in lines %}
  <p>{{ line.label }}: {{ line.amount | currency("USD") }}</p>
{% endfor %}
```

Render it (Node, `turbo-html2pdf`):

```js
const { compile } = require('turbo-html2pdf')
const fs = require('node:fs')

const program = compile(templateSource)   // compile once
const { pdf } = program.render({           // render many
  data: { title: 'Invoice', lines: [{ label: 'Widget', amount: 1234.5 }] },
  css: '@page { size: A4; margin: 20mm }',
  now: 0,
})
fs.writeFileSync('invoice.pdf', pdf)
```

## Feature support and limits

See [features and runtime support](features.md) for images, output modes and
binding differences. In particular, Node and WASM support named raster images;
the Python `images` argument is currently ignored. Endnotes and anchors are
implemented in the standard bindings and have feature gates in Rust.

Page masters, general counters and leaders remain deferred. Custom footnote
separator content is not wired in, and `section` footnote reset behaves as
continuous numbering. See [paged media](paged-media.md#1-the-t-directives) for the
current directive table and [pagination limits](paged-media.md#documented-pagination-limitations).
