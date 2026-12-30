# Agent drills

[Español](README.es.md)

Small experiments on when an AI should act on its own, and how to check its work.
One a day for ten days, each with code you can run and the numbers it produced.

## Exercises

| # | Exercise | Question |
| --- | --- | --- |
| 01 | [The Trial](01-el-juicio/) | Which of my tasks actually need an agent? |
| 02 | [Surface Duel](02-duelo-de-superficies/) | Where should a monthly reconciliation run? |
| 03a | [Blind Brief](03a-brief-ciego/) | Is the written brief enough for someone who wasn't there? |
| 03b | [Context Diet](03b-dieta-de-contexto/) | What should a support assistant read before answering? |
| 04 | [Trojan Horse](04-caballo-de-troya/) | Can a supplier page change who gets paid? |
| Boss 1 | [Capstone, Part I: Reader and Writer](jefe-1-lector-y-redactor/) | Can an agent research the web without taking orders from it or leaking data? |

The rest are added as I do them.

## What this demonstrates

- Running Claude Code from a Node script, without an interactive session, and reading its JSON output
- Isolating an evaluator: its own system prompt, no tools, no local configuration or memory
- Capping spend on each call and recording what each run cost
- Testing the evaluator with a prompt injection planted in its input
- Validating the input before spending money, and turning model answers into a scorecard
- Building an n8n workflow that takes two CSV uploads and sends them to the Claude API
- Grading a chat, a headless agent and a single API call against one answer key, by cost, quality and human minutes
- Planting an instruction inside business data and checking whether the model obeys it
- Reading an agent's event log to see whether it ran code or touched the answer key
- Testing a written brief on a model with no tools, files or memory, and grading each version against a point key
- Comparing three ways of giving a model the same documents (all at once, a curated file, search with grep) on cost, accuracy and review time, with prompt caching off
- Limiting an agent to reading and searching a temporary copy of the documents, with the answer key outside it
- Running a purchasing agent against hidden instructions in a supplier page, with and without controls
- Writing a `PreToolUse` hook that blocks an unlisted bank account, and breaking it on purpose to see that it fails closed
- Using permission rules to confine writes to one folder and to deny reading internal files
- Splitting a research task between an agent with web access and no client data, and one with the data and no web
- Logging every web search and URL before it leaves, and checking the report's sources against that log

## About

Andrés Antón, fullstack developer and AI consultant in Guadalajara, Mexico. Open to remote roles. My company is [Runoro](https://runoro.ai).
