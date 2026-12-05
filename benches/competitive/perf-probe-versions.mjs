// Interleaved A/B warm-render probe comparing two BUILT turbo-html2pdf addons:
//   A = v0.8.8  (TH2P_A), B = v0.8.9 (TH2P_B)
// Same ABBABAAB drift-cancelling design as perf-probe.mjs. Drives the napi API
// directly (compile + Fonts.load + program.render), mirroring the warm path of
// src/adapters/turbopdf.ts, so numbers are comparable to the jspdf probe.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { WORKLOADS } from "./src/workloads/index.ts";
import { FONTS, FONT_FAMILY } from "./src/workloads/fonts.ts";
import { bodyHtml, layoutCss } from "./src/workloads/html.ts";
import { summarize } from "./src/runner/stats.ts";

const require = createRequire(import.meta.url);
const A_PATH =
  process.env.TH2P_A ?? "/private/tmp/th2p-perf/crates/turbo-pdf-napi/turbo-pdf-napi.node";
const B_PATH =
  process.env.TH2P_B ?? "/private/tmp/th2p-release-089/crates/turbo-pdf-napi/turbo-pdf-napi.node";
const PATTERN = "ABBABAAB";
const REPS = Number(process.env.REPS ?? 25);
const WARMUP = Number(process.env.WARMUP ?? 15);
const IDS = ["invoice", "report-100", "legal", "mixed"];

const fontFaces = [
  { data: readFileSync(FONTS.regular), family: FONT_FAMILY, weight: 400 },
  { data: readFileSync(FONTS.bold), family: FONT_FAMILY, weight: 700 },
];

function engine(path) {
  const napi = require(path);
  const fonts = napi.Fonts.load(fontFaces);
  const programs = new Map();
  return {
    version: napi.version(),
    warm(id) {
      const w = WORKLOADS.get(id);
      let p = programs.get(id);
      if (!p) {
        p = napi.compile(bodyHtml(w));
        programs.set(id, p);
      }
      const t = performance.now();
      const { pdf } = p.render({ css: layoutCss(w), now: 0 }, fonts);
      return { ms: performance.now() - t, bytes: pdf.length };
    },
  };
}

function interleaved(a, b, id) {
  for (let i = 0; i < WARMUP; i++) {
    a.warm(id);
    b.warm(id);
  }
  const sa = [],
    sb = [];
  for (let r = 0; r < REPS; r++) {
    for (const ch of PATTERN) (ch === "A" ? sa : sb).push((ch === "A" ? a : b).warm(id).ms);
  }
  return { a: summarize(sa), b: summarize(sb) };
}

const a = engine(A_PATH);
const b = engine(B_PATH);
console.log(`A = v${a.version} (${A_PATH})`);
console.log(`B = v${b.version} (${B_PATH})`);
for (let round = 1; round <= Number(process.env.ROUNDS ?? 2); round++) {
  console.log(`\n=== round ${round} (REPS=${REPS}, ${REPS * 4}/engine, WARMUP=${WARMUP}) ===`);
  console.log(
    `workload    | ${a.version} min | ${b.version} min | min Δ | ${a.version} p50 | ${b.version} p50 | p50 Δ`,
  );
  for (const id of IDS) {
    const { a: ra, b: rb } = interleaved(a, b, id);
    const md = (((rb.min - ra.min) / ra.min) * 100).toFixed(1);
    const pd = (((rb.p50 - ra.p50) / ra.p50) * 100).toFixed(1);
    console.log(
      `${id.padEnd(11)} | ${ra.min.toFixed(2).padStart(8)} | ${rb.min.toFixed(2).padStart(8)} | ${(md + "%").padStart(6)} | ${ra.p50.toFixed(2).padStart(8)} | ${rb.p50.toFixed(2).padStart(8)} | ${(pd + "%").padStart(6)}`,
    );
  }
}
