# CSS support

turbo-html2pdf uses the shared turbo-dom cascade and layout engine. It supports
an HTML/CSS subset, not the full browser platform. This page is an overview,
not an exhaustive property list. The pinned layout crate's tests and Chrome
controls are the source of truth for individual cases. PDF pagination adds its
own [documented limits](paged-media.md#documented-pagination-limitations).

## 1. Selectors

Selectors are parsed and matched by turbo-dom's selector engine — the same engine
behind turbo-dom's `matches` / `querySelector*` — through its stylesheet entry points
(`turbo_dom::rtdom::query::parse_for_cascade` / `match_for_cascade`), and follow
Chrome 156 (checked against turbo-dom's Chrome control,
`crates/turbo-dom/tests/fixtures/cascade_selectors_chrome156.json`, and end to end
through the HTML path by turbo-dom-layout's `tests/cascade_selectors_chrome.rs`):

- simple selectors: type, universal, `*|` / `|` namespace prefixes, `.class`, `#id`,
  attribute selectors with every operator (`[a]`, `=`, `~=`, `|=`, `^=`, `$=`, `*=`,
  quoted or not, the `i`/`s` flags), CSS escapes and non-ASCII identifiers;
- all four combinators (descendant, `>`, `+`, `~`);
- pseudo-classes: the structural ones (`:first-child`, `:last-child`, `:only-child`,
  `:*-of-type`, `:nth-child()`, `:nth-last-child()` with `An+B of S`,
  `:nth-of-type()`, `:nth-last-of-type()`, `:root`, `:empty`), `:is()`, `:where()`,
  `:not()`, `:has()`, form state (`:checked`, `:disabled`, `:enabled`, `:required`,
  `:optional`, `:read-only`, `:read-write`), `:link` / `:any-link`, `:lang()`,
  `:defined`, `:scope` (= `:root`); pseudo-class names are ASCII case-insensitive;
- user-action and other dynamic pseudo-classes (`:hover`, `:focus`, `:visited`,
  `:target`, `:default`, `:placeholder-shown`, …) are valid and never match: a PDF is
  the resting state;
- pseudo-elements (`::before`, `::marker`, legacy `:before`, `::-webkit-*`, …) are
  valid and never match an element (no generated content).

A selector list is all-or-nothing, as in a browser: an unknown pseudo-class or
pseudo-element, an empty list item or a dangling combinator drops the whole rule
(`:is()` / `:where()` arguments are forgiving).

**Specificity** follows Selectors 4: `(ids, classes + attributes + pseudo-classes,
types + pseudo-elements)`, with `:where()` = 0 and `:is()` / `:not()` / `:has()` =
their most specific argument. The cascade layers UA styles below author CSS below
inline node styles.

The document (a template's rendered body, and the HTML path) is styled as a whole, as
in Chrome (#29): `<html>`, `<head>` and `<body>` are real elements — `html:first-child`,
`head + body`, `:root` match as in a browser, every `<style>` element (head or body, in
document order) is author CSS ahead of the caller's `css`, `body` has the UA
`margin: 8px`, and the root's (else `<body>`'s) background colour fills the page area.
Footnote bodies and running header/footer regions match as their own scope: no
ancestors above them and `:root` never matches. `t:` directives are never matched by
type selectors.

## Stylesheets and layout

The document's `<style>` elements and the caller's `css` participate in the
cascade; inline styles and `!important` are supported. The engine does not fetch
`@import` URLs. `@page` controls page geometry; see [paged media](paged-media.md#page-geometry--page).
Supported layout includes block and inline flow, flex, grid, tables, positioned
boxes and multi-column content. Support for a layout mode does not imply support
for every CSS property or every paginated edge case. For absolute and fixed
boxes, see [positioned boxes in print](paged-media.md#positioned-boxes-in-print).

Lengths include CSS pixels, physical units, percentages, `em`, `rem`, viewport
units and supported `calc()` forms. Grid tracks include `fr` units. CSS color
support includes hex, functional and named colors; `cmyk()` is available in
print-color mode. The precise parsing and layout behavior is covered in the
shared layout crate's tests, including `layout_value.rs`, `layout_r4.rs`, and
its grid and positioning tests.

### Common property groups

| Area | Supported examples |
| --- | --- |
| Box model | Width/height and min/max sizes, margin, padding, borders, border radius and `box-sizing`. |
| Flow and positioning | Block, inline, inline-block, flex, grid, table and list layout; relative, absolute and fixed positioning. |
| Text and fonts | Font family, size, weight and style; line height, alignment, decoration, whitespace and wrapping. `@font-face` supports `unicode-range` in face selection. |
| Background and paint | Colors, backgrounds, named image URLs and `clip: rect(...)`; PNG alpha is retained. |
| Paged layout | `@page` size/margin, break rules, widows/orphans, repeated table headers and columns. |

Coverage varies by property and context. A successful parse does not guarantee
browser-identical layout or paint, particularly across page breaks.

### Multi-column (since 0.8.1)

| Property | Accepted values |
|---|---|
| `column-count` | integer ≥ 1, or `auto` |
| `column-width` | `<length>`, or `auto` |
| `columns` (shorthand) | `<width> <count>` in either order |
| `column-gap` | `<length>`, `normal` (`1em`) |
| `column-rule-width` | `<length>`, `thin` / `medium` / `thick` / `none` |
| `column-rule-style` | `none` (default), `solid`, `dotted`, `dashed`, `double` (`groove` / `ridge` / `inset` / `outset` deferred — miaskiewicz/turbo-dom#419) |
| `column-rule-color` | any supported colour, or `currentcolor` |
| `column-rule` (shorthand) | `<width> <style> <color>` |
| `column-span` | `none` (default), `all` |

A box with a non-`auto` `column-count` or `column-width` establishes an
independent multi-column formatting context. turbo-dom-layout 0.8.1 lays its
children out balanced over the used columns; turbo-html2pdf-core then re-flows
that balance across pages — up to `used_count` columns per page, saturating one
before opening a fresh page (CSS `column-fill: auto` for every page but the
last, which balances to the tallest filled column), matching Chrome 156. See
[paged-media.md](paged-media.md#multi-column-pagination).

---

## Default styles and images

The engine applies a user-agent stylesheet for ordinary HTML, including the
body margin. Its definitions live in the shared `turbo-dom-layout` style module.
Node and WASM accept named PNG/JPEG bytes through `images`; names match
`<img src="...">` or CSS `url(...)`. PNG alpha is preserved. The SVG Node
package and the Rust `svg` feature add SVG image rasterization. Python currently
accepts its `images` argument but does not embed it. See [features](features.md)
for an example and binding limits. The core does not fetch remote images.
