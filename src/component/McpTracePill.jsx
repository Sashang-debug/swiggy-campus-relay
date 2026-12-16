import React, { useState } from "react";
import { FiTerminal, FiChevronUp, FiChevronDown } from "react-icons/fi";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function McpTracePill() {
  const { mcpLogs } = useCampusRelay();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-sm w-[calc(100vw-2rem)] sm:w-96">
      <div className="bg-[#1C1E26] text-white rounded-2xl border border-white/15 shadow-[0_22.3px_17.9px_rgba(0,0,0,0.22)] overflow-hidden">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold cursor-pointer hover:bg-white/5 transition"
        >
          <span className="inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <FiTerminal className="w-3.5 h-3.5 text-[#ff5200]" />
            Swiggy MCP Live Trace
            <span className="bg-white/10 text-slate-200 text-[10px] px-2 py-0.5 rounded-full">
              {mcpLogs.length} calls
            </span>
          </span>
          {expanded ? <FiChevronDown className="w-4 h-4" /> : <FiChevronUp className="w-4 h-4" />}
        </button>

        {expanded && (
          <div className="border-t border-white/10 max-h-64 overflow-y-auto p-3 space-y-2 bg-[#14161D]">
            {mcpLogs.length === 0 ? (
              <p className="text-[11px] text-slate-400">
                Interact with search, menus, coupons, or Dineout to inspect live Swiggy MCP calls.
              </p>
            ) : (
              mcpLogs.map((log) => (
                <div
                  key={log.id}
                  className="bg-white/5 border border-white/10 rounded-xl p-2.5 text-[11px] font-mono"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#ff5200] font-bold">
                      {log.domain}.{log.tool}
                    </span>
                    <span className="text-emerald-400 text-[10px]">
                      {log.latencyMs}ms • {log.summary}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[10px] truncate mt-0.5">{log.endpoint}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
