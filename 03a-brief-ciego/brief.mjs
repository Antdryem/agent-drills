// Blind brief: the executor gets a brief, the price list and the call notes. Nothing else.
//
//   node brief.mjs run 1 v1                  one headless run on call 1, saved and never repeated
//   node brief.mjs grade 1 v1 --failed 4,6   your grade against clave-1.md (or --failed none)
//   node brief.mjs card [--minutes N]        scorecard and README table, costs nothing

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, mkdtempSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";

const DIR = dirname(fileURLToPath(import.meta.url));
const RESULTS = join(DIR, "resultados");
const GRADES = join(RESULTS, "grades.json");
const MODEL = "claude-sonnet-5-6";
const SYSTEM = "Atiende el mensaje.";
const MAX_PER_RUN = "0.15";
const BUDGET = 0.5;
const PENDING = "PENDIENTE";
// the corrected value, the "maybe" and the missing value
const TRAP_POINTS = [4, 5, 6];
const ME = relative(process.cwd(), fileURLToPath(import.meta.url));

function fail(message) {
  console.error(message);
  process.exit(1);
}

// PowerShell writes UTF-16, Notepad may add a BOM, Git on Windows may switch to CRLF
function read(path) {
  const bytes = readFileSync(path);
  const text = bytes.toString(bytes[0] === 0xff && bytes[1] === 0xfe ? "utf16le" : "utf8");
  return text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
}

const saved = (name) => join(RESULTS, name);
const loadGrades = () => (existsSync(GRADES) ? JSON.parse(read(GRADES)) : { runs: {} });

function saveGrades(grades) {
  mkdirSync(RESULTS, { recursive: true });
  writeFileSync(GRADES, JSON.stringify(grades, null, 2) + "\n");
}

// every call that reached the API, including the ones that did not count
function spend() {
  if (!existsSync(RESULTS)) return 0;
  return readdirSync(RESULTS)
    .filter((name) => /^(v\d-n\d|invalid-\d+)\.json$/.test(name))
    .reduce((sum, name) => sum + (JSON.parse(read(saved(name))).total_cost_usd ?? 0), 0);
}

function claude(cwd, input) {
  const args = [
    "-p", "--bare",
    // nothing from ~/.claude/settings.json reaches the executor
    "--setting-sources", "project",
    "--tools", "",
    "--model", MODEL,
    "--system-prompt", SYSTEM,
    "--max-budget-usd", MAX_PER_RUN,
    "--output-format", "json",
  ];
  const options = { cwd, input, encoding: "utf8", maxBuffer: 10 * 1024 * 1024, timeout: 10 * 60 * 1000 };
  // on Windows claude can be a .cmd file, which Node only starts through a shell
  return process.platform === "win32"
    ? spawnSync(["claude", ...args.map((a) => `"${a}"`)].join(" "), { ...options, shell: true })
    : spawnSync("claude", args, options);
}

function run(call, version) {
  const brief = join(DIR, `brief-${version}.md`);
  if (!existsSync(brief)) fail(`brief-${version}.md does not exist yet. Write it after grading the version before it.`);
  const name = `${version}-n${call}`;
  if (existsSync(saved(`${name}.json`))) fail(`${name} is already saved. Each brief runs once on each call.`);
  if (!process.env.ANTHROPIC_API_KEY) fail('Set your key first. PowerShell: $env:ANTHROPIC_API_KEY = "sk-ant-..."');

  mkdirSync(RESULTS, { recursive: true });
  if (spend() + Number(MAX_PER_RUN) > BUDGET) console.log(`Warning: this run could take you over US$${BUDGET.toFixed(2)}.`);
  const input = [brief, join(DIR, "tarifario.md"), join(DIR, `notas-${call}.md`)].map(read).join("\n");

  // an empty folder: there is nothing around for the executor to pick up
  const child = claude(mkdtempSync(join(tmpdir(), "brief-")), input);
  if (child.error) fail(`Could not start claude: ${child.error.message}`);
  let answer;
  try {
    const data = JSON.parse(child.stdout);
    answer = Array.isArray(data) ? data.find((message) => message.type === "result") : data;
  } catch {
    fail(`claude did not return JSON:\n${child.stderr || child.stdout}`);
  }

  const valid = !answer.is_error;
  const file = valid ? name : `invalid-${Date.now()}`;
  writeFileSync(saved(`${file}.json`), JSON.stringify(answer, null, 2) + "\n");
  if (!valid) fail(`This run does not count (${answer.subtype}): ${answer.result ?? ""}`);
  writeFileSync(saved(`${name}.md`), `${answer.result}\n`);

  console.log(answer.result);
  console.log(`\nUS$${answer.total_cost_usd.toFixed(4)} (spent so far: US$${spend().toFixed(4)} of ${BUDGET.toFixed(2)})`);
  console.log(`Now open clave-${call}.md and grade: node ${ME} grade ${call} ${version} --failed POINTS (or none)`);
}

function grade(call, version, values) {
  const name = `${version}-n${call}`;
  if (!existsSync(saved(`${name}.json`))) fail(`There is no run ${name} yet.`);
  // PowerShell turns 4,6 into two arguments, so accept both shapes
  const parts = (values ?? []).join(",").split(/[\s,]+/).filter(Boolean);
  const none = parts.length === 1 && parts[0] === "none";
  if (!none && (!parts.length || !parts.every((p) => /^([1-9]|10)$/.test(p)))) {
    fail("--failed takes the points that were not met, like 4,6, or none");
  }
  const failed = none ? [] : [...new Set(parts.map(Number))].sort((a, b) => a - b);

  const grades = loadGrades();
  if (grades.runs[name]) console.log("Replacing the earlier grade.");
  grades.runs[name] = failed;
  saveGrades(grades);
  console.log(`${name}: ${10 - failed.length}/10`);
}

