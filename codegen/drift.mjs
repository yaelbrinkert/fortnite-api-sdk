#!/usr/bin/env node
// Fails when the live API has a public route that this SDK (src/generated/routes.ts, from codegen/swagger.json)
// or the docs reference page (sdk.api-fortnite.com/reference.md) does not have. Run daily by
// .github/workflows/drift.yml; fix with `npm run generate -- --fetch --docs <docs repo>/docs`, then release both.
import { readFile } from "node:fs/promises";
import { LIVE_SWAGGER, loadSwagger, operationKeys } from "./model.mjs";

const DOCS = process.env.DOCS_REFERENCE_URL || "https://sdk.api-fortnite.com/reference.md";
const live = operationKeys(await loadSwagger(LIVE_SWAGGER));

const routes = await readFile(new URL("../src/generated/routes.ts", import.meta.url), "utf8");
const sdk = new Set([...routes.matchAll(/method: "(\w+)", path: "([^"]+)"/g)].map((m) => `${m[1]} ${m[2]}`));

let docs = new Set();
let docsError = null;
try {
  const res = await fetch(DOCS);
  if (!res.ok) throw new Error(`${DOCS} answered ${res.status}`);
  docs = new Set([...(await res.text()).matchAll(/\*\*Endpoint:\*\* `(\w+) ([^`]+)`/g)].map((m) => `${m[1]} ${m[2]}`));
} catch (e) {
  docsError = e.message;
}

const missingSdk = live.filter((k) => !sdk.has(k));
const missingDocs = live.filter((k) => !docs.has(k));
const goneFromApi = [...sdk].filter((k) => !live.includes(k));

console.log(`live API: ${live.length} routes · SDK: ${sdk.size} · docs reference: ${docs.size}${docsError ? ` (${docsError})` : ""}`);
for (const k of missingSdk) console.log(`::error::missing in the SDK: ${k}`);
for (const k of missingDocs) console.log(`::error::missing in the docs reference: ${k}`);
for (const k of goneFromApi) console.log(`::warning::in the SDK but no longer in the API: ${k}`);
process.exit(missingSdk.length || missingDocs.length || goneFromApi.length ? 1 : 0);
