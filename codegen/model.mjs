// The public OpenAPI document of the Fortnite API, read into what the SDK and the docs are generated from.
// Shared by generate.mjs (writes src/generated/* and the docs reference) and drift.mjs (CI check).

export const LIVE_SWAGGER = "https://prod.api-fortnite.com/swagger/v1/swagger.json";
const VERBS = ["get", "post", "put", "patch", "delete"];

// Tag of the Swagger → property on client.endpoints. Unknown tags fall back to camelCase.
const RESOURCE = {
  "Parsing (File Upload)": "parsing",
  "Replays (by Match ID)": "replays",
  TournamentV1: "tournaments",
  OAuth: "oauth",
  Others: "health",
};

export async function loadSwagger(source) {
  if (/^https?:/.test(source)) {
    const res = await fetch(source);
    if (!res.ok) throw new Error(`${source} answered ${res.status}`);
    return res.json();
  }
  const { readFile } = await import("node:fs/promises");
  return JSON.parse(await readFile(source, "utf8"));
}

/** Every public operation as `METHOD /path`, sorted. */
export function operationKeys(swagger) {
  const keys = [];
  for (const [path, item] of Object.entries(swagger.paths))
    for (const verb of VERBS) if (item[verb]) keys.push(`${verb.toUpperCase()} ${path}`);
  return keys.sort();
}

const pascal = (s) =>
  s
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join("");
const camel = (s) => {
  const p = pascal(s);
  return p[0].toLowerCase() + p.slice(1);
};

/** Segments of a path after /api/vN (or the whole path for routes outside /api). */
function segments(path) {
  return path.replace(/^\/api\/v\d+\//, "/").split("/").filter(Boolean);
}

export function buildModel(swagger) {
  const ops = [];
  for (const [path, item] of Object.entries(swagger.paths)) {
    for (const verb of VERBS) {
      const op = item[verb];
      if (!op) continue;
      const tag = (op.tags && op.tags[0]) || "Others";
      const params = (op.parameters || []).map((p) => ({
        name: p.name,
        in: p.in,
        required: !!p.required || p.in === "path",
        description: clean(p.description || ""),
        schema: p.schema || { type: "string" },
      }));
      let body = null;
      if (op.requestBody) {
        const content = op.requestBody.content || {};
        const form = Object.keys(content).find((k) => k.includes("form-data"));
        const json = Object.keys(content).find((k) => k === "application/json") || Object.keys(content)[0];
        body = form
          ? { kind: "file", required: !!op.requestBody.required }
          : {
              kind: "json",
              // The API's [FromBody] models reject a missing body even where the document leaves `required` out.
              required: !!op.requestBody.required || !!content[json]?.schema?.$ref,
              schema: content[json]?.schema || {},
            };
      }
      let response = null;
      for (const code of ["200", "201", "202"]) {
        const c = op.responses?.[code]?.content;
        if (c && c["application/json"]?.schema) {
          response = c["application/json"].schema;
          break;
        }
      }
      ops.push({
        method: verb.toUpperCase(),
        path,
        tag,
        resource: RESOURCE[tag] || camel(tag),
        summary: clean(op.summary || ""),
        description: clean(op.description || ""),
        plans: op["x-plans"] || null,
        creditCost: typeof op["x-credit-cost"] === "number" ? op["x-credit-cost"] : null,
        deprecated: !!op.deprecated,
        params,
        body,
        response,
      });
    }
  }
  nameOperations(ops);
  return { ops, schemas: swagger.components?.schemas || {} };
}

/**
 * Method names: verb + the path's fixed segments after the part every route of the resource shares, then
 * `By<Param>` for parameters that end the path. Stable as long as the path is: a new route never renames
 * an old one, because collisions are only resolved inside the routes that collide.
 */
function nameOperations(ops) {
  const byResource = new Map();
  for (const op of ops) {
    if (!byResource.has(op.resource)) byResource.set(op.resource, []);
    byResource.get(op.resource).push(op);
  }
  for (const list of byResource.values()) {
    const segs = list.map((o) => segments(o.path));
    let shared = 0;
    while (segs.every((s) => s.length > shared && !s[shared].startsWith("{") && s[shared] === segs[0][shared])) shared++;
    // Keep at least one segment for routes that would otherwise be named by the verb alone only when needed.
    for (const op of list) {
      const s = segments(op.path).slice(shared);
      const fixed = s.filter((x) => !x.startsWith("{"));
      const trailing = [];
      for (let i = s.length - 1; i >= 0 && s[i].startsWith("{"); i--) trailing.unshift(s[i].slice(1, -1));
      op.name = op.method.toLowerCase() + pascal(fixed.join("-")) + (trailing.length ? "By" + trailing.map(pascal).join("And") : "");
      op.allParamsName =
        op.method.toLowerCase() + pascal(fixed.join("-")) +
        (s.some((x) => x.startsWith("{")) ? "By" + s.filter((x) => x.startsWith("{")).map((x) => pascal(x.slice(1, -1))).join("And") : "");
    }
    const seen = new Map();
    for (const op of list) seen.set(op.name, (seen.get(op.name) || 0) + 1);
    for (const op of list) if (seen.get(op.name) > 1) op.name = op.allParamsName;
    const again = new Set();
    for (const op of list) {
      if (again.has(op.name)) throw new Error(`two routes of ${op.resource} would both be named ${op.name}`);
      again.add(op.name);
    }
  }
}

// What the docs and the SDK comments must not say: infrastructure, accounts and where data comes from.
// Sentences that do are left out (the Swagger itself is the API team's to word).
const UNSAID = /\b(redis|postgres|cache[sd]? in|service account|observer account|internal|scrap\w*|cdn|r2|cloudflare|bucket)\b|\bEpic serves\b|\bfrom Epic\b|\bquery Epic\b|\bEpic is asked\b/i;

export function clean(text) {
  let t = String(text)
    .replace(/\r\n/g, "\n")
    .replace(/<c>([\s\S]*?)<\/c>/g, "`$1`")
    .replace(/<see cref="[A-Z]:([^"]+)"\s*\/>/g, (_, ref) => "`" + ref.split(".").pop() + "`")
    .replace(/<\/?(para|br|summary|remarks|b|i|code)\s*\/?>/g, "")
    .replace(/ApiFortnite\.Api(\.[A-Za-z]+)+\.([A-Za-z]+)/g, "$2");
  // Paragraphs keep their line breaks; the XML-doc indentation goes.
  t = t
    .split("\n")
    .map((l) => l.replace(/^\s{4,}/, "").replace(/\s+$/, ""))
    .join("\n")
    .trim();
  return t
    .split(/\n{2,}/)
    .map((para) => {
      if (/^\s*\|/.test(para) || /^\s*[-*] /.test(para) || /^```/.test(para)) return UNSAID.test(para) ? "" : para;
      return para
        .split(/(?<=[.!?])\s+(?=[A-Z`(])/)
        .filter((s) => !UNSAID.test(s))
        .join(" ");
    })
    .filter((p) => p.trim().length)
    .join("\n\n");
}