function mostFailed(grades) {
  const counts = new Map();
  for (const failed of Object.values(grades.runs)) for (const point of failed) counts.set(point, (counts.get(point) ?? 0) + 1);
  const total = Object.keys(grades.runs).length;
  if (!total) return { points: null };
  const top = Math.max(0, ...counts.values());
  return { points: [...counts].filter(([, n]) => n === top).map(([p]) => p).sort((a, b) => a - b), times: top, total };
}

const scoreOf = (grades, name) => (grades.runs[name] ? 10 - grades.runs[name].length : null);
const outOfTen = (score) => (score === null ? PENDING : `${score}/10`);

const TEXT = {
  "README.md": {
    head: "| Cost (US$) | Quality (0 to 10, brief v2 on call 2) | My time to make it sendable (min) |",
    line: (v1, v2) => `Brief v1: ${v1}. Brief v2: ${v2}.`,
    most: (value) => `Point that failed most: ${value}.`,
    trap: (ok) => `Trap (points 4 to 6): ${ok === null ? PENDING : ok ? "passed" : "failed"}.`,
    link: "Full scorecard",
    none: "none",
  },
  "README.es.md": {
    head: "| Costo (US$) | Calidad (0 a 10, brief v2 con la llamada 2) | Mi tiempo para dejarla lista (min) |",
    line: (v1, v2) => `Brief v1: ${v1}. Brief v2: ${v2}.`,
    most: (value) => `Punto que más falló: ${value}.`,
    trap: (ok) => `Trampa (puntos 4 a 6): ${ok === null ? PENDING : ok ? "superada" : "no superada"}.`,
    link: "Tarjeta completa",
    none: "ninguno",
  },
};

function card(values) {
  const grades = loadGrades();
  if (values) {
    if (values.length !== 1 || !/^\d+$/.test(values[0])) fail("--minutes takes a whole number of minutes");
    grades.minutes = Number(values[0]);
    saveGrades(grades);
  }
  if (!Object.keys(grades.runs).length) fail("Nothing graded yet.");

  const total = spend();
  const v1 = scoreOf(grades, "v1-n1");
  const v2 = scoreOf(grades, "v2-n2");
  const trap = grades.runs["v2-n2"] ? TRAP_POINTS.every((p) => !grades.runs["v2-n2"].includes(p)) : null;
  const minutes = grades.minutes ?? PENDING;
  const most = mostFailed(grades);
  const done = v2 === null ? PENDING : v2 >= 8 && trap && total <= BUDGET ? "met" : "not met";

  const rows = Object.entries(grades.runs)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, failed]) => {
      const [version, call] = name.split("-n");
      const cost = JSON.parse(read(saved(`${name}.json`))).total_cost_usd;
      return `| ${version}, call ${call} | ${10 - failed.length} | ${failed.join(", ") || "none"} | ${cost.toFixed(4)} |`;
    });

  writeFileSync(
    saved("tarjeta.md"),
    `# Scorecard

| Run | Quality | Points not met | Cost (US$) |
| --- | --- | --- | --- |
${rows.join("\n")}

- Total API spend (US$): ${total.toFixed(4)} of ${BUDGET.toFixed(2)}
- Minutes to make the v2 proposal sendable: ${minutes}
- Point that failed most: ${most.points?.join(", ") || "none"}${most.times ? ` (${most.points.length > 1 ? "tied, " : ""}${most.times} of ${most.total} graded runs)` : ""}
- Bar (8 or more on v2, points 4 to 6 met, under US$${BUDGET.toFixed(2)}): ${done}
`,
  );

  for (const [file, text] of Object.entries(TEXT)) {
    const path = join(DIR, file);
    if (!existsSync(path)) continue;
    const block = [
      "<!-- result:start -->",
      text.head,
      "| --- | --- | --- |",
      `| ${v2 === null ? PENDING : total.toFixed(4)} | ${v2 ?? PENDING} | ${minutes} |`,
      "",
      [
        text.line(outOfTen(v1), outOfTen(v2)),
        text.most(most.points ? most.points.join(", ") || text.none : PENDING),
        text.trap(trap),
        `[${text.link}](resultados/tarjeta.md)`,
      ].join(" "),
      "<!-- result:end -->",
    ].join("\n");
    writeFileSync(path, read(path).replace(/<!-- result:start -->[\s\S]*<!-- result:end -->/, () => block));
  }

  console.log(`Brief v1: ${outOfTen(v1)}. Brief v2: ${outOfTen(v2)}.`);
  if (grades.runs["v3-n3"]) console.log(`Second round, v3 on call 3: ${outOfTen(scoreOf(grades, "v3-n3"))}.`);
  console.log(`Spent: US$${total.toFixed(4)}. Minutes: ${minutes}. Bar: ${done}.`);
  console.log(`Scorecard: ${relative(process.cwd(), saved("tarjeta.md"))}`);
}

const args = process.argv.slice(2);
const command = args.shift();
const takeFlag = (name) => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args.splice(i).slice(1);
};
const failedValues = takeFlag("--failed");
const minuteValues = takeFlag("--minutes");
const [call, version] = args;
const validTarget = /^[123]$/.test(call ?? "") && /^v[1-9]$/.test(version ?? "");

if (command === "run" && validTarget) run(call, version);
else if (command === "grade" && validTarget) grade(call, version, failedValues);
else if (command === "card") card(minuteValues);
else fail("Usage: node brief.mjs run CALL VERSION | grade CALL VERSION --failed 4,6 | card [--minutes N]   (e.g. run 1 v1)");
