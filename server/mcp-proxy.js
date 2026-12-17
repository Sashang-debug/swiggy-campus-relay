/**
 * Swiggy Campus Relay — Swiggy MCP OAuth 2.1 (PKCE) & Streamable HTTP Proxy
 *
 * Supports live JSON-RPC 2.0 tool calls to:
 *   - https://mcp.swiggy.com/food
 *   - https://mcp.swiggy.com/im
 *   - https://mcp.swiggy.com/dineout
 *
 * Authentication modes:
 *   1. OAuth 2.1 PKCE login via /api/mcp/oauth/start (discovers Swiggy MCP auth server)
 *   2. Direct Bearer token via SWIGGY_MCP_TOKEN env var or POST /api/mcp/token
 *   3. Automatic Campus Sandbox fallback when unauthenticated
 */

const http = require("http");
const crypto = require("crypto");

const PORT = Number(process.env.MCP_PROXY_PORT || 4001);
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:1234";

const MCP_ENDPOINTS = {
  food: "https://mcp.swiggy.com/food",
  im: "https://mcp.swiggy.com/im",
  dineout: "https://mcp.swiggy.com/dineout",
  scenes: "https://mcp.swiggy.com/scenes",
};

let activeBearerToken = process.env.SWIGGY_MCP_TOKEN || "";
const pendingOAuthSessions = new Map();

function base64Url(buf) {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      try {
        resolve(JSON.parse(raw || "{}"));
      } catch {
        resolve({});
      }
    });
  });
}

async function discoverOAuthMetadata(resourceUrl) {
  const origin = new URL(resourceUrl).origin;
  const prmUrls = [
    `${origin}/.well-known/oauth-protected-resource`,
    `${resourceUrl}/.well-known/oauth-protected-resource`,
  ];

  let authServerOrigin = origin;
  for (const url of prmUrls) {
    try {
      const r = await fetch(url);
      if (r.ok) {
        const prm = await r.json();
        if (Array.isArray(prm.authorization_servers) && prm.authorization_servers[0]) {
          authServerOrigin = prm.authorization_servers[0];
          break;
        }
      }
    } catch {
      // try next discovery URL
    }
  }

  const asMetaUrl = `${authServerOrigin.replace(/\/$/, "")}/.well-known/oauth-authorization-server`;
  const asRes = await fetch(asMetaUrl);
  if (!asRes.ok) {
    throw new Error(`OAuth metadata discovery failed (${asRes.status}) at ${asMetaUrl}`);
  }
  return await asRes.json();
}