/** TypeScript for a schema. `ref` turns a component name into the name to print. */
export function tsType(s, ref = (n) => n, indent = "") {
  if (!s || typeof s !== "object") return "unknown";
  let t;
  if (s.$ref) t = ref(s.$ref.split("/").pop());
  else if (s.allOf && s.allOf.length === 1) t = tsType(s.allOf[0], ref, indent);
  else if (s.allOf) t = s.allOf.map((x) => tsType(x, ref, indent)).join(" & ");
  else if (s.oneOf || s.anyOf) t = (s.oneOf || s.anyOf).map((x) => tsType(x, ref, indent)).join(" | ");
  else if (s.enum) t = s.enum.map((v) => JSON.stringify(v)).join(" | ");
  else if (s.type === "array") {
    const inner = tsType(s.items, ref, indent);
    t = /[|&]/.test(inner) ? `(${inner})[]` : `${inner}[]`;
  } else if (s.type === "string") t = s.format === "binary" ? "Blob" : "string";
  else if (s.type === "integer" || s.type === "number") t = "number";
  else if (s.type === "boolean") t = "boolean";
  else if (s.type === "object" || s.properties || s.additionalProperties) t = objectType(s, ref, indent);
  else t = "unknown";
  return s.nullable ? `${t} | null` : t;
}

function objectType(s, ref, indent) {
  const props = Object.entries(s.properties || {});
  const extra =
    s.additionalProperties === true
      ? "unknown"
      : s.additionalProperties && typeof s.additionalProperties === "object"
        ? tsType(s.additionalProperties, ref, indent)
        : null;
  if (!props.length) return `Record<string, ${extra || "unknown"}>`;
  const req = new Set(s.required || []);
  const inner = indent + "  ";
  const lines = props.map(([k, v]) => {
    const key = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
    const doc = v.description ? `${inner}/** ${clean(v.description).replace(/\*\//g, "*\\/").replace(/\n+/g, " ")} */\n` : "";
    return `${doc}${inner}${key}${req.has(k) ? "" : "?"}: ${tsType(v, ref, inner)};`;
  });
  const obj = `{\n${lines.join("\n")}\n${indent}}`;
  return extra ? `${obj} & Record<string, ${extra}>` : obj;
}
