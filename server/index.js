import { createServer } from "node:http";
import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { readFile, mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scrypt = promisify(scryptCallback);
const root = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(root, "..");
try {
  const envContents = await readFile(path.join(root, "..", ".env"), "utf8");
  for (const line of envContents.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
  }
} catch (error) { if (error.code !== "ENOENT") throw error; }
const dataDir = path.resolve(projectRoot, process.env.DATA_DIR || path.join("server", "data"));
const dataFile = path.join(dataDir, "users.json");
const port = Number(process.env.API_PORT || 5000);
const isProduction = process.env.NODE_ENV === "production";
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:3000")
  .split(",").map((origin) => origin.trim()).filter(Boolean);
const accessSecret = process.env.ACCESS_TOKEN_SECRET || (isProduction ? "" : "local-development-only-secret-change-before-deploy");
const refreshCookie = "netflix_gpt_refresh";
const accessTtlSeconds = 15 * 60;
const refreshTtlMs = 30 * 24 * 60 * 60 * 1000;
const tmdbCache = new Map();

if (isProduction && (!accessSecret || accessSecret.length < 32)) {
  throw new Error("ACCESS_TOKEN_SECRET must be set to at least 32 characters in production");
}

async function readUsers() {
  try { return JSON.parse(await readFile(dataFile, "utf8")); }
  catch (error) { if (error.code === "ENOENT") return []; throw error; }
}

let users = await readUsers();
let writeQueue = Promise.resolve();
function persistUsers() {
  writeQueue = writeQueue.then(async () => {
    await mkdir(dataDir, { recursive: true });
    const temporary = `${dataFile}.${process.pid}.tmp`;
    await writeFile(temporary, JSON.stringify(users, null, 2), { mode: 0o600 });
    if (process.platform === "win32") {
      const backup = `${dataFile}.${process.pid}.bak`;
      let movedOriginal = false;
      try {
        await rename(dataFile, backup);
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
        await rename(temporary, dataFile);
        return;
      }
      try {
        await rename(temporary, dataFile);
      } catch (error) {
        await rename(backup, dataFile).catch((restoreError) => {
          console.error("Could not restore the user database backup:", restoreError);
        });
        throw error;
      } finally {
        await rm(temporary, { force: true });
      }
      await rm(backup, { force: true }).catch((error) => {
        console.error("Could not remove the old user database backup:", error);
      });
    } else {
      await rename(temporary, dataFile);
    }
  });
  return writeQueue;
}

function json(response, status, payload, headers = {}) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers });
  response.end(JSON.stringify(payload));
}

function parseCookies(header = "") {
  return Object.fromEntries(header.split(";").map((part) => {
    const separator = part.indexOf("=");
    if (separator < 0) return ["", ""];
    const key = part.slice(0, separator).trim();
    try { return [key, decodeURIComponent(part.slice(separator + 1).trim())]; }
    catch { return [key, ""]; }
  }).filter(([key]) => key));
}

function setRefreshCookie(response, token, maxAge) {
  response.setHeader("Set-Cookie", `${refreshCookie}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/api/auth; Max-Age=${maxAge}${isProduction ? "; Secure" : ""}`);
}