async function callLiveSwiggyMcp(domain, toolName, args) {
  const endpoint = MCP_ENDPOINTS[domain];
  if (!endpoint) throw new Error(`Unknown MCP domain: ${domain}`);

  const rpcPayload = {
    jsonrpc: "2.0",
    id: Date.now(),
    method: "tools/call",
    params: {
      name: toolName,
      arguments: args || {},
    },
  };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      Authorization: `Bearer ${activeBearerToken}`,
    },
    body: JSON.stringify(rpcPayload),
  });

  if (!response.ok) {
    throw new Error(`Swiggy MCP HTTP ${response.status}`);
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("text/event-stream")) {
    const text = await response.text();
    const dataLine = text
      .split("\n")
      .find((line) => line.startsWith("data:") && line.length > 6);
    if (dataLine) return JSON.parse(dataLine.slice(5).trim());
    return { raw: text };
  }
  return await response.json();
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    return sendJson(res, 200, { ok: true });
  }

  const reqUrl = new URL(req.url, `http://localhost:${PORT}`);

  // 1. Health & Connection Status
  if (req.method === "GET" && reqUrl.pathname === "/api/mcp/health") {
    return sendJson(res, 200, {
      status: "ok",
      connected: Boolean(activeBearerToken),
      mode: activeBearerToken ? "live-swiggy-mcp" : "campus-sandbox",
      endpoints: MCP_ENDPOINTS,
    });
  }

  // 2. Manual Bearer Token Connect / Disconnect (from Swiggy Builders Club / MCP Inspector)
  if (req.method === "POST" && reqUrl.pathname === "/api/mcp/token") {
    const body = await readJsonBody(req);
    activeBearerToken = (body.token || "").trim();
    return sendJson(res, 200, {
      ok: true,
      connected: Boolean(activeBearerToken),
      mode: activeBearerToken ? "live-swiggy-mcp" : "campus-sandbox",
    });
  }

  // 3. OAuth 2.1 PKCE Start (Discovers Swiggy MCP auth server & registers redirect)
  if (req.method === "GET" && reqUrl.pathname === "/api/mcp/oauth/start") {
    try {
      const domain = reqUrl.searchParams.get("domain") || "food";
      const resourceUrl = MCP_ENDPOINTS[domain] || MCP_ENDPOINTS.food;
      const meta = await discoverOAuthMetadata(resourceUrl);

      const redirectUri = `http://localhost:${PORT}/api/mcp/oauth/callback`;
      let clientId = process.env.SWIGGY_MCP_CLIENT_ID || "swiggy-campus-relay-local";

      if (meta.registration_endpoint && !process.env.SWIGGY_MCP_CLIENT_ID) {
        const regRes = await fetch(meta.registration_endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            client_name: "Swiggy Campus Relay (Food for Thought 2.0)",
            redirect_uris: [redirectUri],
            grant_types: ["authorization_code", "refresh_token"],
            response_types: ["code"],
            token_endpoint_auth_method: "none",
          }),
        });
        if (regRes.ok) {
          const reg = await regRes.json();
          if (reg.client_id) clientId = reg.client_id;
        }
      }

      const state = base64Url(crypto.randomBytes(16));
      const codeVerifier = base64Url(crypto.randomBytes(32));
      const codeChallenge = base64Url(
        crypto.createHash("sha256").update(codeVerifier).digest()
      );

      pendingOAuthSessions.set(state, {
        codeVerifier,
        clientId,
        redirectUri,
        tokenEndpoint: meta.token_endpoint,
      });

      const authUrl = new URL(meta.authorization_endpoint);
      authUrl.searchParams.set("response_type", "code");
      authUrl.searchParams.set("client_id", clientId);
      authUrl.searchParams.set("redirect_uri", redirectUri);
      authUrl.searchParams.set("state", state);
      authUrl.searchParams.set("code_challenge", codeChallenge);
      authUrl.searchParams.set("code_challenge_method", "S256");

      res.writeHead(302, { Location: authUrl.toString() });
      return res.end();
    } catch (err) {
      return sendJson(res, 502, {
        ok: false,
        error: "Could not initialize Swiggy OAuth 2.1 flow",
        detail: err.message,
      });
    }
  }

  // 4. OAuth 2.1 PKCE Callback
  if (req.method === "GET" && reqUrl.pathname === "/api/mcp/oauth/callback") {
    const code = reqUrl.searchParams.get("code");
    const state = reqUrl.searchParams.get("state");
    const session = pendingOAuthSessions.get(state);

    if (!code || !session) {
      res.writeHead(302, { Location: `${FRONTEND_URL}?mcp_oauth=failed` });
      return res.end();
    }

    try {
      const form = new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: session.redirectUri,
        client_id: session.clientId,
        code_verifier: session.codeVerifier,
      });

      const tokenRes = await fetch(session.tokenEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form.toString(),
      });
      const tokenData = await tokenRes.json();
      if (tokenData.access_token) {
        activeBearerToken = tokenData.access_token;
      }
      pendingOAuthSessions.delete(state);
      res.writeHead(302, { Location: `${FRONTEND_URL}?mcp_oauth=connected` });
      return res.end();
    } catch {
      res.writeHead(302, { Location: `${FRONTEND_URL}?mcp_oauth=error` });
      return res.end();
    }
  }

  // 5. Tool Call Proxy (Food, Instamart, Dineout)
  if (req.method === "POST" && reqUrl.pathname === "/api/mcp/call") {
    const body = await readJsonBody(req);
    const { domain, tool, arguments: args } = body;
    const started = Date.now();

    try {
      if (activeBearerToken) {
        const liveData = await callLiveSwiggyMcp(domain, tool, args);
        return sendJson(res, 200, {
          ok: true,
          mode: "live-swiggy-mcp",
          endpoint: MCP_ENDPOINTS[domain],
          tool,
          latencyMs: Date.now() - started,
          result: liveData,
        });
      }

      return sendJson(res, 200, {
        ok: true,
        mode: "campus-sandbox",
        endpoint: MCP_ENDPOINTS[domain] || MCP_ENDPOINTS.food,
        tool,
        latencyMs: Date.now() - started,
        fallbackToLocal: true,
      });
    } catch (err) {
      return sendJson(res, 200, {
        ok: true,
        mode: "campus-sandbox",
        fallbackToLocal: true,
        note: err.message,
      });
    }
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(PORT, () => {
  console.log(
    `[Swiggy MCP Proxy] Running on http://localhost:${PORT} (${
      activeBearerToken ? "LIVE OAuth Mode" : "Campus Sandbox Mode"
    })`
  );
});
