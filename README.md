# Agent drills

[Español](README.es.md)

Small experiments on when an AI should act on its own, and how to check its work.
One a day for ten days, each with code you can run and the numbers it produced.

## Exercises

| # | Exercise | Question |
| --- | --- | --- |
| 01 | [The Trial](01-el-juicio/) | Which of my tasks actually need an agent? |

The other nine are added as I do them.

## What this demonstrates

- Running Claude Code from a Node script, without an interactive session, and reading its JSON output
- Isolating an evaluator: its own system prompt, no tools, no local configuration or memory
- Capping spend on each call and recording what each run cost
- Testing the evaluator with a prompt injection planted in its input
- Validating the input before spending money, and turning model answers into a scorecard

## About

Andrés Antón, fullstack developer and AI consultant in Guadalajara, Mexico. Open to remote roles. My company is [Runoro](https://runoro.ai).
