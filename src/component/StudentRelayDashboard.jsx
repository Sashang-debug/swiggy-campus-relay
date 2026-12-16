import React, { useState } from "react";
import {
  FiShield,
  FiLock,
  FiCheckCircle,
  FiKey,
  FiClock,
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
  } = useCampusRelay();

  const [otpInputs, setOtpInputs] = useState({});
  const [feedback, setFeedback] = useState({});
  const [filterTab, setFilterTab] = useState("all");

  const allowedOrders = relayOrders.filter((o) => o.zone === hostelProfile.zone);
  const blockedOrders = relayOrders.filter((o) => o.zone !== hostelProfile.zone);

  const visibleOrders = allowedOrders.filter((o) => {
    if (filterTab === "gate") return o.status === "matched_gate";
    if (filterTab === "walking") return o.status === "relay_walking";
    if (filterTab === "done") return o.status === "delivered_locked";
    return true;
  });

  const activeBags = allowedOrders.filter((o) => o.status !== "delivered_locked");
  const pendingEarnings = activeBags.reduce((sum, o) => sum + o.payout, 0);
  const dineoutValue = Math.round(walletBalance * 1.5);

  const handleOtpSubmit = (order, type) => {
    const val = (otpInputs[order.id] || "").trim();
    const ok =
      type === "gate" ? verifyGateOtp(order.id, val) : verifyRoomOtp(order.id, val);
    if (ok) {
      setOtpInputs((prev) => ({ ...prev, [order.id]: "" }));
      setFeedback((prev) => ({
        ...prev,
        [order.id]: {
          tone: "success",
          text:
            type === "gate"
              ? "OTP 1 verified. Rider departed Main Gate; buyer tracking switched to you."
              : "OTP 2 verified. +₹15 added to Campus Wallet & privacy auto-locked.",
        },
      }));
    } else {
      setFeedback((prev) => ({
        ...prev,
        [order.id]: {
          tone: "error",
          text: `Incorrect OTP. Demo code: ${type === "gate" ? order.gateOtp : order.roomOtp}`,
        },
      }));
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-6 lg:px-10 pt-8 pb-24 space-y-8">
      {/* Open Editorial Header — Warm Paper Canvas, Zero Box Clutter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-stone-200/80">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#ff5200] text-white font-extrabold text-base flex items-center justify-center shrink-0 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.12)]">
            {matchedZoneRelay.avatar}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-[#1C1E26]">
                {matchedZoneRelay.name}
              </h1>
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-xs font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap">
                <FiShield className="w-3.5 h-3.5" />
                Verified ID · {matchedZoneRelay.rollNo}
              </span>
            </div>
            <p className="text-sm text-stone-600 mt-1">
              <strong className="font-semibold text-[#1C1E26]">{hostelProfile.zoneLabel}</strong>{" "}
              ({hostelProfile.nearbyHostels.join(", ")}) · Same-gender safety matching active
            </p>
          </div>
        </div>

        {/* Unified Quiet Metrics Strip (Beautiful sm shadow) */}
        <div className="inline-flex items-center bg-white rounded-2xl px-2 py-2 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.08),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.07)] divide-x divide-stone-200/80 self-start lg:self-auto">
          <div className="px-4 py-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
              Gate Batch
            </p>
            <p className="text-base font-extrabold text-[#1C1E26] whitespace-nowrap">
              {activeBags.length} {activeBags.length === 1 ? "Bag" : "Bags"}
            </p>
          </div>
          <div className="px-4 py-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
              Est. Walk
            </p>
            <p className="text-base font-extrabold text-[#1C1E26] whitespace-nowrap">5 mins</p>
          </div>
          <div className="px-4 py-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
              Batch Payout
            </p>
            <p className="text-base font-extrabold text-[#ff5200] whitespace-nowrap">
              ₹{pendingEarnings}
            </p>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Cols: Master Pickup Queue Container */}
        <section className="lg:col-span-7 bg-white rounded-3xl overflow-hidden shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_1px_1px_-0.5px_rgba(0,0,0,0.06),0px_3px_3px_-1.5px_rgba(0,0,0,0.06),0px_6px_6px_-3px_rgba(0,0,0,0.06),0px_12px_12px_-6px_rgba(0,0,0,0.06)]">
          {/* Queue Header + Clean Filter Tabs */}
          <div className="px-6 py-5 border-b border-stone-100 flex flex-wrap items-center justify-between gap-3 bg-[#FFFDFB]">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-[#1C1E26]">
                Main Gate Pickup Queue
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Verify OTP 1 at Main Gate to release rider, then OTP 2 at room door
              </p>
            </div>

            <div className="inline-flex items-center bg-stone-100 p-1 rounded-xl text-xs font-semibold">
              {[
                { id: "all", label: `All (${allowedOrders.length})` },
                { id: "gate", label: "At Gate" },
                { id: "walking", label: "Walking" },
                { id: "done", label: "Done" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                    filterTab === tab.id
                      ? "bg-white text-[#1C1E26] shadow-[0px_1px_2px_rgba(0,0,0,0.08)]"
                      : "text-stone-500 hover:text-[#1C1E26]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Divided Order Rows (No Card-in-Card Repetition) */}
          <div className="divide-y divide-stone-100">
            {visibleOrders.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-stone-500">
                No orders in this status right now.
              </div>
            ) : (
              visibleOrders.map((order) => {
                const isGate = order.status === "matched_gate";
                const isWalking = order.status === "relay_walking";
                const isDone = order.status === "delivered_locked";
                const demoCode = isGate ? order.gateOtp : order.roomOtp;

                return (
                  <div
                    key={order.id}
                    className={`px-6 py-5 transition ${
                      order.isLiveBuyerOrder ? "bg-orange-50/35" : "bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-stone-400 font-mono">
                            {order.id}
                          </span>
                          {order.isLiveBuyerOrder && (
                            <span className="bg-[#ff5200] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                              Live Order
                            </span>
                          )}
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                              isDone
                                ? "bg-emerald-50 text-emerald-700"
                                : isWalking
                                ? "bg-amber-50 text-amber-800"
                                : "bg-orange-50 text-[#ff5200]"
                            }`}
                          >
                            <FiClock className="w-3 h-3" />
                            {isDone
                              ? "Delivered"
                              : isWalking
                              ? "Walking to Room"
                              : `Rider at Gate (${order.riderEtaMins}m)`}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-[#1C1E26] mt-2">
                          {order.hostel}, {order.room}{" "}
                          <span className="font-medium text-stone-500">· {order.buyerName}</span>
                        </h3>
                        <p className="text-xs text-stone-500 mt-0.5">
                          {order.restaurant} · {order.itemsSummary} · Rider: {order.riderName}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-base font-extrabold text-emerald-700">+₹{order.payout}</p>
                        <p className="text-[11px] font-medium text-stone-400">
                          ₹{(order.payout * 1.5).toFixed(2)} Dineout
                        </p>
                      </div>
                    </div>

                    {/* Clean Single-Row OTP Action Bar */}
                    {!isDone ? (
                      <div className="mt-4">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                          <div className="relative flex-1">
                            <FiKey className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              maxLength={4}
                              value={otpInputs[order.id] || ""}
                              onChange={(e) =>
                                setOtpInputs((prev) => ({ ...prev, [order.id]: e.target.value }))
                              }
                              placeholder={
                                isGate
                                  ? `Enter Main Gate OTP 1 (${order.gateOtp})`
                                  : `Enter Room Door OTP 2 (${order.roomOtp})`
                              }
                              className="w-full pl-10 pr-24 py-2.5 text-xs font-semibold rounded-xl border border-stone-200 bg-[#FAF8F5] text-[#1C1E26] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#ff5200] focus:ring-2 focus:ring-[#ff5200]/15 transition"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setOtpInputs((prev) => ({ ...prev, [order.id]: demoCode }))
                              }
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-stone-500 hover:text-[#ff5200] bg-white border border-stone-200/80 px-2.5 py-1 rounded-lg cursor-pointer transition"
                            >
                              Fill {demoCode}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleOtpSubmit(order, isGate ? "gate" : "room")}
                            className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer whitespace-nowrap inline-flex items-center justify-center transition ${
                              isGate
                                ? "bg-[#ff5200] hover:bg-[#e54900]"
                                : "bg-emerald-600 hover:bg-emerald-700"
                            }`}
                          >
                            {isGate ? "Verify Gate OTP" : "Confirm Room Drop"}
                          </button>
                        </div>

                        {feedback[order.id] && (
                          <p
                            className={`text-xs font-semibold mt-2 ${
                              feedback[order.id].tone === "error"
                                ? "text-red-600"
                                : "text-emerald-700"
                            }`}
                          >
                            {feedback[order.id].text}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50/70 rounded-xl px-3.5 py-2">
                        <span className="inline-flex items-center gap-1.5">
                          <FiCheckCircle className="w-4 h-4" />
                          OTP 2 Verified · ₹15 Credited to Campus Wallet
                        </span>
                        <span className="inline-flex items-center gap-1 text-stone-500 font-medium">
                          <FiLock className="w-3.5 h-3.5" />
                          Privacy Auto-Locked
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Quiet Safety Footer Strip (Replaces bulky dashed box) */}
          {blockedOrders.length > 0 && (
            <div className="px-6 py-3.5 bg-[#FAF8F5] border-t border-stone-200/70 flex items-center justify-between gap-3 text-xs text-stone-500">
              <span className="inline-flex items-center gap-2">
                <FiLock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                <span>
                  <strong className="font-semibold text-stone-700">
                    {blockedOrders.length}{" "}
                    {blockedOrders[0].zone === "girls" ? "Girls' Zone" : "Boys' Zone"} order
                  </strong>{" "}
                  ({blockedOrders[0].hostel}) hidden automatically by same-gender zone lock.
                </span>
              </span>
              <span className="text-[11px] font-bold text-stone-600 bg-white border border-stone-200 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                Zone Protected
              </span>
            </div>
          )}
        </section>

        {/* Right 5 Cols: Refined Warm-Paper Campus Wallet with Subtle Gradient Border */}
        <aside className="lg:col-span-5 rounded-3xl border border-transparent [background:linear-gradient(#ffffff,#ffffff)_padding-box,linear-gradient(145deg,rgba(255,82,0,0.38),rgba(255,168,107,0.22),rgba(0,0,0,0.06))_border-box] shadow-[0px_0px_0px_1px_rgba(0,0,0,0.04),0px_3px_3px_-1.5px_rgba(0,0,0,0.05),0px_12px_12px_-6px_rgba(0,0,0,0.06),0px_24px_24px_-12px_rgba(0,0,0,0.06)] overflow-hidden">
          <div className="p-6">
            {/* Wallet Header */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Swiggy Campus Wallet
              </span>
              <span className="text-[11px] font-semibold text-stone-600 bg-stone-100 px-2.5 py-1 rounded-full whitespace-nowrap">
                Closed-Loop Credits
              </span>
            </div>

            {/* Clean Dual Balance Comparison (1:1 Food vs 1.5x Dineout) */}
            <div className="grid grid-cols-2 gap-4 mt-5 pb-5 border-b border-stone-100">
              <div>
                <p className="text-xs font-medium text-stone-500">Swiggy Food (1:1)</p>
                <p className="text-3xl font-extrabold tracking-tight text-[#1C1E26] mt-1">
                  ₹{walletBalance}
                </p>
              </div>
              <div className="pl-4 border-l border-stone-200/80">
                <p className="text-xs font-semibold text-[#ff5200] inline-flex items-center gap-1">
                  <FiTrendingUp className="w-3.5 h-3.5" />
                  Dineout Value (1.5x)
                </p>
                <p className="text-3xl font-extrabold tracking-tight text-[#ff5200] mt-1">
                  ₹{dineoutValue}
                </p>
              </div>
            </div>

            {/* Calm Warm-Tinted 1.5x Boost Surface (Orange Clean Paper SaaS) */}
            <div className="mt-5 bg-[#FFF6EE] border border-[#ff5200]/20 rounded-2xl p-4">
              <p className="text-xs font-bold text-[#1C1E26]">
                1.5x Weekend Dineout Multiplier
              </p>
              <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                Every ₹100 earned delivering hostel bags unlocks{" "}
                <strong className="text-[#1C1E26]">₹150 off</strong> weekend group dining through
                Swiggy Dineout MCP.
              </p>
              <button
                type="button"
                onClick={() => openDineoutBooking(dineoutRestaurants[0])}
                className="mt-4 w-full bg-[#ff5200] hover:bg-[#e54900] text-white font-bold text-xs py-3 px-4 rounded-xl cursor-pointer inline-flex items-center justify-center whitespace-nowrap transition shadow-[0px_4px_10px_rgba(255,82,0,0.22)]"
              >
                {walletBalance > 0
                  ? `Redeem ₹${dineoutValue} on Swiggy Dineout`
                  : "Explore Swiggy Dineout Venues"}
              </button>
            </div>
          </div>

          {/* Integrated Recent Activity Ledger */}
          <div className="px-6 py-5 bg-[#FAF8F5]/75 border-t border-stone-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
              Recent Activity
            </h3>
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {walletHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 text-xs pb-2.5 border-b border-stone-200/60 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1C1E26] truncate">{item.title}</p>
                    <p className="text-[11px] text-stone-400 mt-0.5">{item.time}</p>
                  </div>
                  <span
                    className={`font-extrabold whitespace-nowrap ${
                      item.amount > 0 ? "text-emerald-700" : "text-[#ff5200]"
                    }`}
                  >
                    {item.amount > 0 ? `+₹${item.amount}` : `-₹${Math.abs(item.amount)}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
