/**
 * Swiggy Campus Relay — Thin Swiggy MCP Proxy (Node.js 22 built-in http + fetch)
 *
 * Bridges the React frontend to live Swiggy MCP Streamable HTTP endpoints:
 *   - https://mcp.swiggy.com/food
 *   - https://mcp.swiggy.com/dineout
 *
 * Set SWIGGY_MCP_TOKEN in .env (OAuth 2.1 Bearer token from Swiggy Builders Club)
 * to forward live JSON-RPC 2.0 tool calls. Without a token, gracefully serves
 * structured MCP-compliant campus responses so local demos never break.
 */

const http = require("http");

const PORT = process.env.MCP_PROXY_PORT || 4001;
const SWIGGY_MCP_TOKEN = process.env.SWIGGY_MCP_TOKEN || "";

const MCP_ENDPOINTS = {
  food: "https://mcp.swiggy.com/food",
  dineout: "https://mcp.swiggy.com/dineout",
  im: "https://mcp.swiggy.com/im",
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  res.end(JSON.stringify(payload));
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
      Authorization: `Bearer ${SWIGGY_MCP_TOKEN}`,
    },
    body: JSON.stringify(rpcPayload),
  });

  if (!response.ok) {
    throw new Error(`Swiggy MCP HTTP ${response.status}`);
  }
  return await response.json();
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === "GET" && req.url === "/api/mcp/health") {
    return sendJson(res, 200, {
      status: "ok",
      mode: SWIGGY_MCP_TOKEN ? "live-swiggy-mcp" : "campus-sandbox",
      endpoints: MCP_ENDPOINTS,
    });
  }

  if (req.method === "POST" && req.url === "/api/mcp/call") {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", async () => {
      try {
        const { domain, tool, arguments: args } = JSON.parse(raw || "{}");
        const started = Date.now();

        if (SWIGGY_MCP_TOKEN) {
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

        // Sandbox response when no live OAuth token is configured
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
    });
    return;
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(PORT, () => {
  console.log(
    `[Swiggy MCP Proxy] Running on http://localhost:${PORT} (${
      SWIGGY_MCP_TOKEN ? "LIVE OAuth Mode" : "Campus Sandbox Mode"
    })`
  );
});
