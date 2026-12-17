import React, { useState, useEffect } from "react";
import { FiTerminal, FiChevronUp, FiChevronDown, FiLink2, FiKey } from "react-icons/fi";
import { useCampusRelay } from "../context/CampusRelayContext";
import {
  getMcpConnectionStatus,
  getMcpOAuthStartUrl,
  setMcpBearerToken,
} from "../services/swiggyMcpClient";

const DOMAIN_COLOR = {
  food: "text-[#ff5200]",
  im: "text-sky-400",
  dineout: "text-emerald-400",
  scenes: "text-purple-400",
};

export default function McpTracePill() {
  const { mcpLogs } = useCampusRelay();
  const [expanded, setExpanded] = useState(false);
  const [connStatus, setConnStatus] = useState({ connected: false, mode: "campus-sandbox" });
  const [showAuth, setShowAuth] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [authNote, setAuthNote] = useState("");

  useEffect(() => {
    getMcpConnectionStatus().then(setConnStatus);
  }, [expanded]);

  const handleSaveToken = async (e) => {
    e.preventDefault();
    try {
      const res = await setMcpBearerToken(tokenInput);
      setConnStatus(res);
      setAuthNote(res.connected ? "Connected to LIVE Swiggy MCP!" : "Switched to Campus Sandbox.");
      setTokenInput("");
    } catch {
      setAuthNote("Start local proxy first: npm run mcp");
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-sm w-[calc(100vw-2rem)] sm:w-96">
      <div className="bg-[#1C1E26] text-white rounded-2xl border border-white/15 shadow-[0_22.3px_17.9px_rgba(0,0,0,0.22)] overflow-hidden">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold cursor-pointer hover:bg-white/5 transition"
        >
          <span className="inline-flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full animate-pulse ${
                connStatus.connected ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
            <FiTerminal className="w-3.5 h-3.5 text-[#ff5200]" />
            Swiggy MCP Live Trace
            <span className="bg-white/10 text-slate-200 text-[10px] px-2 py-0.5 rounded-full">
              {mcpLogs.length} calls
            </span>
          </span>
          {expanded ? <FiChevronDown className="w-4 h-4" /> : <FiChevronUp className="w-4 h-4" />}
        </button>

        {expanded && (
          <div className="border-t border-white/10 bg-[#14161D]">
            {/* Connection Status & OAuth 2.1 Bar */}
            <div className="px-3 py-2.5 border-b border-white/10 flex items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-300 font-semibold">
                Mode:{" "}
                <strong className={connStatus.connected ? "text-emerald-400" : "text-amber-300"}>
                  {connStatus.connected ? "LIVE Swiggy MCP" : "Campus Sandbox"}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setShowAuth(!showAuth)}
                className="inline-flex items-center gap-1 bg-white/10 hover:bg-white/20 text-white px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition"
              >
                <FiLink2 className="w-3 h-3" />
                {connStatus.connected ? "Manage Auth" : "Connect Live"}
              </button>
            </div>

            {showAuth && (
              <div className="px-3 py-3 border-b border-white/10 bg-black/25 space-y-2.5 text-[11px]">
                <a
                  href={getMcpOAuthStartUrl("food")}
                  className="w-full bg-[#ff5200] hover:bg-[#e54900] text-white font-bold py-2 px-3 rounded-lg inline-flex items-center justify-center transition"
                >
                  Sign in via Swiggy OAuth 2.1 (PKCE)
                </a>
                <form onSubmit={handleSaveToken} className="flex gap-1.5">
                  <div className="relative flex-1">
                    <FiKey className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={tokenInput}
                      onChange={(e) => setTokenInput(e.target.value)}
                      placeholder="Or paste Swiggy MCP Bearer token..."
                      className="w-full pl-7 pr-2 py-1.5 rounded-lg bg-white/10 border border-white/15 text-white placeholder:text-slate-400 focus:outline-none focus:border-[#ff5200]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-white/15 hover:bg-white/25 text-white font-bold px-2.5 py-1.5 rounded-lg cursor-pointer"
                  >
                    Save
                  </button>
                </form>
                {authNote && <p className="text-emerald-400 font-semibold">{authNote}</p>}
              </div>
            )}

            {/* Live Tool Calls Feed */}
            <div className="max-h-56 overflow-y-auto p-3 space-y-2">
              {mcpLogs.length === 0 ? (
                <p className="text-[11px] text-slate-400">
                  Try Ask Swiggy Campus AI, Instamart Checkout Add-ons, or Dineout Squad Finder to
                  inspect live Swiggy MCP calls.
                </p>
              ) : (
                mcpLogs.map((log) => (
                  <div
                    key={log.id}
                    className="bg-white/5 border border-white/10 rounded-xl p-2.5 text-[11px] font-mono"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-bold ${DOMAIN_COLOR[log.domain] || "text-[#ff5200]"}`}>
                        {log.domain}.{log.tool}
                      </span>
                      <span className="text-emerald-400 text-[10px]">
                        {log.latencyMs}ms · {log.summary}
                      </span>
                    </div>
                    <p className="text-slate-400 text-[10px] truncate mt-0.5">{log.endpoint}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
