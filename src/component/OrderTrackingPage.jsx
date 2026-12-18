import React, { useState } from "react";
import {
  FiArrowLeft,
  FiClock,
  FiPhone,
  FiMessageSquare,
  FiLock,
  FiCheckCircle,
  FiMapPin,
  FiRefreshCw,
  FiUserCheck,
  FiSend,
  FiTruck,
  FiAlertCircle,
} from "react-icons/fi";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function OrderTrackingPage() {
  const {
    activeOrder,
    setActiveOrder,
    setActivePage,
    confirmRelayMatch,
    triggerAutoFallback,
    verifyGateOtp,
    verifyRoomOtp,
  } = useCampusRelay();

  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { from: "relay", text: "Picked up at Main Gate. On my way to your room." },
  ]);
  const [draftMsg, setDraftMsg] = useState("");
  const [callToast, setCallToast] = useState(false);

  if (!activeOrder) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-16 text-center">
        <div className="bg-white rounded-3xl p-10 shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06)]">
          <h1 className="text-xl font-extrabold text-[#1C1E26]">No Active Order</h1>
          <button
            type="button"
            onClick={() => setActivePage("home")}
            className="mt-5 bg-[#ff5200] hover:bg-[#e54900] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Browse Restaurants
          </button>
        </div>
      </main>
    );
  }

  const { status } = activeOrder;
  const isMatching = status === "matching";
  const isFallback = status === "fallback_refunded";
  const isMatchedGate = status === "matched_gate";
  const isWalking = status === "relay_walking";
  const isLocked = status === "delivered_locked";
  const isStandard = status === "standard_gate";

  const etaInfo = {
    matching: { time: "22 mins", sub: "Searching for a Student Relay" },
    fallback_refunded: { time: "5 mins", sub: "₹15 refunded · Collect at Main Gate" },
    matched_gate: { time: "6 mins", sub: "Relay heading to Main Gate" },
    relay_walking: { time: "4 mins", sub: `${activeOrder.relay.name} walking to ${activeOrder.room}` },
    delivered_locked: { time: "Delivered", sub: `${activeOrder.hostel}, ${activeOrder.room}` },
    standard_gate: { time: "18 mins", sub: "Arriving at Main Gate" },
  }[status];

  const progressIndex = isMatching
    ? 1
    : isMatchedGate || isFallback || isStandard
    ? 2
    : isWalking
    ? 3
    : 4;

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!draftMsg.trim() || isLocked) return;
    setChatMessages((prev) => [...prev, { from: "buyer", text: draftMsg.trim() }]);
    setDraftMsg("");
  };

  return (
    <main className="max-w-3xl mx-auto px-6 py-7 space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setActivePage("home")}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#1C1E26] hover:text-[#ff5200] cursor-pointer transition"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back
        </button>
        <span className="text-xs font-semibold text-stone-400">
          {activeOrder.id} · {activeOrder.placedAt}
        </span>
      </div>

      {/* Main Tracking Card */}
      <div className="bg-white rounded-3xl overflow-hidden shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_8px_24px_-8px_rgba(0,0,0,0.07)]">
        {/* ETA Header */}
        <div
          className={`px-6 py-5 text-white flex items-center justify-between gap-4 ${
            isLocked ? "bg-emerald-700" : isFallback ? "bg-amber-600" : "bg-[#1C1E26]"
          }`}
        >
          <div>
            <p className="text-xs font-medium text-white/70">
              {activeOrder.restaurant} · {activeOrder.hostel}, {activeOrder.room}
            </p>
            <h1 className="text-2xl font-extrabold mt-1 flex items-center gap-2">
              <FiClock className="w-5 h-5 text-[#ff5200]" />
              {etaInfo.time}
            </h1>
            <p className="text-xs text-white/85 mt-0.5">{etaInfo.sub}</p>
          </div>

          <span className="bg-white/15 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap">
            {isMatching && "Searching"}
            {isFallback && "₹15 Refunded"}
            {isMatchedGate && "Relay Assigned"}
            {isWalking && "On the Way"}
            {isLocked && "Completed"}
            {isStandard && "Gate Drop"}
          </span>
        </div>

        {/* Minimal 4-Bar Progress */}
        <div className="px-6 py-3.5 bg-[#FAF8F5] border-b border-stone-100 grid grid-cols-4 gap-2 text-center">
          {["Placed", "Main Gate", "Walking", "Delivered"].map((label, idx) => {
            const active = progressIndex >= idx + 1;
            return (
              <div key={label} className="space-y-1">
                <div
                  className={`h-1 rounded-full ${active ? "bg-[#ff5200]" : "bg-stone-200"}`}
                />
                <p className={`text-[11px] font-bold ${active ? "text-[#1C1E26]" : "text-stone-400"}`}>
                  {label}
                </p>
              </div>
            );
          })}
        </div>

        <div className="p-6 space-y-5">
          {/* Two Clean Minimal Agent Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Delivery Agent */}
            <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-stone-200/70">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 inline-flex items-center gap-1">
                  <FiTruck className="w-3.5 h-3.5 text-[#ff5200]" />
                  Delivery Agent
                </span>
                <span className="text-[11px] font-bold text-[#ff5200]">
                  {isWalking || isLocked ? "Handed Off" : "En Route"}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1C1E26] text-white font-bold text-xs flex items-center justify-center shrink-0">
                  SK
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-[#1C1E26] truncate">
                    {activeOrder.riderName}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {isMatchedGate ? `Gate OTP 1: ${activeOrder.gateOtp}` : "4.8★ · Sealed bag"}
                  </p>
                </div>
              </div>
            </div>

            {/* Student Relay */}
            <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-stone-200/70">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  Student Relay
                </span>
                <span
                  className={`text-[11px] font-bold ${
                    isMatching
                      ? "text-amber-700"
                      : isFallback
                      ? "text-red-600"
                      : isStandard
                      ? "text-stone-400"
                      : "text-emerald-700"
                  }`}
                >
                  {isMatching && "Not Assigned"}
                  {isFallback && "Refunded"}
                  {isStandard && "Off"}
                  {(isMatchedGate || isWalking || isLocked) && "Assigned"}
                </span>
              </div>

              {isMatching && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 animate-pulse">
                    <FiUserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#1C1E26]">Matching nearby student</h3>
                    <p className="text-xs text-stone-500">Auto-refund in 3m if unmatched</p>
                  </div>
                </div>
              )}

              {isFallback && (
                <div className="flex items-center gap-2.5 text-amber-800">
                  <FiAlertCircle className="w-5 h-5 shrink-0" />
                  <p className="text-xs font-semibold">
                    No Relay found · ₹15 refunded. Collect at Main Gate.
                  </p>
                </div>
              )}

              {isStandard && (
                <p className="text-xs text-stone-500">Standard Main Gate pickup selected.</p>
              )}

              {(isMatchedGate || isWalking || isLocked) && (
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#ff5200] text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {activeOrder.relay.avatar}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-[#1C1E26] truncate">
                        {activeOrder.relay.name}
                      </h3>
                      <p className="text-xs text-stone-500">
                        {activeOrder.relay.hostel} · {activeOrder.relay.rating}★
                      </p>
                    </div>
                  </div>

                  {isWalking && (
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setCallToast(true);
                          setTimeout(() => setCallToast(false), 2500);
                        }}
                        className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold border bg-white hover:bg-stone-50 border-stone-200 text-[#1C1E26] cursor-pointer"
                      >
                        <FiPhone className="w-3 h-3 text-[#ff5200]" />
                        Call
                      </button>
                      <button
                        type="button"
                        onClick={() => setChatOpen(!chatOpen)}
                        className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold border bg-white hover:bg-stone-50 border-stone-200 text-[#1C1E26] cursor-pointer"
                      >
                        <FiMessageSquare className="w-3 h-3 text-[#ff5200]" />
                        Chat
                      </button>
                    </div>
                  )}

                  {callToast && isWalking && (
                    <p className="mt-2 text-[11px] font-semibold text-emerald-700">
                      Masked call active (numbers hidden)
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Walking Panel + Room OTP 2 */}
          {isWalking && (
            <div className="bg-[#FFF8F2] border border-[#ff5200]/20 rounded-2xl p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-stone-500">Share at room door</p>
                  <p className="text-base font-extrabold text-[#1C1E26]">
                    {activeOrder.hostel}, {activeOrder.room}
                  </p>
                </div>
                <div className="bg-white border border-[#ff5200]/40 rounded-xl px-4 py-1.5 text-center">
                  <p className="text-[10px] font-bold uppercase text-stone-400">Room OTP 2</p>
                  <p className="text-lg font-extrabold tracking-widest text-[#ff5200]">
                    {activeOrder.roomOtp}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-stone-500 mb-1.5">
                  <span className="inline-flex items-center gap-1">
                    <FiMapPin className="w-3 h-3 text-[#ff5200]" />
                    Main Gate
                  </span>
                  <span>4 mins</span>
                  <span className="inline-flex items-center gap-1">
                    <FiMapPin className="w-3 h-3 text-emerald-600" />
                    {activeOrder.room}
                  </span>
                </div>
                <div className="relative h-2 bg-orange-200/60 rounded-full">
                  <div className="h-full w-2/3 bg-[#ff5200] rounded-full" />
                  <span className="w-3.5 h-3.5 rounded-full bg-[#ff5200] border-2 border-white shadow absolute top-1/2 -translate-y-1/2 left-[66%] -translate-x-1/2" />
                </div>
              </div>

              {chatOpen && (
                <div className="bg-white rounded-xl border border-stone-200 p-3">
                  <div className="space-y-1.5 max-h-24 overflow-y-auto mb-2">
                    {chatMessages.map((m, idx) => (
                      <div
                        key={idx}
                        className={`text-xs px-2.5 py-1 rounded-lg max-w-[85%] ${
                          m.from === "buyer"
                            ? "ml-auto bg-[#ff5200] text-white"
                            : "bg-stone-100 text-[#1C1E26]"
                        }`}
                      >
                        {m.text}
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleSendChat} className="flex gap-1.5">
                    <input
                      value={draftMsg}
                      onChange={(e) => setDraftMsg(e.target.value)}
                      placeholder="Message (numbers hidden)..."
                      className="flex-1 text-xs px-2.5 py-1.5 rounded-lg border border-stone-200 focus:outline-none focus:border-[#ff5200]"
                    />
                    <button
                      type="submit"
                      className="bg-[#1C1E26] text-white px-2.5 py-1.5 rounded-lg cursor-pointer"
                    >
                      <FiSend className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* Delivered & Privacy Locked */}
          {isLocked && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-emerald-800 inline-flex items-center gap-2">
                <FiCheckCircle className="w-4 h-4 text-emerald-600" />
                Delivered via OTP 2 · Chat &amp; location auto-locked
                <FiLock className="w-3.5 h-3.5 text-emerald-600" />
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveOrder(null);
                  setActivePage("home");
                }}
                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer whitespace-nowrap"
              >
                Order Again
              </button>
            </div>
          )}

          {/* Minimal Receipt Footer */}
          <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
            <span className="truncate">{activeOrder.itemsSummary}</span>
            <span className="font-bold text-[#1C1E26] shrink-0 ml-3">
              Paid ₹{activeOrder.totalPaid}
            </span>
          </div>
        </div>
      </div>

      {/* Quiet Demo Simulator Bar */}
      {!isLocked && !isFallback && !isStandard && (
        <div className="bg-stone-100/90 border border-dashed border-stone-300 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
            Demo Controls
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {isMatching && (
              <>
                <button
                  type="button"
                  onClick={confirmRelayMatch}
                  className="bg-[#ff5200] hover:bg-[#e54900] text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  Assign Relay
                </button>
                <button
                  type="button"
                  onClick={triggerAutoFallback}
                  className="bg-white text-amber-800 border border-amber-300 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer inline-flex items-center gap-1"
                >
                  <FiRefreshCw className="w-3 h-3" />
                  3m Timeout (₹15 Refund)
                </button>
              </>
            )}
            {isMatchedGate && (
              <>
                <button
                  type="button"
                  onClick={() => verifyGateOtp(activeOrder.id, activeOrder.gateOtp)}
                  className="bg-[#1C1E26] text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  Verify Gate OTP 1
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage("relay")}
                  className="bg-white text-[#ff5200] border border-[#ff5200]/40 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  Relay Mode
                </button>
              </>
            )}
            {isWalking && (
              <button
                type="button"
                onClick={() => verifyRoomOtp(activeOrder.id, activeOrder.roomOtp)}
                className="bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Verify Room OTP 2
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
