import React, { useState } from "react";
import {
  FiArrowLeft,
  FiClock,
  FiShield,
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
    { from: "relay", text: "Picked up your sealed order at Main Gate! Heading up to your hostel now." },
  ]);
  const [draftMsg, setDraftMsg] = useState("");
  const [callToast, setCallToast] = useState(false);

  if (!activeOrder) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-16 text-center">
        <div className="bg-white rounded-3xl p-10 shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_12px_24px_-12px_rgba(0,0,0,0.08)]">
          <h1 className="text-2xl font-extrabold text-[#1C1E26]">No Active Order</h1>
          <p className="text-sm text-slate-500 mt-2">
            Place a late-night campus order to track live Delivery Agent &amp; Student Relay status.
          </p>
          <button
            type="button"
            onClick={() => setActivePage("home")}
            className="mt-6 bg-[#ff5200] hover:bg-[#e54900] text-white text-sm font-bold px-6 py-3 rounded-xl cursor-pointer"
          >
            Browse Campus Restaurants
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

  // Dynamic ETA & Progress Bar
  const etaInfo = {
    matching: { time: "22 mins", sub: "Rider 18 mins to Main Gate • Matching Relay (4 mins walk)" },
    fallback_refunded: { time: "5 mins", sub: "Swiggy Rider arriving at Main Gate • Please head down" },
    matched_gate: { time: "6 mins", sub: "Rider at Gate in 2 mins • Relay walk 4 mins to room" },
    relay_walking: { time: "4 mins", sub: `${activeOrder.relay.name} is walking to ${activeOrder.hostel}, ${activeOrder.room}` },
    delivered_locked: { time: "Delivered", sub: `Handed over at ${activeOrder.hostel}, ${activeOrder.room}` },
    standard_gate: { time: "18 mins", sub: "Standard delivery to Main Gate" },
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
    <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      {/* Top Back Navigation */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActivePage("home")}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#1C1E26] hover:text-[#ff5200] cursor-pointer transition"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back to Swiggy Home
        </button>
        <span className="text-xs font-semibold text-slate-500">
          Order #{activeOrder.id} • Placed at {activeOrder.placedAt}
        </span>
      </div>

      {/* Main Hero Tracking Card (Clean, Single Current Stage) */}
      <div className="bg-white rounded-3xl overflow-hidden shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_6px_12px_-3px_rgba(0,0,0,0.06),0px_18px_32px_-8px_rgba(0,0,0,0.06)]">
        {/* ETA Header */}
        <div
          className={`px-6 sm:px-8 py-6 text-white flex flex-wrap items-center justify-between gap-4 ${
            isLocked
              ? "bg-emerald-700"
              : isFallback
              ? "bg-amber-600"
              : "bg-[#1C1E26]"
          }`}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/75">
              {activeOrder.restaurant} → {activeOrder.hostel}, {activeOrder.room}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1 flex items-center gap-2.5">
              <FiClock className="w-6 h-6 text-[#ff5200]" />
              {etaInfo.time}
            </h1>
            <p className="text-xs sm:text-sm text-white/85 mt-1">{etaInfo.sub}</p>
          </div>

          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 bg-white/15 border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {isMatching && "Relay: Searching"}
              {isFallback && "Relay: Auto-Refunded (₹15)"}
              {isMatchedGate && "Relay: Assigned"}
              {isWalking && "Relay: On the Way"}
              {isLocked && "Delivered & Locked"}
              {isStandard && "Main Gate Drop"}
            </span>
          </div>
        </div>

        {/* Minimal 4-Step Progress Strip (Visual Only — No Wall of Text) */}
        <div className="px-6 sm:px-8 py-4 bg-[#FAF8F5] border-b border-slate-200/80">
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { step: 1, label: "Order Placed" },
              { step: 2, label: isFallback ? "Main Gate" : "Main Gate (OTP 1)" },
              { step: 3, label: isFallback ? "Pickup" : "Relay Walking" },
              { step: 4, label: "Delivered (OTP 2)" },
            ].map((item) => {
              const active = progressIndex >= item.step;
              return (
                <div key={item.step} className="space-y-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all ${
                      active ? "bg-[#ff5200]" : "bg-slate-200"
                    }`}
                  />
                  <p
                    className={`text-[11px] font-bold ${
                      active ? "text-[#1C1E26]" : "text-slate-400"
                    }`}
                  >
                    {item.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Body: Two Clear Cards — (1) Delivery Agent, (2) Student Relay Status */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Card 1: Swiggy Delivery Agent */}
            <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-slate-200/80">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
                  <FiTruck className="w-3.5 h-3.5 text-[#ff5200]" />
                  Swiggy Delivery Agent
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    isWalking || isLocked
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-orange-50 text-[#ff5200]"
                  }`}
                >
                  {isWalking || isLocked ? "Handed Off ✓" : "En Route to Gate"}
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#1C1E26] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                  SK
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-[#1C1E26]">
                    {activeOrder.riderName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    4.8★ Partner • Tamper-Evident Sealed Bag
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 mt-3 pt-3 border-t border-slate-200/70">
                {isWalking || isLocked
                  ? "Verified OTP 1 at Main Gate and departed immediately (zero gate wait)."
                  : isMatchedGate
                  ? `Arriving at Main Gate in 2 mins. Gate OTP 1: ${activeOrder.gateOtp}`
                  : "Bringing your order from restaurant to College Main Gate."}
              </p>
            </div>

            {/* Card 2: Student Relay Status (Strictly Accurate to Current State!) */}
            <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-slate-200/80">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
                  <FiShield className="w-3.5 h-3.5 text-emerald-600" />
                  Room-Door Student Relay
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    isMatching
                      ? "bg-amber-50 text-amber-700"
                      : isFallback
                      ? "bg-red-50 text-red-700"
                      : isStandard
                      ? "bg-slate-200 text-slate-600"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {isMatching && "Not Assigned Yet"}
                  {isFallback && "Unmatched • Refunded"}
                  {isStandard && "Not Opted"}
                  {(isMatchedGate || isWalking || isLocked) && "Assigned • Verified"}
                </span>
              </div>

              {/* State A: Still Searching — DO NOT show a student's name yet! */}
              {isMatching && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 animate-pulse">
                      <FiUserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-[#1C1E26]">
                        Finding a nearby verified student...
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Same-Gender Zone: {activeOrder.zoneLabel}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 pt-2 border-t border-slate-200/70">
                    If no Relay accepts within <strong>3 minutes</strong>, your ₹15 auto-refunds
                    instantly with an early heads-up.
                  </p>
                </div>
              )}

              {/* State B: 3-Min Auto-Fallback */}
              {isFallback && (
                <div className="space-y-2">
                  <div className="flex items-start gap-2.5 text-amber-800">
                    <FiAlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-extrabold text-sm">
                        No Relay Available — ₹15 Refunded
                      </h3>
                      <p className="text-xs text-amber-700 mt-0.5">
                        Your ₹15 Relay fee was refunded automatically. Please collect directly from{" "}
                        {activeOrder.riderName} at the Main Gate in 5 mins.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* State C: Standard Gate Delivery */}
              {isStandard && (
                <p className="text-xs text-slate-600">
                  You chose standard Main Gate pickup. Meet {activeOrder.riderName} at the Main Gate
                  when the ETA reaches 0.
                </p>
              )}

              {/* State D: Relay Actually Assigned (matched_gate / relay_walking / delivered_locked) */}
              {(isMatchedGate || isWalking || isLocked) && (
                <div>
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-[#ff5200] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                      {activeOrder.relay.avatar}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-[#1C1E26]">
                        {activeOrder.relay.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Verified • {activeOrder.relay.hostel} • {activeOrder.relay.rating}★ (
                        {activeOrder.relay.completedDrops} drops)
                      </p>
                    </div>
                  </div>

                  {/* Masked Call & Chat (Unlocked once Relay is walking; Auto-Locked after OTP 2) */}
                  <div className="grid grid-cols-2 gap-2 mt-3.5">
                    <button
                      type="button"
                      disabled={!isWalking}
                      onClick={() => {
                        setCallToast(true);
                        setTimeout(() => setCallToast(false), 3000);
                      }}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold border bg-white hover:bg-slate-50 border-slate-200 text-[#1C1E26] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <FiPhone className="w-3.5 h-3.5 text-[#ff5200]" />
                      Masked Call
                    </button>
                    <button
                      type="button"
                      disabled={!isWalking}
                      onClick={() => setChatOpen(!chatOpen)}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold border bg-white hover:bg-slate-50 border-slate-200 text-[#1C1E26] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <FiMessageSquare className="w-3.5 h-3.5 text-[#ff5200]" />
                      In-App Chat
                    </button>
                  </div>

                  {callToast && isWalking && (
                    <p className="mt-2 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg">
                      Swiggy Masked Call active ({activeOrder.relay.maskedPhone}).
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Contextual Live Panel — ONLY shows what's active right now */}
          {isWalking && (
            <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#ff5200] uppercase tracking-wider">
                    Live Handoff Active • OTP 1 Completed
                  </p>
                  <h3 className="text-base font-extrabold text-[#1C1E26] mt-0.5">
                    {activeOrder.relay.name} is on the way to {activeOrder.hostel},{" "}
                    {activeOrder.room}
                  </h3>
                </div>
                <div className="bg-white border-2 border-[#ff5200] rounded-2xl px-4 py-2 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Share Room OTP 2
                  </p>
                  <p className="text-xl font-extrabold tracking-widest text-[#ff5200]">
                    {activeOrder.roomOtp}
                  </p>
                </div>
              </div>

              {/* Animated Live Walking Dot */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-2">
                  <span className="inline-flex items-center gap-1">
                    <FiMapPin className="w-3.5 h-3.5 text-[#ff5200]" />
                    Main Gate
                  </span>
                  <span className="text-[11px] text-slate-500">Live Walking Pin • ETA 4 mins</span>
                  <span className="inline-flex items-center gap-1">
                    <FiMapPin className="w-3.5 h-3.5 text-emerald-600" />
                    {activeOrder.room}
                  </span>
                </div>
                <div className="relative h-2.5 bg-orange-200/70 rounded-full">
                  <div className="h-full w-2/3 bg-[#ff5200] rounded-full" />
                  <div className="absolute top-1/2 -translate-y-1/2 left-[66%] -translate-x-1/2 flex items-center justify-center">
                    <span className="w-6 h-6 rounded-full bg-[#ff5200]/30 animate-walk-pulse absolute" />
                    <span className="w-3.5 h-3.5 rounded-full bg-[#ff5200] border-2 border-white shadow relative" />
                  </div>
                </div>
              </div>

              {/* Masked In-App Chat Drawer */}
              {chatOpen && (
                <div className="bg-white rounded-xl border border-slate-200 p-3">
                  <div className="space-y-1.5 max-h-28 overflow-y-auto mb-2">
                    {chatMessages.map((m, idx) => (
                      <div
                        key={idx}
                        className={`text-xs px-3 py-1.5 rounded-lg max-w-[85%] ${
                          m.from === "buyer"
                            ? "ml-auto bg-[#ff5200] text-white"
                            : "bg-slate-100 text-[#1C1E26]"
                        }`}
                      >
                        {m.text}
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleSendChat} className="flex gap-2">
                    <input
                      value={draftMsg}
                      onChange={(e) => setDraftMsg(e.target.value)}
                      placeholder="Send message to Relay (phone numbers masked)..."
                      className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#ff5200]"
                    />
                    <button
                      type="submit"
                      className="bg-[#1C1E26] text-white px-3 py-2 rounded-lg cursor-pointer"
                    >
                      <FiSend className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* Privacy Auto-Lock Confirmation (Only after OTP 2 Delivered) */}
          {isLocked && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <FiCheckCircle className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-extrabold text-sm text-emerald-900 inline-flex items-center gap-1.5">
                    Delivered via OTP 2 • Privacy Auto-Lock Active
                    <FiLock className="w-3.5 h-3.5" />
                  </h3>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Live walking location and masked call/chat are permanently disabled.{" "}
                    {activeOrder.relay.name} received ₹15 in their Swiggy Campus Wallet.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveOrder(null);
                  setActivePage("home");
                }}
                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
              >
                Order Again
              </button>
            </div>
          )}

          {/* Order Summary Strip */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              <strong className="text-[#1C1E26]">Items:</strong> {activeOrder.itemsSummary}
            </span>
            <span>
              <strong className="text-[#1C1E26]">Total Paid:</strong> ₹{activeOrder.totalPaid}
              {activeOrder.relayFeeRefunded ? " (₹15 Relay Refunded)" : ""}
            </span>
          </div>
        </div>
      </div>

      {/* Subtle Bottom Prototype Simulator Bar (Cleanly separated from real Swiggy UI) */}
      {!isLocked && !isFallback && !isStandard && (
        <div className="bg-slate-100/90 border border-dashed border-slate-300 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Demo Controls (Advance Live State)
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {isMatching && (
              <>
                <button
                  type="button"
                  onClick={confirmRelayMatch}
                  className="bg-[#ff5200] hover:bg-[#e54900] text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                >
                  <FiUserCheck className="w-3.5 h-3.5" />
                  Assign Verified Relay ({activeOrder.relay.name})
                </button>
                <button
                  type="button"
                  onClick={triggerAutoFallback}
                  className="bg-white hover:bg-amber-50 text-amber-800 border border-amber-300 text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                >
                  <FiRefreshCw className="w-3.5 h-3.5" />
                  Simulate 3-Min Timeout (₹15 Refund)
                </button>
              </>
            )}
            {isMatchedGate && (
              <>
                <button
                  type="button"
                  onClick={() => verifyGateOtp(activeOrder.id, activeOrder.gateOtp)}
                  className="bg-[#1C1E26] hover:bg-black text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer whitespace-nowrap inline-flex items-center justify-center"
                >
                  Simulate OTP 1 at Gate ({activeOrder.gateOtp})
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage("relay")}
                  className="bg-white hover:bg-orange-50 text-[#ff5200] border border-[#ff5200]/40 text-xs font-bold px-4 py-2 rounded-xl cursor-pointer whitespace-nowrap inline-flex items-center justify-center"
                >
                  Open Student Relay View
                </button>
              </>
            )}
            {isWalking && (
              <>
                <button
                  type="button"
                  onClick={() => verifyRoomOtp(activeOrder.id, activeOrder.roomOtp)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer whitespace-nowrap inline-flex items-center justify-center"
                >
                  Simulate OTP 2 at Room Door ({activeOrder.roomOtp})
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage("relay")}
                  className="bg-white hover:bg-orange-50 text-[#ff5200] border border-[#ff5200]/40 text-xs font-bold px-4 py-2 rounded-xl cursor-pointer whitespace-nowrap inline-flex items-center justify-center"
                >
                  Open Student Relay View
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
