// npm test (tsc, then node --test; after `npm run build`). No network: fetch is replaced by a recorder.
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const sdk = require("../dist/index.js");

const swagger = JSON.parse(readFileSync(join(__dirname, "..", "codegen", "swagger.json"), "utf8"));
const VERBS = ["get", "post", "put", "patch", "delete"];

function recordFetch(reply = { status: 200, type: "application/json", body: "{}" }) {
  const calls = [];
  global.fetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(reply.body, { status: reply.status, headers: { "content-type": reply.type } });
  };
  return calls;
}

test("every route of the public document has exactly one method", () => {
  const ops = [];
  for (const [path, item] of Object.entries(swagger.paths))
    for (const v of VERBS) if (item[v]) ops.push(`${v.toUpperCase()} ${path}`);
  const routes = sdk.ROUTES.map((r) => `${r.method} ${r.path}`);
  assert.deepEqual([...routes].sort(), ops.sort());
  const client = new sdk.FortniteAPI({ apiKey: "k" });
  for (const r of sdk.ROUTES) assert.equal(typeof client.endpoints[r.resource][r.name], "function", `${r.resource}.${r.name}`);
});

test("nothing of 9.3.0 is removed or renamed", () => {
  const before = JSON.parse(readFileSync(join(__dirname, "api-9.3.0.json"), "utf8"));
  for (const name of before.exports) assert.ok(name in sdk, `export ${name}`);
  const client = new sdk.FortniteAPI({ apiKey: "k" });
  for (const [resource, methods] of Object.entries(before.resources))
    for (const m of methods) assert.equal(typeof client[resource][m], "function", `${resource}.${m}`);
});

test("path, query, key, player token and JSON body are sent", async () => {
  const calls = recordFetch();
  const client = new sdk.FortniteAPI({ apiKey: "k1" });
  await client.endpoints.stats.getLeaderboardByStat({ stat: "br kills", limit: 5, window: undefined });
  assert.equal(calls[0].url, "https://prod.api-fortnite.com/api/v2/stats/leaderboard/br%20kills?limit=5");
  assert.equal(calls[0].init.method, "GET");
  assert.equal(calls[0].init.headers["x-api-key"], "k1");

  await client.endpoints.tournaments.putPlayerPartyCustomKey(
    { accountId: "a1", body: { customKey: "x" } },
    { fortniteToken: "t1" },
  );
  assert.equal(calls[1].url, "https://prod.api-fortnite.com/api/v1/events/player/a1/party/custom-key");
  assert.equal(calls[1].init.method, "PUT");
  assert.equal(calls[1].init.headers["x-fortnite-token"], "t1");
  assert.equal(calls[1].init.headers["Content-Type"], "application/json");
  assert.equal(calls[1].init.body, JSON.stringify({ customKey: "x" }));
});

test("routes outside /api and a custom base URL", async () => {
  const calls = recordFetch({ status: 200, type: "text/plain", body: "ok" });
  const client = new sdk.FortniteAPI({ apiKey: "k", baseUrl: "http://localhost:4321/api/" });
  assert.equal(await client.endpoints.health.get(), "ok");
  assert.equal(calls[0].url, "http://localhost:4321/health");
  await client.endpoints.shop.get3dAccess();
  assert.equal(calls[1].url, "http://localhost:4321/api/v1/shop/3d/access");
});

test("a replay is sent as multipart form data", async () => {
  const calls = recordFetch();
  const client = new sdk.FortniteAPI({ apiKey: "k" });
  await client.endpoints.parsing.postStats({ file: new Blob([new Uint8Array([1, 2, 3])]) });
  assert.ok(calls[0].init.body instanceof FormData);
  assert.equal(calls[0].init.headers["Content-Type"], undefined);
});

test("errors carry the status and the body; a missing path parameter never reaches the network", async () => {
  const calls = recordFetch({ status: 403, type: "application/json", body: JSON.stringify({ error: "plan" }) });
  const client = new sdk.FortniteAPI({ apiKey: "k" });
  await assert.rejects(client.endpoints.mapObjects.getChests(), (e) => e instanceof sdk.FortniteAPIError && e.status === 403 && e.message === "plan");
  await assert.rejects(client.endpoints.cosmetics.getById({ id: "" }), /Missing path parameter "id"/);
  assert.equal(calls.length, 1);
});

test("binary answers come back as bytes", async () => {
  recordFetch({ status: 200, type: "application/octet-stream", body: "abc" });
  const client = new sdk.FortniteAPI({ apiKey: "k" });
  const bytes = await client.endpoints.replays.getByMatchId({ matchId: "m" });
  assert.ok(bytes instanceof ArrayBuffer);
  assert.equal(bytes.byteLength, 3);
});
