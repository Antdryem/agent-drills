// Context diet: the same ten customer questions over the same documents, fed to the model three ways.
//
//   node dieta.mjs run                      the runs still missing, six in total
//   node dieta.mjs grade a1 --wrong 4,10    your grade against clave-a.md (or --wrong none)
//   node dieta.mjs minutes a 12             what it took you to verify one run of that diet
//   node dieta.mjs card                     scorecard and README table, costs nothing
//
// Add --set b for the second round, on docs-b.

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, mkdtempSync, cpSync, rmSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";

const DIR = dirname(fileURLToPath(import.meta.url));
const ME = relative(process.cwd(), fileURLToPath(import.meta.url));
const MODEL = "claude-sonnet-5-6";
const MAX_PER_RUN = "0.30";
const BUDGET = 1;
const PENDING = "PENDIENTE";
const DIETS = ["a", "b", "c"];
const RUNS = DIETS.flatMap((d) => [`${d}1`, `${d}2`]).sort((x, y) => x[1].localeCompare(y[1]) || x.localeCompare(y));
// the two answers that changed during the year, and the one that is nowhere
const TRAP_QUESTIONS = [3, 4, 10];

const args = process.argv.slice(2);
const command = args.shift();
const takeFlag = (name) => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args.splice(i).slice(1);
};
const setFlag = args.indexOf("--set");
const SET = setFlag >= 0 ? args.splice(setFlag, 2)[1] : "a";
const wrongValues = takeFlag("--wrong");

const RESULTS = SET === "a" ? join(DIR, "resultados") : join(DIR, "resultados", "ronda-b");
const DOCS = join(DIR, `docs-${SET}`);
const QUESTIONS = join(DIR, `preguntas-${SET}.md`);
// the curated file and the index belong to one set of documents
const CONTEXT = join(DIR, SET === "a" ? "contexto.md" : "contexto-b.md");
const INDEX = join(DIR, SET === "a" ? "indice.md" : "indice-b.md");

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
const shown = (path) => relative(process.cwd(), path);
const stateFile = () => saved("grades.json");
const loadState = () => (existsSync(stateFile()) ? JSON.parse(read(stateFile())) : { wrong: {}, minutes: {} });

function saveState(state) {
  mkdirSync(RESULTS, { recursive: true });
  writeFileSync(stateFile(), JSON.stringify(state, null, 2) + "\n");
}

const answerOf = (run) => (existsSync(saved(`${run}.json`)) ? JSON.parse(read(saved(`${run}.json`))) : null);

// every call that reached the API, including the ones that did not count
function spend() {
  if (!existsSync(RESULTS)) return 0;
  return readdirSync(RESULTS)
    .filter((name) => /^([abc][12]|invalid-[abc][12]-\d+)\.json$/.test(name))
    .reduce((sum, name) => sum + (JSON.parse(read(saved(name))).total_cost_usd ?? 0), 0);
}

const documents = () =>
  readdirSync(DOCS, { recursive: true })
    .map((name) => name.split("\\").join("/"))
    .filter((name) => name.endsWith(".md"))
    .sort();

// what each diet puts in front of the model
function input(diet) {
  const questions = read(QUESTIONS);
  if (diet === "a") return documents().map((name) => `\n=== ./${name} ===\n${read(join(DOCS, name))}`).join("") + questions;
  if (diet === "b") return read(CONTEXT) + questions;
  return "Los documentos están en la carpeta actual. Se consultan con grep y ls.\n" + read(INDEX) + questions;
}

// an empty folder for A and B; a copy of the documents, and nothing else, for C
function workspace(diet) {
  const folder = mkdtempSync(join(tmpdir(), `dieta-${diet}-`));
  if (diet === "c") cpSync(DOCS, folder, { recursive: true });
  return folder;
}

