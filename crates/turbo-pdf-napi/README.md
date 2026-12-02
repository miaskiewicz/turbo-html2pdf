# turbo-html2pdf

Native HTML/CSS and Jinja-style templates to PDF for Node. Layout, pagination
and PDF generation run in Rust without Chromium or a separate service.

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

Compile once and render many times. Default sans-serif, serif and monospace fonts
are bundled. Pass named font objects to `Fonts.load` or `render` to use your own.

The addon supports named PNG/JPEG images, headers, footers, footnotes, endnotes,
links, watermarks, PDF append, PDF/A-2b, PDF/UA-1, CMYK, AES-256 encryption and
text stamping of existing PDFs. Install `turbo-html2pdf-svg` for SVG images.
Output is deterministic for the same inputs except when encryption is enabled.
HTML/CSS support is a subset; the engine does not fetch external assets.

- [API and examples](https://github.com/miaskiewicz/turbo-html2pdf/blob/main/docs/api.md)
- [Features and runtime limits](https://github.com/miaskiewicz/turbo-html2pdf/blob/main/docs/features.md)
- [Template and pagination guide](https://github.com/miaskiewicz/turbo-html2pdf/blob/main/docs/guide.md)
- [Benchmarks and deployment](https://github.com/miaskiewicz/turbo-html2pdf/blob/main/README.md)
- [TypeScript API](https://github.com/miaskiewicz/turbo-html2pdf/blob/main/crates/turbo-pdf-napi/index.d.ts)

The 0.8.8 release is a candidate; see the
[release notes](https://github.com/miaskiewicz/turbo-html2pdf/blob/main/docs/RELEASE-0.8.8.md).
MIT; bundled fonts have separate notices in `THIRD_PARTY_NOTICES.md`.
