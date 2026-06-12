const DEFAULT_SERP_BASE_URL = "https://scraperapi.dataify.com";
const DEFAULT_SCRAPER_BASE_URL = "https://scraperapi.dataify.com";
const DEFAULT_WEB_UNLOCKER_BASE_URL = "https://webunlocker.dataify.com";
const DEFAULT_TIMEOUT_MS = 120000;

export async function requestWebUnlocker(args) {
  const url = joinURL(env("DATAIFY_WEB_UNLOCKER_URL", DEFAULT_WEB_UNLOCKER_BASE_URL), "/request");
  const body = compact({
    url: args.url,
    type: args.type ?? "html",
    js_render: args.js_render ?? "True",
    block_resources: args.block_resources ?? "",
    clean_content: args.clean_content ?? "",
    country: args.country ?? "us",
    headers: args.headers ?? "",
    cookies: args.cookies ?? "",
    wait: args.wait ?? "",
    wait_for: args.wait_for ?? "",
    follow_redirect: args.follow_redirect ?? "True",
    isjson: "1",
  }, { keepEmptyStrings: true });

  return postJSON(url, body);
}

export async function requestSerp(engine, args) {
  const url = joinURL(env("DATAIFY_SERP_API_URL", DEFAULT_SERP_BASE_URL), "/request");
  return postForm(url, compact({ engine, ...args }));
}

export async function requestBuilder(tool, args) {
  const url = joinURL(env("DATAIFY_SCRAPER_API_URL", DEFAULT_SCRAPER_BASE_URL), "/builder?platform=1");
  const spiderID = stringValue(args.spider_id ?? tool.builder.defaultSpiderId);
  const universalNames = new Set(tool.builder.universalParams ?? []);
  const allowedNames = tool.builder.parameterGroups?.[spiderID]
    ? new Set(tool.builder.parameterGroups[spiderID])
    : null;
  const spiderParameters = {};
  const spiderUniversal = {};

  for (const parameter of tool.parameters ?? []) {
    const name = parameter.name;
    if (name === "spider_id" || name === "file_name") {
      continue;
    }
    if (allowedNames && !allowedNames.has(name)) {
      continue;
    }
    const value = args[name];
    if (value === undefined || value === null || value === "") {
      continue;
    }
    if (universalNames.has(name)) {
      spiderUniversal[name] = stringValue(value);
    } else {
      spiderParameters[name] = stringValue(value);
    }
  }

  if (Object.keys(spiderParameters).length === 0) {
    throw new Error(`${tool.name} requires at least one scraper parameter for spider_parameters.`);
  }

  const body = {
    spider_name: tool.builder.spiderName,
    spider_id: spiderID,
    spider_parameters: JSON.stringify([spiderParameters]),
    spider_errors: args.spider_errors ?? tool.builder.spiderErrors ?? "true",
    file_name: args.file_name ?? "{{TasksID}}",
  };

  if (Object.keys(spiderUniversal).length > 0) {
    body.spider_universal = JSON.stringify(spiderUniversal);
  }

  return postForm(url, body);
}

export function unsupportedToolResult(tool) {
  return {
    code: "UNSUPPORTED_IN_NODE_PACKAGE",
    tool: tool.name,
    message:
      "This tool is present in the Go Dataify MCP API but depends on internal MySQL, ClickHouse, or Redis stores. The local npm package keeps the tool name visible but cannot execute it without those stores.",
    source: "C:\\dataify\\dataify_mcp_api",
  };
}

async function postJSON(url, payload) {
  return request(url, {
    method: "POST",
    headers: {
      Authorization: bearerAuthorization(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

async function postForm(url, payload) {
  return request(url, {
    method: "POST",
    headers: {
      Authorization: bearerAuthorization(),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(compact(payload)).toString(),
  });
}

async function request(url, init) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), numberEnv("DATAIFY_TIMEOUT_MS", DEFAULT_TIMEOUT_MS));
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const text = await response.text();
    const parsed = parseResponse(text, response.headers.get("content-type"));
    if (!response.ok) {
      throw new Error(`Dataify API returned HTTP ${response.status}: ${truncate(text)}`);
    }
    return parsed;
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error(`Dataify API request timed out: ${url}`);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function parseResponse(text, contentType) {
  if (!text) {
    return null;
  }
  if ((contentType ?? "").toLowerCase().includes("json")) {
    return JSON.parse(text);
  }
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function bearerAuthorization() {
  const token = env("DATAIFY_API_TOKEN", env("DATAIFY_TOKEN", ""));
  if (!token) {
    throw new Error("Missing DATAIFY_API_TOKEN. Create one at https://dashboard.dataify.com and expose it in the MCP environment.");
  }
  return token.toLowerCase().startsWith("bearer ") ? token : `Bearer ${token}`;
}

function env(name, fallback) {
  const value = process.env[name];
  return value === undefined || value.trim() === "" ? fallback : value.trim();
}

function numberEnv(name, fallback) {
  const value = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function joinURL(baseURL, path) {
  return `${baseURL.replace(/\/+$/, "")}${path}`;
}

function compact(payload, options = {}) {
  const result = {};
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null) {
      continue;
    }
    if (!options.keepEmptyStrings && value === "") {
      continue;
    }
    result[key] = stringValue(value);
  }
  return result;
}

function stringValue(value) {
  return typeof value === "string" ? value : String(value);
}

function truncate(value) {
  return value.length <= 500 ? value : `${value.slice(0, 500)}...`;
}