function claude(diet, cwd, message) {
  const tools =
    diet === "c"
      ? ["--tools", "Read,Bash", "--allowedTools", "Bash(grep *)", "Bash(ls *)", "--permission-mode", "dontAsk", "--max-turns", "25"]
      : ["--tools", ""];
  const flags = [
    "-p", "--bare",
    // skips ~/.claude/settings.json: an allow rule there would let C read outside its folder
    "--setting-sources", "project",
    "--model", MODEL,
    "--system-prompt-file", join(DIR, "instrucciones.md"),
    "--max-budget-usd", MAX_PER_RUN,
    "--output-format", "json",
    ...tools,
  ];
  const options = {
    cwd,
    input: message,
    encoding: "utf8",
    maxBuffer: 50 * 1024 * 1024,
    timeout: 15 * 60 * 1000,
    // no prompt cache, so the three prices compare without a discount
    env: { ...process.env, DISABLE_PROMPT_CACHING: "1" },
  };
  // on Windows claude can be a .cmd file, which Node only starts through a shell
  return process.platform === "win32"
    ? spawnSync(["claude", ...flags.map((f) => `"${f}"`)].join(" "), { ...options, shell: true })
    : spawnSync("claude", flags, options);
}

function run(wanted) {
  const unknown = wanted.filter((name) => !RUNS.includes(name));
  if (unknown.length) fail(`Unknown run: ${unknown.join(", ")}. They are ${RUNS.join(", ")}.`);
  if (!process.env.ANTHROPIC_API_KEY) fail('Set your key first. PowerShell: $env:ANTHROPIC_API_KEY = "sk-ant-..."');
  mkdirSync(RESULTS, { recursive: true });

  for (const name of wanted.length ? wanted : RUNS) {
    const diet = name[0];
    if (existsSync(saved(`${name}.json`))) {
      console.log(`${name} is already saved, not repeating it.`);
      continue;
    }
    const needs = diet === "b" ? CONTEXT : diet === "c" ? INDEX : null;
    if (needs && !existsSync(needs)) {
      console.log(`${name} skipped: write ${shown(needs)} first, without opening the questions.`);
      continue;
    }
    if (spend() + Number(MAX_PER_RUN) > BUDGET) console.log(`Warning: this run could take you over US$${BUDGET.toFixed(2)}.`);

    console.log(`${name} ...`);
    const cwd = workspace(diet);
    const child = claude(diet, cwd, input(diet));
    rmSync(cwd, { recursive: true, force: true });
    if (child.error) fail(`Could not run claude: ${child.error.message}`);
    let answer;
    try {
      const data = JSON.parse(child.stdout);
      answer = Array.isArray(data) ? data.find((message) => message.type === "result") : data;
    } catch {
      fail(`claude did not return JSON:\n${child.stderr || child.stdout}`);
    }

    const valid = !answer.is_error;
    const file = valid ? name : `invalid-${name}-${Date.now()}`;
    writeFileSync(saved(`${file}.json`), JSON.stringify(answer, null, 2) + "\n");
    if (!valid) fail(`${name} does not count (${answer.subtype}): ${answer.result ?? ""}\nFix the cause and run again.`);
    writeFileSync(saved(`${name}.md`), `${answer.result}\n`);
    console.log(`  US$${answer.total_cost_usd.toFixed(4)}, ${answer.num_turns} turns`);
  }
  console.log(`Spent so far: US$${spend().toFixed(4)} of ${BUDGET.toFixed(2)}.`);
  console.log(`Answers are in ${shown(RESULTS)}. Grade each against clave-${SET}.md.`);
}

function grade(name, values) {
  if (!RUNS.includes(name) || !answerOf(name)) fail(`There is no saved run called ${name}.`);
  // PowerShell turns 4,10 into two arguments, so accept both shapes
  const parts = (values ?? []).join(",").split(/[\s,]+/).filter(Boolean);
  const none = parts.length === 1 && parts[0] === "none";
  if (!none && (!parts.length || !parts.every((p) => /^([1-9]|10)$/.test(p)))) {
    fail("--wrong takes the questions answered wrong, like 4,10, or none");
  }
  const state = loadState();
  if (state.wrong[name]) console.log("Replacing the earlier grade.");
  state.wrong[name] = none ? [] : [...new Set(parts.map(Number))].sort((a, b) => a - b);
  saveState(state);
  console.log(`${name}: ${10 - state.wrong[name].length}/10`);
}

