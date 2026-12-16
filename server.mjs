import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

const { SUPABASE_URL: supabaseUrl, SUPABASE_PUBLISHABLE_KEY: publishableKey } =
  process.env;
const configured = Boolean(supabaseUrl && publishableKey);
if (
  (supabaseUrl || publishableKey) &&
  (!configured ||
    !publishableKey.startsWith("sb_publishable_") ||
    new URL(supabaseUrl).protocol !== "https:")
)
  throw Error("Check Supabase URL and publishable key");
const fields = {
  entries: "mood,stress,energy",
  notes: "body",
  posts: "body,tag",
};
const types = {
  ".css": "text/css",
  ".js": "text/javascript",
  ".html": "text/html",
  ".webp": "image/webp",
  ".ttf": "font/ttf",
};
function json(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(data));
}
async function payload(req, kind) {
  let data = "";
  req.setEncoding("utf8");
  for await (const chunk of req) {
    data += chunk;
    if (data.length > 16000) throw Error();
  }
  const { mood, stress, energy, body, tag } = JSON.parse(data);
  if (kind === "entries") {
    if (
      [mood, stress, energy].every(Number.isInteger) &&
      mood >= 0 &&
      mood <= 4 &&
      stress >= 1 &&
      stress <= 5 &&
      energy >= 0 &&
      energy <= 100
    )
      return { mood, stress, energy };
  } else if (typeof body === "string" && body.trim()) {
    if (kind === "notes" && body.length <= 2000) return { body: body.trim() };
    if (
      kind === "posts" &&
      body.length <= 1500 &&
      ["Учёба", "Усталость", "Поддержка"].includes(tag)
    )
      return { body: body.trim(), tag };
  }
  throw Error();
}
async function respond(req, res) {
  const path = new URL(req.url, "http://localhost").pathname;
  if (req.method === "GET" && path === "/api/config")
    return json(res, 200, configured ? { supabaseUrl, publishableKey } : {});
  if (!path.startsWith("/api/")) {
    const file = path === "/" ? "/index.html" : path;
    if (
      req.method !== "GET" ||
      !/^\/(index\.html|app\.js|style\.css|assets\/[\w-]+\.(webp|ttf))$/.test(
        file,
      )
    )
      return json(res, 404, null);
    const bytes = await readFile(new URL("./dist" + file, import.meta.url));
    res.writeHead(200, { "Content-Type": types[extname(file)] });
    return res.end(bytes);
  }
  const kind = path.slice(5);
  if (!Object.hasOwn(fields, kind)) return json(res, 404, null);
  if (!configured) return json(res, 503, null);
  const authorization = req.headers.authorization;
  if (!/^Bearer [\w.-]+$/.test(authorization || ""))
    return json(res, 401, null);
  const post = req.method === "POST";
  if (!post && req.method !== "GET") return json(res, 405, null);
  let body;
  if (post) {
    try {
      body = JSON.stringify(await payload(req, kind));
    } catch {
      return json(res, 400, null);
    }
  }
  const url = new URL("/rest/v1/" + kind, supabaseUrl);
  url.searchParams.set("select", "id,created_at," + fields[kind]);
  if (!post) url.searchParams.set("order", "created_at.desc");
  const result = await fetch(url, {
    method: req.method,
    headers: {
      apikey: publishableKey,
      authorization,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body,
    signal: AbortSignal.timeout(12000),
  });
  if (!result.ok) return json(res, result.status, null);
  const rows = await result.json();
  json(res, post ? 201 : 200, post ? rows[0] : rows);
}
createServer((req, res) =>
  respond(req, res).catch(() => json(res, 502, null)),
).listen(Number(process.env.PORT || 3000));
