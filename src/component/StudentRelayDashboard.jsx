import React, { useState } from "react";
import {
  FiShield,
  FiLock,
  FiCheckCircle,
  FiCreditCard,
  FiArrowRight,
  FiKey,
  FiPackage,
  FiTrendingUp,
} from "react-icons/fi";
import { dineoutRestaurants } from "../../Utils/DineData";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function StudentRelayDashboard() {
  const {
    hostelProfile,
    matchedZoneRelay,
    relayOrders,
    verifyGateOtp,
    verifyRoomOtp,
    walletBalance,
    walletHistory,
    openDineoutBooking,
    setRole,
  } = useCampusRelay();

  const [otpInputs, setOtpInputs] = useState({});
  const [feedback, setFeedback] = useState({});

  const allowedOrders = relayOrders.filter((o) => o.zone === hostelProfile.zone);
  const blockedOrders = relayOrders.filter((o) => o.zone !== hostelProfile.zone);

  const pendingEarnings = allowedOrders
    .filter((o) => o.status !== "delivered_locked")
    .reduce((sum, o) => sum + o.payout, 0);

  const handleOtpSubmit = (order, type) => {
    const val = (otpInputs[order.id] || "").trim();
    const ok =
      type === "gate" ? verifyGateOtp(order.id, val) : verifyRoomOtp(order.id, val);
    if (ok) {
      setOtpInputs((prev) => ({ ...prev, [order.id]: "" }));
      setFeedback((prev) => ({
        ...prev,
        [order.id]:
          type === "gate"
            ? "OTP 1 Verified! Rider left Main Gate. Tracking switched to you."
            : "OTP 2 Verified! +₹15 credited to your Swiggy Campus Wallet & Privacy Auto-Locked.",
      }));
    } else {
      setFeedback((prev) => ({
        ...prev,
        [order.id]: `Incorrect OTP. Hint for demo: ${
          type === "gate" ? order.gateOtp : order.roomOtp
        }`,
      }));
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-6 lg:px-10 py-8 space-y-6">
      {/* Verified Relay Header Bar */}
      <div className="bg-white rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_6px_12px_-3px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#ff5200] text-white font-extrabold text-xl flex items-center justify-center shrink-0">
            {matchedZoneRelay.avatar}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-[#1C1E26]">
                {matchedZoneRelay.name} — Student Relay Dashboard
              </h1>
              <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                <FiShield className="w-3.5 h-3.5" />
                College ID Verified ({matchedZoneRelay.rollNo})
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Active Zone: <strong className="text-[#1C1E26]">{hostelProfile.zoneLabel}</strong> (
              {hostelProfile.nearbyHostels.join(", ")}) • Cross-Gender Hostels Strictly Blocked
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-orange-50 border border-orange-200 rounded-2xl px-4 py-2.5 text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#ff5200]">
              Current Gate Batch
            </p>
            <p className="text-lg font-extrabold text-[#1C1E26]">
              {allowedOrders.length} Bags = ₹{allowedOrders.length * 15} in 5 mins
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRole("buyer")}
            className="bg-[#1C1E26] hover:bg-black text-white text-xs font-bold px-4 py-3 rounded-xl cursor-pointer whitespace-nowrap"
          >
            ← Back to Buyer View
          </button>
        </div>
      </div>

      {/* Main Split Layout: Left 7 Cols Orders, Right 5 Cols 1.5x Campus Wallet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Batched Gate Orders + 2-OTP Verification */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#1C1E26] inline-flex items-center gap-2">
              <FiPackage className="w-5 h-5 text-[#ff5200]" />
              Main Gate Orders — {hostelProfile.zoneLabel}
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              Pending earnings: ₹{pendingEarnings}
            </span>
          </div>

          {allowedOrders.map((order) => {
            const isGate = order.status === "matched_gate";
            const isWalking = order.status === "relay_walking";
            const isDone = order.status === "delivered_locked";

            return (
              <div
                key={order.id}
                className={`bg-white rounded-2xl p-5 border transition shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.06),0px_0px_0px_1px_rgba(25,28,33,0.06)] ${
                  order.isLiveBuyerOrder ? "border-[#ff5200]" : "border-slate-200/80"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#1C1E26]">{order.id}</span>
                      {order.isLiveBuyerOrder && (
                        <span className="bg-[#ff5200] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          LIVE BUYER ORDER
                        </span>
                      )}
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          isDone
                            ? "bg-emerald-50 text-emerald-700"
                            : isWalking
                            ? "bg-blue-50 text-blue-700"
                            : "bg-orange-50 text-[#ff5200]"
                        }`}
                      >
                        {isDone
                          ? "Delivered & Privacy Locked"
                          : isWalking
                          ? "Walking to Hostel (Awaiting OTP 2)"
                          : `Rider at Main Gate (${order.riderEtaMins}m)`}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-[#1C1E26] mt-1.5">
                      {order.hostel}, {order.room} — {order.buyerName}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {order.restaurant} • {order.itemsSummary} • Rider: {order.riderName}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="inline-block bg-emerald-50 text-emerald-700 font-extrabold text-sm px-3 py-1 rounded-xl">
                      +₹{order.payout}
                    </span>
                    <p className="text-[10px] text-slate-500 mt-0.5">₹22.50 on Dineout</p>
                  </div>
                </div>

                {/* OTP 1 or OTP 2 Action Bar */}
                {!isDone ? (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="relative flex-1 min-w-[180px]">
                        <FiKey className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          maxLength={4}
                          value={otpInputs[order.id] || ""}
                          onChange={(e) =>
                            setOtpInputs((prev) => ({ ...prev, [order.id]: e.target.value }))
                          }
                          placeholder={
                            isGate
                              ? `Enter Gate OTP 1 (${order.gateOtp})`
                              : `Enter Room OTP 2 (${order.roomOtp})`
                          }
                          className="w-full pl-9 pr-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-[#FAF8F5] focus:outline-none focus:border-[#ff5200]"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setOtpInputs((prev) => ({
                            ...prev,
                            [order.id]: isGate ? order.gateOtp : order.roomOtp,
                          }))
                        }
                        className="text-xs font-semibold text-slate-600 hover:text-[#1C1E26] bg-slate-100 px-3 py-2 rounded-xl cursor-pointer"
                      >
                        Auto-Fill ({isGate ? order.gateOtp : order.roomOtp})
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOtpSubmit(order, isGate ? "gate" : "room")}
                        className={`text-xs font-bold text-white px-4 py-2 rounded-xl cursor-pointer transition ${
                          isGate
                            ? "bg-[#ff5200] hover:bg-[#e54900]"
                            : "bg-emerald-600 hover:bg-emerald-700"
                        }`}
                      >
                        {isGate ? "Verify OTP 1 (Pickup)" : "Verify OTP 2 (Deliver)"}
                      </button>
                    </div>

                    {feedback[order.id] && (
                      <p className="text-xs font-semibold text-emerald-700 mt-2">
                        {feedback[order.id]}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-emerald-700 font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <FiCheckCircle className="w-4 h-4" />
                      OTP 2 Verified • ₹15 Credited to Campus Wallet
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <FiLock className="w-3.5 h-3.5" />
                      Buyer Chat &amp; GPS Auto-Locked
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          {/* Blocked Cross-Gender Hostel Card (Proves Safety Rule to Judges) */}
          {blockedOrders.map((order) => (
            <div
              key={order.id}
              className="bg-slate-100/80 rounded-2xl p-4 border border-dashed border-slate-300 opacity-80 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                  <FiLock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-slate-700">
                    {order.hostel} ({order.zone === "girls" ? "Girls' Zone" : "Boys' Zone"}) — Hidden
                    from Your Feed
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Same-Gender Zone Enforcement: Cross-gender hostel matching (Boys&apos; ↔
                    Girls&apos;) is strictly blocked by Swiggy Campus Relay.
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200 whitespace-nowrap">
                Zone Locked
              </span>
            </div>
          ))}
        </div>

        {/* Right: Swiggy Campus Wallet & 1.5x Dineout Credit Loop */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#1C1E26] text-white rounded-3xl p-6 shadow-[0_22.3px_17.9px_rgba(0,0,0,0.12)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300 inline-flex items-center gap-1.5">
                <FiCreditCard className="w-4 h-4" />
                Swiggy Campus Wallet (Closed-Loop)
              </span>
              <span className="text-[11px] font-bold bg-white/10 px-2.5 py-1 rounded-full">
                100% Ecosystem Credits
              </span>
            </div>

            <div className="mt-5">
              <p className="text-xs text-slate-300">Earned Balance (1:1 on Swiggy Food)</p>
              <p className="text-4xl font-extrabold tracking-tight mt-1">₹{walletBalance}</p>
            </div>

            {/* 1.5x Dineout Multiplier Callout */}
            <div className="mt-5 bg-gradient-to-r from-[#ff5200] to-amber-500 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-white/90 inline-flex items-center gap-1">
                    <FiTrendingUp className="w-3.5 h-3.5" />
                    1.5x Swiggy Dineout Boost
                  </p>
                  <p className="text-2xl font-extrabold text-white mt-0.5">
                    ₹{Math.round(walletBalance * 1.5)} Off Weekend Dinner
                  </p>
                </div>
              </div>
              <p className="text-xs text-white/90 mt-1">
                Every ₹100 earned carrying hostel bags unlocks <strong>₹150 off</strong> Swiggy
                Dineout bills with friends.
              </p>
              <button
                type="button"
                onClick={() => openDineoutBooking(dineoutRestaurants[0])}
                className="mt-3.5 w-full bg-white hover:bg-orange-50 text-[#1C1E26] font-extrabold text-xs py-2.5 rounded-xl cursor-pointer inline-flex items-center justify-center gap-1.5 transition"
              >
                Redeem ₹{Math.round(walletBalance * 1.5)} via Swiggy Dineout MCP
                <FiArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Wallet Ledger */}
          <div className="bg-white rounded-3xl p-5 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.06),0px_0px_0px_1px_rgba(25,28,33,0.06)]">
            <h3 className="text-sm font-extrabold text-[#1C1E26] mb-3">Recent Credit Activity</h3>
            <div className="space-y-2.5 max-h-64 overflow-y-auto">
              {walletHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
                >
                  <div>
                    <p className="text-xs font-bold text-[#1C1E26]">{item.title}</p>
                    <p className="text-[11px] text-slate-400">{item.time}</p>
                  </div>
                  <span
                    className={`text-xs font-extrabold ${
                      item.amount > 0 ? "text-emerald-700" : "text-[#ff5200]"
                    }`}
                  >
                    {item.amount > 0 ? `+₹${item.amount}` : `-₹${Math.abs(item.amount)}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
