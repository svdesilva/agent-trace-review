# Agent trace review

> **This prototype grew into [celesta](https://github.com/svdesilva/celesta).** The trace format, schema validation and run summaries now lives in [`celesta.traces`](https://github.com/svdesilva/celesta/blob/main/src/celesta/traces.py), with tests, docs and a release. This repository is kept for reference and is no longer developed.

Small toolkit for **reviewing agent runs like a product**: structured traces, schema validation, and a first-pass summary suitable for incident retros, model promotions, or weekly quality reviews.

This is intentionally narrow. It does not try to be a full observability vendor. It defines a **portable object shape** so PMs and engineers can agree on what a “run” means.

---

## Why this exists

Agentic systems fail in ways that are hard to diff in raw logs: parallel tool calls, partial retries, policy gates, and silent degradation. A trace format is the prerequisite for **accountability**—who saw what, which tools fired, where latency stacked, and where humans took over.

---

## Contents

- `schema/trace-v1.schema.json` — JSON Schema for a trace file.
- `examples/sample.trace.json` — illustrative trace (synthetic).
- `trace-review` CLI — validates against the schema and prints a compact summary.

---

## Tradeoffs

| Decision | Upside | Cost |
|----------|--------|------|
| JSON Schema vs. protobuf | Easy to adopt in polyglot stacks | Weaker codegen story unless you add it |
| File-first vs. streaming | Simple for audits and offline review | Not a live tailing solution |
| Minimal summary vs. rich UI | Fast to adopt | Dashboards are a natural follow-on |

---

## Quickstart

```bash
npm install
npm run build
node dist/cli.js examples/sample.trace.json
```

---

## Roadmap

1. JSONL batch mode for many traces in one pass.
2. Optional redaction profile for exported traces.
3. GitHub Action template that fails PRs when trace fixtures drift from schema.

---

## License

MIT.
