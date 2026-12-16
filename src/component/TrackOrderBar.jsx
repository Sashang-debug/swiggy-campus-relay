import React from "react";
import { FiArrowRight, FiClock } from "react-icons/fi";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function TrackOrderBar() {
  const { activeOrder, setActivePage } = useCampusRelay();

  if (!activeOrder) return null;

  const meta = {
    matching: {
      label: "Finding verified Student Relay...",
      eta: "ETA 22 mins",
      dot: "bg-amber-400",
    },
    fallback_refunded: {
      label: "₹15 Refunded • Collect at Main Gate",
      eta: "ETA 5 mins",
      dot: "bg-amber-400",
    },
    matched_gate: {
      label: `Relay Assigned: ${activeOrder.relay.name}`,
      eta: "ETA 6 mins",
      dot: "bg-emerald-400",
    },
    relay_walking: {
      label: `${activeOrder.relay.name} walking to ${activeOrder.room}`,
      eta: "ETA 4 mins",
      dot: "bg-emerald-400",
    },
    delivered_locked: {
      label: `Delivered to ${activeOrder.room}`,
      eta: "Completed",
      dot: "bg-emerald-400",
    },
    standard_gate: {
      label: "Rider heading to Main Gate",
      eta: "ETA 18 mins",
      dot: "bg-emerald-400",
    },
  }[activeOrder.status] || {
    label: "Live order in progress",
    eta: "ETA 20 mins",
    dot: "bg-emerald-400",
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-md w-[calc(100vw-2rem)] sm:w-auto">
      <button
        type="button"
        onClick={() => setActivePage("track")}
        className="w-full sm:w-auto bg-[#1C1E26] hover:bg-black text-white rounded-2xl px-4 py-3 flex items-center justify-between gap-4 border border-white/15 shadow-[0_14px_28px_rgba(0,0,0,0.25)] cursor-pointer transition group"
      >
        <div className="flex items-center gap-3 text-left">
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 animate-pulse ${meta.dot}`} />
          <div>
            <p className="text-[11px] font-bold text-slate-300 leading-tight">
              {activeOrder.restaurant} •{" "}
              <span className="inline-flex items-center gap-1 text-amber-300">
                <FiClock className="w-3 h-3" />
                {meta.eta}
              </span>
            </p>
            <p className="text-xs sm:text-sm font-extrabold text-white leading-snug">
              {meta.label}
            </p>
          </div>
        </div>

        <span className="shrink-0 bg-[#ff5200] group-hover:bg-[#e54900] text-white text-xs font-bold px-3 py-1.5 rounded-xl inline-flex items-center gap-1">
          Track Order
          <FiArrowRight className="w-3.5 h-3.5" />
        </span>
      </button>
    </div>
  );
}
