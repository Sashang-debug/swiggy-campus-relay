import React, { useState, useEffect, useRef } from "react";
import { FiCheckCircle } from "react-icons/fi";
import { useCampusRelay } from "../context/CampusRelayContext";

const DOMAIN_META = {
  food: { label: "Swiggy Food MCP", dot: "bg-[#ff5200]", text: "text-[#ff5200]" },
  im: { label: "Swiggy Instamart MCP", dot: "bg-sky-600", text: "text-sky-700" },
  dineout: { label: "Swiggy Dineout MCP", dot: "bg-emerald-600", text: "text-emerald-700" },
  scenes: { label: "Swiggy Scenes MCP", dot: "bg-purple-600", text: "text-purple-700" },
};

export default function McpTracePill() {
  const { mcpLogs } = useCampusRelay();
  const [visibleToast, setVisibleToast] = useState(null);
  const lastSeenIdRef = useRef(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    const latest = mcpLogs[0];
    if (!latest) return;

    // Skip the very first automatic mount search so the screen loads completely clean
    if (!mountedRef.current) {
      mountedRef.current = true;
      lastSeenIdRef.current = latest.id;
      return;
    }

    if (latest.id === lastSeenIdRef.current) return;
    lastSeenIdRef.current = latest.id;
    setVisibleToast(latest);

    const timer = setTimeout(() => {
      setVisibleToast((current) => (current?.id === latest.id ? null : current));
    }, 2600);

    return () => clearTimeout(timer);
  }, [mcpLogs]);

  if (!visibleToast) return null;

  const meta = DOMAIN_META[visibleToast.domain] || DOMAIN_META.food;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 pointer-events-none"
    >
      <div className="bg-white/95 backdrop-blur-md text-[#1C1E26] rounded-2xl px-4 py-2.5 border border-stone-200/90 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.08),0px_8px_20px_-6px_rgba(0,0,0,0.12)] flex items-center gap-2.5 text-xs">
        <FiCheckCircle className={`w-4 h-4 shrink-0 ${meta.text}`} />
        <span className={`font-extrabold whitespace-nowrap ${meta.text}`}>{meta.label}</span>
        <span className="text-stone-300">·</span>
        <span className="font-semibold text-stone-700 whitespace-nowrap">
          {visibleToast.summary}
        </span>
        <span className="text-[10px] font-mono text-stone-400 whitespace-nowrap">
          ({visibleToast.latencyMs}ms)
        </span>
      </div>
    </div>
  );
}