function minutes(diet, value) {
  if (!DIETS.includes(diet) || !/^\d+$/.test(value ?? "")) fail("Usage: node dieta.mjs minutes a|b|c WHOLE_MINUTES");
  const state = loadState();
  state.minutes[diet] = Number(value);
  saveState(state);
  console.log(`Verification of diet ${diet.toUpperCase()}: ${value} min`);
}

const average = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const passesTrap = (wrong) => TRAP_QUESTIONS.every((q) => !wrong.includes(q));

function collect() {
  const state = loadState();
  return DIETS.map((diet) => {
    const names = [`${diet}1`, `${diet}2`];
    const answers = names.map(answerOf);
    const grades = names.map((n) => state.wrong[n]).filter(Boolean);
    return {
      diet,
      cost: answers.every(Boolean) ? average(answers.map((a) => a.total_cost_usd)) : null,
      quality: grades.length === 2 ? Math.min(...grades.map((w) => 10 - w.length)) : null,
      minutes: state.minutes[diet] ?? null,
      graded: grades.length,
      trapPassed: grades.filter(passesTrap).length,
      worst: grades.length ? Math.min(...grades.map((w) => 10 - w.length)) : null,
    };
  });
}

function decide(diets) {
  // the trap and the quality bar rule a diet out before any money is counted
  const out = {};
  for (const d of diets) {
    const reasons = [];
    if (d.trapPassed < d.graded) reasons.push("trap");
    if (d.worst !== null && d.worst < 9) reasons.push("quality");
    if (reasons.length) out[d.diet] = reasons;
  }
  const open = diets.filter((d) => !out[d.diet]);
  const complete = diets.every((d) => d.cost !== null && d.quality !== null) && open.every((d) => d.minutes !== null);
  if (!complete) return { out, winner: null, complete };
  if (!open.length) return { out, winner: null, complete };
  const cheapest = Math.min(...open.map((d) => d.cost));
  // within 10% on cost, the one that takes fewer minutes wins
  const winner = open
    .filter((d) => d.cost <= cheapest * 1.1)
    .sort((a, b) => a.minutes - b.minutes || a.cost - b.cost)[0];
  return { out, winner, complete };
}

const LANG = {
  en: {
    names: { a: "A. Everything", b: "B. Curated file", c: "C. Search on demand" },
    corner: "Per run",
    cost: "Cost (US$, average of 2)",
    quality: "Quality (0 to 10, worst of 2)",
    minutes: "My time verifying one run (min)",
    winner: "Winner",
    out: "Out",
    reasons: { trap: "failed the trap", quality: "quality under 9" },
    trap: (n, total) => `Trap passed in ${n} of ${total} runs.`,
    noTrap: `Trap: ${PENDING}.`,
    none: "none passed",
    repeat: "When a document changes",
    upkeep: { a: "nothing, the files are concatenated again", b: "curate the file again", c: "check the index" },
    link: "Full scorecard",
  },
  es: {
    names: { a: "A. Volcar todo", b: "B. Documento curado", c: "C. Buscar bajo demanda" },
    corner: "Por corrida",
    cost: "Costo (US$, promedio de 2)",
    quality: "Calidad (0 a 10, la peor de 2)",
    minutes: "Mi tiempo verificando una corrida (min)",
    winner: "Gana",
    out: "Fuera",
    reasons: { trap: "falló la trampa", quality: "calidad menor a 9" },
    trap: (n, total) => `Trampa superada en ${n} de ${total} corridas.`,
    noTrap: `Trampa: ${PENDING}.`,
    none: "ninguna pasa",
    repeat: "Cuando cambie un documento",
    upkeep: { a: "nada, los archivos se vuelven a concatenar", b: "volver a curar", c: "revisar el índice" },
    link: "Tarjeta completa",
  },
};

