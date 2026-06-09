import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Ajv, type AnySchema, type ErrorObject } from "ajv";
import addFormatsPlugin from "ajv-formats";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

type TraceEvent = {
  ts: string;
  kind: string;
  name?: string;
  latencyMs?: number;
};

type TraceFile = {
  traceId: string;
  startedAt: string;
  endedAt?: string;
  events: TraceEvent[];
};

const addFormats = addFormatsPlugin as unknown as (instance: Ajv) => Ajv;

const formatAjvErrors = (errors: ErrorObject[] | null | undefined): string =>
  (errors ?? []).map((e) => `${e.instancePath || "/"} ${e.message ?? ""}`).join("\n");

const summarize = (trace: TraceFile): string => {
  const counts = trace.events.reduce<Record<string, number>>((acc, e) => {
    acc[e.kind] = (acc[e.kind] ?? 0) + 1;
    return acc;
  }, {});
  const toolCalls = trace.events.filter((e) => e.kind === "tool_call");
  const latencies = toolCalls
    .map((e) => e.latencyMs)
    .filter((n): n is number => typeof n === "number");
  const p95Hint =
    latencies.length === 0
      ? "n/a"
      : `${Math.max(...latencies)}ms max tool-call attach latency (sample)`;

  return [
    `traceId=${trace.traceId}`,
    `events=${trace.events.length}`,
    `kinds=${JSON.stringify(counts)}`,
    `tooling=${p95Hint}`,
  ].join("\n");
};

const main = async (): Promise<void> => {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('Usage: trace-review <path-to-trace.json>');
    process.exitCode = 2;
    return;
  }

  const schemaPath = path.join(__dirname, "..", "schema", "trace-v1.schema.json");
  const [rawTrace, rawSchema] = await Promise.all([
    readFile(filePath, "utf8"),
    readFile(schemaPath, "utf8"),
  ]);

  const traceJson: unknown = JSON.parse(rawTrace);
  const schemaJson: unknown = JSON.parse(rawSchema);

  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  const validate = ajv.compile(schemaJson as AnySchema);
  const ok = validate(traceJson);
  if (!ok) {
    console.error("Schema validation failed:\n" + formatAjvErrors(validate.errors));
    process.exitCode = 1;
    return;
  }

  const trace = traceJson as TraceFile;
  console.log("VALID\n" + summarize(trace));
};

await main();