function tokenFor(user) {
  const now = Math.floor(Date.now() / 1000);
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const body = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: user.id, iat: now, exp: now + accessTtlSeconds })}`;
  return `${body}.${createHmac("sha256", accessSecret).update(body).digest("base64url")}`;
}

function authenticatedUser(request) {
  const [scheme, token] = (request.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const body = `${parts[0]}.${parts[1]}`;
  const signature = Buffer.from(parts[2]);
  const expected = Buffer.from(createHmac("sha256", accessSecret).update(body).digest("base64url"));
  if (signature.length !== expected.length || !timingSafeEqual(signature, expected)) return null;
  try {
    const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString());
    if (claims.exp <= Date.now() / 1000) return null;
    return users.find((user) => user.id === claims.sub) || null;
  } catch { return null; }
}

async function readBody(request) {
  let raw = "";
  for await (const chunk of request) {
    raw += chunk;
    if (raw.length > 32_768) throw Object.assign(new Error("Request body is too large"), { status: 413 });
  }
  try { return raw ? JSON.parse(raw) : {}; }
  catch { throw Object.assign(new Error("Request body must be valid JSON"), { status: 400 }); }
}

function publicUser(user) { return { id: user.id, name: user.name, email: user.email }; }
function validEmail(email) { return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254; }
function validPassword(password) { return typeof password === "string" && password.length >= 8 && password.length <= 128 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password); }
function hashRefresh(token) { return createHmac("sha256", accessSecret).update(token).digest("hex"); }

async function issueSession(response, user) {
  const refresh = randomBytes(48).toString("base64url");
  user.refreshSessions = (user.refreshSessions || []).filter((session) => session.expiresAt > Date.now());
  user.refreshSessions.push({ hash: hashRefresh(refresh), expiresAt: Date.now() + refreshTtlMs });
  await persistUsers();
  setRefreshCookie(response, refresh, refreshTtlMs / 1000);
  return tokenFor(user);
}

async function tmdbFetch(endpoint, query = "") {
  const apiKey = process.env.TMDB_API_KEY;
  const bearer = process.env.TMDB_BEARER_TOKEN || process.env.REACT_APP_TMDB_BEARER_TOKEN;
  if (!apiKey && !bearer) throw Object.assign(new Error("Movie catalog is not configured. Set TMDB_API_KEY or TMDB_BEARER_TOKEN on the server."), { status: 503 });
  const url = new URL(`https://api.themoviedb.org/3/${endpoint}`);
  if (query) url.searchParams.set("query", query);
  url.searchParams.set("language", "en-US");
  if (apiKey) url.searchParams.set("api_key", apiKey);
  const cacheKey = url.toString();
  const cached = tmdbCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const headers = bearer ? { Authorization: `Bearer ${bearer}`, accept: "application/json" } : { accept: "application/json" };
  let response;
  try {
    response = await fetch(url, { headers, signal: AbortSignal.timeout(8000) });
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") throw error;
    throw Object.assign(new Error("Could not reach TMDB. Check the server's internet connection and try again."), { status: 502 });
  }
  if (!response.ok) throw Object.assign(new Error(response.status === 401 ? "TMDB credentials were rejected." : `Movie catalog request failed (${response.status}).`), { status: response.status === 429 ? 503 : 502 });
  const value = await response.json();
  tmdbCache.set(cacheKey, { value, expiresAt: Date.now() + 5 * 60 * 1000 });
  return value;
}

async function recommend(prompt) {
  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST", headers: { Authorization: `Bearer ${openAiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", temperature: 0.4, max_tokens: 250,
        messages: [{ role: "system", content: "Suggest up to 8 specific movie titles for the request. Return only a JSON array of title strings." }, { role: "user", content: prompt }] }),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw Object.assign(new Error("AI recommendations are temporarily unavailable."), { status: 502 });
    const payload = await response.json();
    let titles;
    try { titles = JSON.parse(payload.choices?.[0]?.message?.content || "[]"); }
    catch { throw Object.assign(new Error("AI returned an invalid recommendation response."), { status: 502 }); }
    if (!Array.isArray(titles)) throw Object.assign(new Error("AI returned an invalid recommendation response."), { status: 502 });
    const found = await Promise.all(titles.slice(0, 8).filter((title) => typeof title === "string").map((title) => tmdbFetch("search/movie", title)));
    return [...new Map(found.flatMap((result) => result.results || []).map((movie) => [movie.id, movie])).values()].slice(0, 10);
  }
  const result = await tmdbFetch("search/movie", prompt);
  return (result.results || []).slice(0, 10);
}

