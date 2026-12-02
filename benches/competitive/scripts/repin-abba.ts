import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { FONTS, FONT_FAMILY } from "../src/workloads/fonts.ts";
import { getWorkload } from "../src/workloads/index.ts";
import { bodyHtml, layoutCss } from "../src/workloads/html.ts";
import { summarize } from "../src/runner/stats.ts";

const [baseArg, candidateArg, output, runsArg = "20"] = process.argv.slice(2);
if (!baseArg || !candidateArg || !output)
  throw new Error("usage: repin-abba.ts BASE CANDIDATE OUTPUT [RUNS]");
const runs = Number(runsArg);
if (!Number.isInteger(runs) || runs < 0) throw new Error("invalid runs");
const files = [resolve(baseArg), resolve(candidateArg)];
const require = createRequire(import.meta.url);
const engines = files.map((file) => require(file));
if (engines.some((engine) => engine.version() !== "0.8.7"))
  throw new Error("unexpected engine version");
const faces = [
  { data: readFileSync(FONTS.regular), family: FONT_FAMILY, weight: 400 },
  { data: readFileSync(FONTS.bold), family: FONT_FAMILY, weight: 700 },
];
const fonts = engines.map((engine) => engine.Fonts.load(faces));
const hash = (data: Buffer) => createHash("sha256").update(data).digest("hex");
const startedAt = new Date().toISOString();
const results = [];
for (const id of ["invoice", "report-100", "legal", "mixed"]) {
  const workload = getWorkload(id as never);
  const html = bodyHtml(workload);
  const css = layoutCss(workload);
  const programs = engines.map((engine) => engine.compile(html));
  for (const mode of ["warm", "cold"]) {
    const render = (i: number) =>
      mode === "warm"
        ? programs[i].render({ css, now: 0 }, fonts[i])
        : engines[i].compile(html).render({ css, now: 0, fonts: faces });
    const reference = render(0).pdf;
    if (!reference.equals(render(1).pdf)) throw new Error(`PDF mismatch: ${id} ${mode}`);
    for (let i = 0; i < (runs ? 10 : 0); i++) {
      render(0);
      render(1);
    }
    const blocks = [];
    for (let round = 1; round <= (runs ? 2 : 0); round++) {
      for (const index of [0, 1, 1, 0, 1, 0, 0, 1]) {
        const samples = [];
        for (let i = 0; i < runs; i++) {
          const start = performance.now();
          const result = render(index);
          samples.push(performance.now() - start);
          if (!result.pdf.length) throw new Error("empty PDF");
        }
        blocks.push({ round, engine: index ? "B" : "A", samples, summary: summarize(samples) });
      }
    }
    results.push({
      id,
      mode,
      htmlSha256: hash(Buffer.from(html)),
      cssSha256: hash(Buffer.from(css)),
      pdfSha256: hash(reference),
      blocks,
    });
  }
}
writeFileSync(
  resolve(output),
  JSON.stringify(
    {
      files,
      hashes: files.map((file) => hash(readFileSync(file))),
      node: process.version,
      sequence: "ABBA BAAB, twice",
      runsPerBlock: runs,
      warmupPerEngine: runs ? 10 : 0,
      fontHashes: faces.map((face) => hash(face.data)),
      startedAt: startedAt,
      method:
        "A is published v0.8.7 DOM; B is frozen DOM candidate. Same-process render latency in milliseconds. Cold includes compile and font setup, not process startup. Byte-identical PDF preflight for each case.",
      results,
    },
    null,
    2,
  ) + "\n",
);
