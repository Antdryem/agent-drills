# 03b: Context Diet

[Español](README.es.md)

## Problem

A distributor wants an assistant that answers customer questions about prices, delivery, returns, warranty, credit, hours and stock. The answers are spread across a catalog, last year's price list, a policy document, a draft FAQ, meeting minutes and two years of email, about 250,000 characters. Part of it is out of date, and some current rules are not where you would look first. What should the model read?

Three diets, with the same ten questions, the same instructions and Claude Sonnet 5.6:

- **A. Everything.** All the documents in one message.
- **B. Curated file.** One document with what customer questions need.
- **C. Search on demand.** A short index, and the model searches the files with `grep` and reads what it needs.

Each diet runs twice, with prompt caching off so the prices compare. Questions 3 and 4 must give the rule in force today, and question 10 must answer "No consta" (not on record). A diet that misses one of those, or scores under 9, is out. Among the rest the cheapest wins; within 10%, the one that takes me less time to verify.

The distributor and its documents are synthetic. Claude wrote them, then wrote the curated file and the index before writing the questions. It is still one author, so B and C had an advantage a real curator would not have: knowing how old rules were planted. Read their quality as an upper bound. The cost comparison is not affected. The time to prepare B and C is not measured. Everything the model reads is in Spanish, like the businesses it is meant for.

## Result

<!-- result:start -->
| Per run | A. Everything | B. Curated file | C. Search on demand |
| --- | --- | --- | --- |
| Cost (US$, average of 2) | PENDIENTE | PENDIENTE | PENDIENTE |
| Quality (0 to 10, worst of 2) | PENDIENTE | PENDIENTE | PENDIENTE |
| My time verifying one run (min) | PENDIENTE | PENDIENTE | PENDIENTE |

Winner: PENDIENTE. Out: PENDIENTE. Trap: PENDIENTE.
<!-- result:end -->

## What I learned

PENDIENTE

## Diagram

```mermaid
flowchart LR
    D[Documents, about<br>250k characters] --> A[A. All of it]
    D --> B[B. Curated file]
    D --> C[C. Index and grep]
    A --> K{{10 questions,<br>one answer key}}
    B --> K
    C --> K
    K --> W[Cheapest diet that<br>passes the trap]
```

## How to run

You need Node.js, Claude Code and an Anthropic API key. On Windows, diet C also needs Git for Windows, which provides `grep` and `ls`. From the repo root, in PowerShell:

**1. Run the six calls**

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-..."
node 03b-dieta-de-contexto/dieta.mjs run
```

Each call is capped at US$0.30. Runs already saved are not repeated. C works on a temporary copy of the documents, so the answer key is out of its reach.

**2. Grade each run** (`a1` to `c2`) against `clave-a.md`. `QUESTIONS` is something like `4,10`, or `none`.

```powershell
node 03b-dieta-de-contexto/dieta.mjs grade a1 --wrong QUESTIONS
```

**3. Verify the first run of each diet** against the documents, following the source each answer cites, with a stopwatch:

```powershell
node 03b-dieta-de-contexto/dieta.mjs minutes a N
```

**4. Fill the card**

```powershell
node 03b-dieta-de-contexto/dieta.mjs card
```

A second set of documents is in `docs-b`. Add `--set b` to every command; A runs as it is, while B and C need `contexto-b.md` and `indice-b.md`, written before opening `preguntas-b.md`.

| File | What it is |
| --- | --- |
| `docs-a/`, `docs-b/` | Synthetic documents: 400 products and two years of email each |
| `instrucciones.md` | The system prompt, the same for the three diets |
| `contexto.md` | Diet B |
| `indice.md` | Diet C |
| `preguntas-a.md`, `preguntas-b.md` | The questions |
| `clave-a.md`, `clave-b.md` | Answer keys |
| `dieta.mjs` | Runs the diets, records grades and writes the scorecard |
