import React, { useState } from "react";
import {
  FiShield,
  FiPhone,
  FiMessageSquare,
  FiLock,
  FiCheckCircle,
  FiMapPin,
  FiRefreshCw,
  FiUserCheck,
  FiArrowRight,
  FiSend,
} from "react-icons/fi";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function LiveOrderTracker() {
  const {
    activeOrder,
    setActiveOrder,
    confirmRelayMatch,
    triggerAutoFallback,
    verifyGateOtp,
    verifyRoomOtp,
    setRole,
  } = useCampusRelay();

  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { from: "relay", text: "Collected sealed bag at Main Gate! Heading to Hostel B now." },
  ]);
  const [draftMsg, setDraftMsg] = useState("");
  const [callToast, setCallToast] = useState(false);

  if (!activeOrder) return null;

  const isLocked = activeOrder.status === "delivered_locked";
  const isWalking = activeOrder.status === "relay_walking";
  const isMatchedGate = activeOrder.status === "matched_gate";
  const isMatching = activeOrder.status === "matching";
  const isFallback = activeOrder.status === "fallback_refunded";

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!draftMsg.trim() || isLocked) return;
    setChatMessages((prev) => [...prev, { from: "buyer", text: draftMsg.trim() }]);
    setDraftMsg("");
  };

  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-10 pt-6">
      <div className="bg-white rounded-3xl overflow-hidden border border-orange-200/80 shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_6px_12px_-3px_rgba(0,0,0,0.08),0px_18px_32px_-8px_rgba(0,0,0,0.08)]">
        {/* Top Live Status Banner */}
        <div
          className={`px-6 py-4 flex flex-wrap items-center justify-between gap-3 ${
            isLocked
              ? "bg-emerald-700 text-white"
              : isFallback
              ? "bg-amber-600 text-white"
              : "bg-[#1C1E26] text-white"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold text-white/75">
                Live Campus Relay Order • {activeOrder.id} • {activeOrder.restaurant}
              </p>
              <h3 className="text-base sm:text-lg font-extrabold">
                {isMatching && "Matching a verified Student Relay (5 mins before rider arrives)..."}
                {isFallback && "3-Min Auto-Fallback Triggered — ₹15 Refunded Instantly"}
                {isMatchedGate &&
                  `Swiggy Rider arriving at Main Gate • ${activeOrder.relay.name} waiting for OTP 1`}
                {isWalking &&
                  `OTP 1 Verified! ${activeOrder.relay.name} is walking to ${activeOrder.hostel}, ${activeOrder.room}`}
                {isLocked &&
                  `Delivered at ${activeOrder.room} via OTP 2 — Privacy Auto-Lock Active`}
                {activeOrder.status === "standard_gate" &&
                  "Standard Delivery — Collect at Main Gate"}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(isMatchedGate || isWalking) && (
              <button
                type="button"
                onClick={() => setRole("relay")}
                className="bg-[#ff5200] hover:bg-[#e54900] text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer inline-flex items-center gap-1.5"
              >
                Open Student Relay View <FiArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveOrder(null)}
              className="bg-white/15 hover:bg-white/25 text-white text-xs font-semibold px-3 py-2 rounded-xl cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>

        {/* Body Grid */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 7 Cols: Live 2-OTP Timeline + Animated Campus Walking Pin */}
          <div className="lg:col-span-7 space-y-5">
            {/* Matching State Controls (Demo both Match + 3-Min Auto-Fallback) */}
            {isMatching && (
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
                <p className="text-sm font-bold text-[#1C1E26]">
                  5-Min Pre-Arrival Same-Gender Match ({activeOrder.zoneLabel})
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Searching verified students in {activeOrder.hostel} &amp; nearby same-gender
                  hostels. If unmatched in 3 minutes, ₹15 auto-refunds with early gate-walk alert.
                </p>
                <div className="flex flex-wrap gap-3 mt-4">
                  <button
                    type="button"
                    onClick={confirmRelayMatch}
                    className="bg-[#ff5200] hover:bg-[#e54900] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <FiUserCheck className="w-4 h-4" />
                    Match Verified Relay ({activeOrder.relay.name})
                  </button>
                  <button
                    type="button"
                    onClick={triggerAutoFallback}
                    className="bg-white hover:bg-amber-50 text-amber-800 border border-amber-300 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <FiRefreshCw className="w-3.5 h-3.5" />
                    Simulate 3-Min Auto-Fallback (₹15 Refund)
                  </button>
                </div>
              </div>
            )}

            {/* 3-Min Auto-Fallback Confirmation */}
            {isFallback && (
              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4">
                <p className="text-sm font-extrabold text-amber-900">
                  ₹15 Auto-Refunded to Original Payment Mode
                </p>
                <p className="text-xs text-amber-800 mt-1">
                  No Student Relay accepted within 3 minutes. You received an early heads-up (5 mins
                  before rider arrival) to walk to the Main Gate. Worst case = today&apos;s normal
                  Swiggy experience (zero failed orders).
                </p>
              </div>
            )}

            {/* 3-Step Live Status Bar */}
            {!isFallback && activeOrder.status !== "standard_gate" && (
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isWalking || isLocked
                        ? "bg-emerald-600 text-white"
                        : "bg-[#ff5200] text-white"
                    }`}
                  >
                    1
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[#1C1E26]">
                      OTP 1 (Main Gate Handoff): Swiggy Rider → {activeOrder.relay.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {isWalking || isLocked
                        ? `Verified! Tamper-evident sealed bag handed over; rider departed immediately.`
                        : `Gate OTP: ${activeOrder.gateOtp} — Rider leaves the instant Relay verifies OTP 1.`}
                    </p>
                    {isMatchedGate && (
                      <button
                        type="button"
                        onClick={() => verifyGateOtp(activeOrder.id, activeOrder.gateOtp)}
                        className="mt-2 bg-[#1C1E26] hover:bg-black text-white text-xs font-bold px-3.5 py-1.5 rounded-lg cursor-pointer"
                      >
                        Simulate OTP 1 Verified at Gate ({activeOrder.gateOtp}) →
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isLocked
                        ? "bg-emerald-600 text-white"
                        : isWalking
                        ? "bg-[#ff5200] text-white"
                        : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    2
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[#1C1E26]">
                      On the way to {activeOrder.hostel} (ETA: {activeOrder.relay.etaToRoomMins}{" "}
                      mins)
                    </p>
                    <p className="text-xs text-slate-500">
                      Tracking automatically switched from Swiggy Rider to Student Relay.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isLocked ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    3
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[#1C1E26]">
                      OTP 2 (Room Door Handoff at {activeOrder.room})
                    </p>
                    {isWalking && (
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-2 bg-orange-50 border border-[#ff5200]/40 text-[#ff5200] font-extrabold text-sm px-3.5 py-1.5 rounded-xl">
                          Share Room OTP: {activeOrder.roomOtp}
                        </span>
                        <button
                          type="button"
                          onClick={() => verifyRoomOtp(activeOrder.id, activeOrder.roomOtp)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer"
                        >
                          Confirm OTP 2 at Room Door →
                        </button>
                      </div>
                    )}
                    {isLocked && (
                      <p className="text-xs text-emerald-700 font-semibold mt-0.5">
                        OTP 2 Verified! ₹15 credited to {activeOrder.relay.name}&apos;s Swiggy
                        Campus Wallet.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Animated Live Walking Dot (Main Gate -> Hostel Block) */}
            {(isWalking || isLocked) && (
              <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-slate-200">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-3">
                  <span className="inline-flex items-center gap-1">
                    <FiMapPin className="w-3.5 h-3.5 text-[#ff5200]" />
                    Main Gate (OTP 1)
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {isLocked
                      ? "Live GPS Pin Turned Off (Privacy Lock)"
                      : "Live Walking Pin • 320m Campus Path"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FiMapPin className="w-3.5 h-3.5 text-emerald-600" />
                    {activeOrder.hostel}, {activeOrder.room}
                  </span>
                </div>
                <div className="relative h-2.5 bg-slate-200 rounded-full overflow-visible">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isLocked ? "w-full bg-emerald-600" : "w-2/3 bg-[#ff5200]"
                    }`}
                  />
                  {!isLocked && (
                    <div
                      className="absolute top-1/2 -translate-y-1/2 left-[66%] -translate-x-1/2 flex items-center justify-center"
                      title="Live Walking Pin"
                    >
                      <span className="w-6 h-6 rounded-full bg-[#ff5200]/30 animate-walk-pulse absolute" />
                      <span className="w-3.5 h-3.5 rounded-full bg-[#ff5200] border-2 border-white shadow relative" />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right 5 Cols: Relay Identity Card, Masked Call/Chat & Privacy Auto-Lock */}
          <div className="lg:col-span-5">
            <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-slate-200 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {isWalking || isLocked ? "Your Verified Student Relay" : "Assigned Relay"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    <FiShield className="w-3 h-3" />
                    College ID Verified
                  </span>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[#ff5200] text-white font-extrabold text-base flex items-center justify-center shrink-0">
                    {activeOrder.relay.avatar}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base text-[#1C1E26]">
                      {activeOrder.relay.name}
                    </h4>
                    <p className="text-xs text-slate-600">
                      Verified • {activeOrder.relay.hostel} • {activeOrder.relay.rating}★ Relay (
                      {activeOrder.relay.completedDrops} drops)
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Same-Gender Zone: {activeOrder.zoneLabel}
                    </p>
                  </div>
                </div>

                {/* Masked In-App Call / Chat Buttons */}
                <div className="grid grid-cols-2 gap-2.5 mt-4">
                  <button
                    type="button"
                    disabled={isLocked || isFallback || isMatching}
                    onClick={() => {
                      setCallToast(true);
                      setTimeout(() => setCallToast(false), 3000);
                    }}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-white hover:bg-slate-50 border-slate-200 text-[#1C1E26]"
                  >
                    <FiPhone className="w-3.5 h-3.5 text-[#ff5200]" />
                    Masked Call
                  </button>
                  <button
                    type="button"
                    disabled={isLocked || isFallback || isMatching}
                    onClick={() => setChatOpen(!chatOpen)}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-white hover:bg-slate-50 border-slate-200 text-[#1C1E26]"
                  >
                    <FiMessageSquare className="w-3.5 h-3.5 text-[#ff5200]" />
                    In-App Chat
                  </button>
                </div>

                {callToast && !isLocked && (
                  <p className="mt-2 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg">
                    Connecting via Swiggy Masked Number ({activeOrder.relay.maskedPhone}) — real
                    phone numbers hidden.
                  </p>
                )}

                {chatOpen && !isLocked && (
                  <div className="mt-3 bg-white rounded-xl border border-slate-200 p-3">
                    <div className="space-y-1.5 max-h-28 overflow-y-auto mb-2">
                      {chatMessages.map((m, idx) => (
                        <div
                          key={idx}
                          className={`text-xs px-2.5 py-1.5 rounded-lg max-w-[88%] ${
                            m.from === "buyer"
                              ? "ml-auto bg-[#ff5200] text-white"
                              : "bg-slate-100 text-[#1C1E26]"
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
                        placeholder="Message Relay (numbers masked)..."
                        className="flex-1 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-[#ff5200]"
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

              {/* Privacy Auto-Lock Notice */}
              <div
                className={`mt-4 rounded-xl p-3 text-xs flex items-start gap-2.5 ${
                  isLocked
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                    : "bg-white border border-slate-200 text-slate-600"
                }`}
              >
                {isLocked ? (
                  <FiCheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <FiLock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold">
                    {isLocked ? "Privacy Auto-Lock Activated" : "Privacy Auto-Lock Enabled"}
                  </p>
                  <p className="text-[11px] mt-0.5">
                    {isLocked
                      ? "Live walking pin, masked call, and chat are now permanently turned off for this order."
                      : "The instant OTP 2 (Room OTP) is entered at your door, live location & chat/call turn off automatically."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
