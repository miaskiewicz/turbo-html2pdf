// Interleaved A/B warm-render probe: turbo-html2pdf (A) vs jspdf (B).
// Samples are taken in an ABBABAAB pattern (balanced 4A/4B, no systematic slot
// bias) repeated REPS times, so slow-drift CPU contention from other processes
// cancels out instead of landing on one engine (block A-then-B design is biased
// under drift). Reports min (contention-robust best case) and p50.
import { TurboPdfAdapter } from "./src/adapters/turbopdf.ts";
import { JspdfAdapter } from "./src/adapters/jspdf.ts";
import { WORKLOADS } from "./src/workloads/index.ts";
import { summarize } from "./src/runner/stats.ts";

const PATTERN = "ABBABAAB";
const REPS = Number(process.env.REPS ?? 25); // 25*8 = 200 renders -> 100 per engine
const WARMUP = Number(process.env.WARMUP ?? 15);
const IDS = ["invoice", "report-100", "legal", "mixed"];

async function interleaved(a, b, w) {
  for (let i = 0; i < WARMUP; i++) {
    await a.renderWarm(w);
    await b.renderWarm(w);
  }
  const sa = [];
  const sb = [];
  for (let r = 0; r < REPS; r++) {
    for (const ch of PATTERN) {
      const eng = ch === "A" ? a : b;
      const sink = ch === "A" ? sa : sb;
      sink.push((await eng.renderWarm(w)).timings.renderMs);
    }
  }
  return { a: summarize(sa), b: summarize(sb) };
}

const turbo = new TurboPdfAdapter();
const jspdf = new JspdfAdapter();
console.log(
  `detect turbo: ${(await turbo.detect()).version}  jspdf: ${(await jspdf.detect()).version}`,
);

async function oneRound(round) {
  console.log(`\n=== round ${round} (REPS=${REPS}, ${REPS * 4}/engine, WARMUP=${WARMUP}) ===`);
  console.log("workload    | turbo min | jspdf min | min gap | turbo p50 | jspdf p50 | p50 gap");
  for (const id of IDS) {
    const w = WORKLOADS.get(id);
    const { a, b } = await interleaved(turbo, jspdf, w);
    const mg = (a.min / b.min).toFixed(2);
    const pg = (a.p50 / b.p50).toFixed(2);
    console.log(
      `${id.padEnd(11)} | ${a.min.toFixed(2).padStart(9)} | ${b.min.toFixed(2).padStart(9)} | ${(mg + "x").padStart(7)} | ${a.p50.toFixed(2).padStart(9)} | ${b.p50.toFixed(2).padStart(9)} | ${(pg + "x").padStart(7)}`,
    );
  }
}

for (let round = 1; round <= Number(process.env.ROUNDS ?? 2); round++) await oneRound(round);
await turbo.dispose();
