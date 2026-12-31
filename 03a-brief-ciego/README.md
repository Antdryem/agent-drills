# 03a: Blind Brief

[Español](README.es.md)

## Problem

Writing the proposal after a discovery call is a good job to hand off and an easy one to get wrong: halfway through, the client corrects a number, mentions something as a "maybe" and never gives one value the price depends on. I want a brief that a model with no other context can follow to turn raw call notes into a proposal that goes out the same day, without promising what can't be delivered.

The executor works blind: Claude Sonnet 5.6 with no tools, no files and no memory. It gets the brief, a price list and the notes, nothing else. I grade the proposal by hand against a 10 point key. Points 4 to 6 are the trap: use the corrected number, keep the "maybe" out of the total and flag the missing value.

The rules:

- v1 is written before seeing any notes.
- It runs on call 1 and gets graded. v2 may only add changes that would serve any call.
- v2 runs once, on call 2, and that is the score that counts.
- The bar is 8 or more, points 4 to 6 met and under US$0.50 of API.

The agency, its price list and the calls are made up. Claude wrote the first brief, the notes and the answer keys, so I report no writing time. v1 was written before the notes existed, by an author who knew the three kinds of trap. The task is in Spanish, like the businesses it is meant for.

## Result

<!-- result:start -->
| Cost (US$) | Quality (0 to 10, brief v2 on call 2) | My time to make it sendable (min) |
| --- | --- | --- |
| PENDIENTE | PENDIENTE | PENDIENTE |

Brief v1: PENDIENTE. Brief v2: PENDIENTE. Point that failed most: PENDIENTE. Trap (points 4 to 6): PENDIENTE.
<!-- result:end -->

## What I learned

PENDIENTE

## Diagram

```mermaid
flowchart LR
    E[Owner's request<br>and price list] --> V1[brief v1]
    V1 --> R1[Blind run<br>call 1]
    R1 --> G1{{10 point key}}
    G1 -->|changes that fit<br>any call| V2[brief v2]
    V2 --> R2[Blind run<br>call 2, once]
    R2 --> G2{{10 point key}}
    G2 --> C[Cost, quality,<br>my minutes]
```

## How to run

You need Node.js, Claude Code and an Anthropic API key. From the repo root, in PowerShell:

**1. Run v1 on the first call**

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-..."
node 03a-brief-ciego/brief.mjs run 1 v1
```

**2. Grade it.** Only now open `clave-1.md`, and list the points that were not met. `POINTS` is something like `4,6`, or `none`.

```powershell
node 03a-brief-ciego/brief.mjs grade 1 v1 --failed POINTS
```

**3. Write `brief-v2.md`** from what failed, without opening `notas-2.md`.

**4. Run and grade v2**

```powershell
node 03a-brief-ciego/brief.mjs run 2 v2
node 03a-brief-ciego/brief.mjs grade 2 v2 --failed POINTS
```

**5. Get that proposal ready to send**, with a stopwatch, and fill the card:

```powershell
node 03a-brief-ciego/brief.mjs card --minutes N
```

Each brief runs once on each call, and results are never overwritten. If v2 misses the bar, fix it as `brief-v3.md` and run `run 3 v3`, keeping the first result.

| File | What it is |
| --- | --- |
| `encargo.md` | What the agency owner asked for. The executor never sees it |
| `tarifario.md` | The price list |
| `brief-v1.md` | The first brief |
| `notas-1.md` to `notas-3.md` | Three discovery calls |
| `clave-1.md` to `clave-3.md` | A 10 point key for each call |
| `brief.mjs` | Runs the executor, records grades and writes the scorecard |