async function handle(request, response) {
  const origin = request.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Access-Control-Allow-Credentials", "true");
    response.setHeader("Vary", "Origin");
  }
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "no-referrer");
  if (request.method === "OPTIONS") {
    response.writeHead(204, { "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Max-Age": "600" });
    return response.end();
  }
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  const route = url.pathname.replace(/\/+$/, "") || "/";
  try {
    if (request.method === "GET" && route === "/api/health") return json(response, 200, { status: "ok", timestamp: new Date().toISOString() });
    if (request.method === "POST" && ["/api/auth/signup", "/api/auth/login"].includes(route)) {
      const body = await readBody(request);
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      if (!validEmail(email) || typeof body.password !== "string") return json(response, 400, { message: "Enter a valid email and password." });
      let user = users.find((item) => item.email === email);
      if (route.endsWith("signup")) {
        const name = typeof body.name === "string" ? body.name.trim() : "";
        if (name.length < 1 || name.length > 80) return json(response, 400, { message: "Name must be between 1 and 80 characters." });
        if (!validPassword(body.password)) return json(response, 400, { message: "Password must be 8–128 characters with an uppercase letter, lowercase letter, and number." });
        if (user) return json(response, 409, { message: "An account with this email already exists." });
        const salt = randomBytes(16).toString("hex");
        const derived = await scrypt(body.password, salt, 64);
        user = { id: randomBytes(16).toString("hex"), name, email, password: `${salt}:${derived.toString("hex")}`, refreshSessions: [] };
        users.push(user);
      } else {
        if (!user || typeof user.password !== "string") return json(response, 401, { message: "Email or password is incorrect." });
        const [salt, stored] = user.password.split(":");
        const derived = await scrypt(body.password, salt, 64);
        const storedBytes = Buffer.from(stored, "hex");
        if (storedBytes.length !== derived.length || !timingSafeEqual(storedBytes, derived)) return json(response, 401, { message: "Email or password is incorrect." });
      }
      const accessToken = await issueSession(response, user);
      return json(response, route.endsWith("signup") ? 201 : 200, { user: publicUser(user), accessToken });
    }
    if (request.method === "POST" && route === "/api/auth/refresh") {
      const cookies = parseCookies(request.headers.cookie);
      const oldHash = cookies[refreshCookie] ? hashRefresh(cookies[refreshCookie]) : "";
      const user = users.find((item) => (item.refreshSessions || []).some((session) => session.hash === oldHash && session.expiresAt > Date.now()));
      if (!user) return json(response, 401, { message: "Session expired. Please login again." }, { "Set-Cookie": `${refreshCookie}=; HttpOnly; SameSite=Lax; Path=/api/auth; Max-Age=0${isProduction ? "; Secure" : ""}` });
      user.refreshSessions = user.refreshSessions.filter((session) => session.hash !== oldHash);
      const accessToken = await issueSession(response, user);
      return json(response, 200, { user: publicUser(user), accessToken });
    }
    if (request.method === "POST" && route === "/api/auth/logout") {
      const cookies = parseCookies(request.headers.cookie);
      const oldHash = cookies[refreshCookie] ? hashRefresh(cookies[refreshCookie]) : "";
      const user = users.find((item) => (item.refreshSessions || []).some((session) => session.hash === oldHash));
      if (user) { user.refreshSessions = user.refreshSessions.filter((session) => session.hash !== oldHash); await persistUsers(); }
      return json(response, 200, { success: true }, { "Set-Cookie": `${refreshCookie}=; HttpOnly; SameSite=Lax; Path=/api/auth; Max-Age=0${isProduction ? "; Secure" : ""}` });
    }
    if (request.method === "GET" && route === "/api/profile/me") {
      const user = authenticatedUser(request);
      return user ? json(response, 200, { user: publicUser(user) }) : json(response, 401, { message: "Please login to continue." });
    }
    const protectedUser = route.startsWith("/api/ai/") ? authenticatedUser(request) : true;
    if (!protectedUser) return json(response, 401, { message: "Please login to continue." });
    if (request.method === "GET" && route === "/api/movies/now-playing") return json(response, 200, await tmdbFetch("movie/now_playing"));
    if (request.method === "GET" && route === "/api/movies/popular") return json(response, 200, await tmdbFetch("movie/popular"));
    const videoMatch = route.match(/^\/api\/movies\/(\d+)\/videos$/);
    if (request.method === "GET" && videoMatch) return json(response, 200, await tmdbFetch(`movie/${videoMatch[1]}/videos`));
    if (request.method === "POST" && route === "/api/ai/recommend") {
      const body = await readBody(request);
      const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
      if (prompt.length < 2 || prompt.length > 500) return json(response, 400, { message: "Search must be between 2 and 500 characters." });
      return json(response, 200, { recommendations: await recommend(prompt) });
    }
    return json(response, 404, { message: "Route not found." });
  } catch (error) {
    if (error.name === "AbortError" || error.name === "TimeoutError") return json(response, 504, { message: "The upstream service timed out. Please try again." });
    if (error.status) return json(response, error.status, { message: error.message });
    console.error("Request failed:", error);
    return json(response, 500, { message: "An unexpected server error occurred." });
  }
}

const server = createServer((request, response) => { void handle(request, response); });
server.listen(port, () => console.log(`Netflix GPT API listening on http://localhost:${port}`));

function shutdown() {
  server.close(() => { void writeQueue.finally(() => process.exit(0)); });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
