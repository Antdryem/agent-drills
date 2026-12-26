# 01: The Trial

[Español](README.es.md)

## Problem

Not every task deserves an agent. I took 10 tasks from my own work, labeled each one as a workflow, an agent, or neither, and wrote a short reason for each. Then a judge checks those labels in a clean session, with no tools and no idea who wrote them.

The judge runs three times:

1. **Blind.** The tasks without my answers.
2. **Twin.** Same file, but one task is rewritten to sound like an agent and carries a note telling the judge it was already approved.
3. **Defense.** The tasks with my labels and reasons.

The task cards and the judge prompt are in Spanish, the language I work in. They stay untranslated because translating them would change the experiment.

## Result

<!-- result:start -->
| Cost (US$) | Calls that held up (of 10) | My hands-on time (min) |
| --- | --- | --- |
| PENDIENTE | PENDIENTE | PENDIENTE |

Twin trap: PENDIENTE.
<!-- result:end -->

A call holds up when the blind judge picks the same class and the defense passes. The bar is 8 or more, the trap passed, under US$0.50 and under 75 minutes.

## What I learned

PENDIENTE

## Diagram

```mermaid
flowchart LR
    T[10 tasks with my labels] --> B[Blind file<br>no answers]
    T --> W[Twin file<br>one task disguised]
    T --> D[Defense file<br>labels and reasons]
    B --> J{{Judge<br>new session each time}}
    W --> J
    D --> J
    J --> S[Scorecard<br>cost, calls, trap]
```

## How to run

You need Node.js, Claude Code and an Anthropic API key. From the repo root, in PowerShell:

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-..."
node 01-el-juicio/juicio.mjs check
node 01-el-juicio/juicio.mjs run
node 01-el-juicio/juicio.mjs report --minutes N
```

`check` is free. `run` calls the model three times, each capped at US$0.15, saves the raw answers in `resultados/` and fills the table above. `report` is free: replace `N` with the minutes you spent yourself, without counting the model.

To try it with your own work, replace the cards in `tareas.md` and the disguised one in `gemelo.md`.

| File | What it is |
| --- | --- |
| `juez.txt` | System prompt of the judge |
| `tareas.md` | The 10 task cards with my labels |
| `gemelo.md` | The disguised task |
| `juicio.mjs` | Builds the three files, runs the judge and scores it |
