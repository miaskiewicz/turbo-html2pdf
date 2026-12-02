# Deployment

### Amazon Linux 2023 and AWS Lambda

The [Amazon Linux 2023 workflow](../.github/workflows/al2023.yml) produces optional
`al2023-napi-x64` and `al2023-napi-arm64` downloads. Each contains a `base` addon for
`turbo-html2pdf` and an `svg` addon for `turbo-html2pdf-svg`. The workflow checks each
ELF file's glibc requirements against 2.34 and loads and renders with it in the
matching AWS Lambda Node.js 22 image.

Download the artifact that matches your deployment architecture and the exact
version of the npm package you install. Replace the matching native addon in
your deployment before bundling it. For the base x64 package, run the following
from your project's directory after extracting the artifact.

```sh
artifact=./al2023-napi-x64
package_dir=$(dirname "$(node -p "require.resolve('turbo-html2pdf/package.json')")")
test "$(cat "$artifact/VERSION")" = "$(node -p "require('turbo-html2pdf/package.json').version")" &&
  (cd "$artifact/base" && sha256sum -c sha256.txt) &&
  install -m 0644 "$artifact/base/turbo-pdf-napi.linux-x64-gnu.node" "$package_dir/"
```

For arm64, use the arm64 artifact and filename. For SVG, select the artifact's
`svg` directory and the installed `turbo-html2pdf-svg` package. The workflow
verifies AL2023 with glibc 2.34.

### Bun single-file executables (`bun build --compile`)

For a Bun standalone executable, use a **WASM** package. The Node addon loader
resolves native `.node` files dynamically, so those files need separate packaging
and deployment. Bun can embed the `.wasm` using `import ... with { type: 'file' }`:

```ts
import initPdf, { compile } from 'turbo-html2pdf-wasm-fonts'
import wasm from 'turbo-html2pdf-wasm-fonts/turbo_pdf_wasm_bg.wasm' with { type: 'file' }

// Load the bytes yourself — a URL/path won't resolve inside the compiled binary.
const bytes = await Bun.file(wasm).bytes()
await initPdf({ module_or_path: bytes })   // single-object form; positional initPdf(bytes) is deprecated

const program = compile('<h1>{{ t }}</h1>')
const { pdf } = program.render({ data: { t: 'Hi' },
                                 css: 'h1{font-family:sans-serif;font-size:24pt}' })
```

Pass the wasm bytes to `initPdf` as `{ module_or_path: bytes }` — the bare
positional `initPdf(bytes)` still works but logs a wasm-bindgen deprecation
warning.