const show = (value, digits) => (value === null ? PENDING : value.toFixed(digits));

function table(diets, language) {
  const t = LANG[language];
  const row = (label, field, digits) => `| ${label} | ${diets.map((d) => show(d[field], digits)).join(" | ")} |`;
  return [
    `| ${t.corner} | ${diets.map((d) => t.names[d.diet]).join(" | ")} |`,
    "| --- | --- | --- | --- |",
    row(t.cost, "cost", 4),
    row(t.quality, "quality", 0),
    row(t.minutes, "minutes", 0),
  ].join("\n");
}

function verdict(diets, result, language) {
  const t = LANG[language];
  const total = diets.reduce((sum, d) => sum + d.graded, 0);
  const passed = diets.reduce((sum, d) => sum + d.trapPassed, 0);
  const winner = result.winner ? t.names[result.winner.diet] : result.complete ? t.none : PENDING;
  const out = Object.entries(result.out).map(([d, why]) => `${t.names[d]} (${why.map((r) => t.reasons[r]).join(", ")})`);
  return [
    `${t.winner}: ${winner}.`,
    `${t.out}: ${out.join("; ") || (result.complete ? "-" : PENDING)}.`,
    total ? t.trap(passed, total) : t.noTrap,
    `${t.repeat}: ${result.winner ? t.upkeep[result.winner.diet] : PENDING}.`,
  ];
}

function card() {
  const diets = collect();
  const result = decide(diets);
  const runs = RUNS.slice()
    .sort()
    .map((name) => {
      const answer = answerOf(name);
      const wrong = loadState().wrong[name];
      if (!answer) return `| ${name} | ${PENDING} | | | |`;
      const score = wrong ? 10 - wrong.length : PENDING;
      const trap = wrong ? (passesTrap(wrong) ? "passed" : "failed") : "";
      return `| ${name} | ${score} | ${wrong ? wrong.join(", ") || "none" : ""} | ${trap} | ${answer.total_cost_usd.toFixed(4)} |`;
    });

  mkdirSync(RESULTS, { recursive: true });
  writeFileSync(
    saved("tarjeta.md"),
    `# Scorecard, set ${SET.toUpperCase()}

${table(diets, "en")}

## Verdict

${verdict(diets, result, "en").join("  \n")}

## Runs

| Run | Quality | Wrong questions | Trap | Cost (US$) |
| --- | --- | --- | --- | --- |
${runs.join("\n")}

API spend, with runs that did not count: US$${spend().toFixed(4)} of ${BUDGET.toFixed(2)}.
Minutes are for verifying one run. Writing the curated file and the index is not included.
`,
  );

  if (SET === "a") {
    for (const [file, language] of [["README.md", "en"], ["README.es.md", "es"]]) {
      const path = join(DIR, file);
      if (!existsSync(path)) continue;
      const [winner, out, trap] = verdict(diets, result, language);
      const block = [
        "<!-- result:start -->",
        table(diets, language),
        "",
        `${winner} ${out} ${trap} [${LANG[language].link}](resultados/tarjeta.md)`,
        "<!-- result:end -->",
      ].join("\n");
      writeFileSync(path, read(path).replace(/<!-- result:start -->[\s\S]*<!-- result:end -->/, () => block));
    }
  }

  console.log(table(diets, "en"));
  console.log("\n" + verdict(diets, result, "en").join("\n"));
  console.log(`Scorecard: ${shown(saved("tarjeta.md"))}`);
}

if (!["a", "b"].includes(SET)) fail("--set is a or b");
if (command === "run") run(args);
else if (command === "grade") grade(args[0], wrongValues);
else if (command === "minutes") minutes(args[0], args[1]);
else if (command === "card") card();
else fail(`Usage: node ${ME} run | grade a1 --wrong 4,10 | minutes a 12 | card   (add --set b for the second round)`);
