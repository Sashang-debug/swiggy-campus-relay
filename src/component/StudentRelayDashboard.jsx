import React, { useState } from "react";
import {
  FiShield,
  FiLock,
  FiCheckCircle,
  FiKey,
  FiClock,
  FiPackage,
} from "react-icons/fi";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function StudentRelayDashboard() {
  const {
    hostelProfile,
    matchedZoneRelay,
    relayOrders,
    pickRelayOrder,
    verifyGateOtp,
    verifyRoomOtp,
    sessionDeliveredCount,
  } = useCampusRelay();

  const [otpInputs, setOtpInputs] = useState({});
  const [feedback, setFeedback] = useState({});
  const [filterTab, setFilterTab] = useState("all");

  const allowedOrders = relayOrders.filter((o) => o.zone === hostelProfile.zone);
  const blockedOrders = relayOrders.filter((o) => o.zone !== hostelProfile.zone);

  const awaitingOrders = allowedOrders.filter((o) => o.status === "awaiting");
  const activeOrders = allowedOrders.filter(
    (o) => o.status === "matched_gate" || o.status === "relay_walking"
  );
  const doneOrders = allowedOrders.filter((o) => o.status === "delivered_locked");

  const totalDeliveredSuccessfully =
    matchedZoneRelay.completedDrops + sessionDeliveredCount;

  const visibleOrders = allowedOrders.filter((o) => {
    if (filterTab === "awaiting") return o.status === "awaiting";
    if (filterTab === "active")
      return o.status === "matched_gate" || o.status === "relay_walking";
    if (filterTab === "done") return o.status === "delivered_locked";
    return true;
  });

  const handleRoomOtpSubmit = (order) => {
    const val = (otpInputs[order.id] || "").trim();
    const ok = verifyRoomOtp(order.id, val);
    if (ok) {
      setOtpInputs((prev) => ({ ...prev, [order.id]: "" }));
      setFeedback((prev) => ({
        ...prev,
        [order.id]: {
          tone: "success",
          text: "OTP 2 verified. Order delivered successfully! +₹15 added to your Swiggy Wallet.",
        },
      }));
    } else {
      setFeedback((prev) => ({
        ...prev,
        [order.id]: {
          tone: "error",
          text: `Incorrect Room OTP 2. Demo code: ${order.roomOtp}`,
        },
      }));
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-6 lg:px-8 pt-8 pb-24 space-y-8">
      {/* Open Editorial Header — Focused 100% on Relay Profile & Delivery Stats */}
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

        {/* Clean 3-Stat Operations Strip: Awaiting | Active | Delivered Successfully */}
        <div className="inline-flex items-center bg-white rounded-2xl px-2 py-2 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.08),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.07)] divide-x divide-stone-200/80 self-start lg:self-auto">
          <div className="px-4 py-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
              Awaiting
            </p>
            <p className="text-base font-extrabold text-[#ff5200] whitespace-nowrap">
              {awaitingOrders.length} {awaitingOrders.length === 1 ? "Order" : "Orders"}
            </p>
          </div>
          <div className="px-4 py-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
              In Progress
            </p>
            <p className="text-base font-extrabold text-[#1C1E26] whitespace-nowrap">
              {activeOrders.length} Active
            </p>
          </div>
          <div className="px-4 py-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
              Delivered
            </p>
            <p className="text-base font-extrabold text-emerald-700 whitespace-nowrap">
              {totalDeliveredSuccessfully} Completed
            </p>
          </div>
        </div>
      </div>

      {/* Full-Width Master Orders Queue (Zero Wallet Clutter) */}
      <section className="bg-white rounded-3xl overflow-hidden shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_1px_1px_-0.5px_rgba(0,0,0,0.06),0px_3px_3px_-1.5px_rgba(0,0,0,0.06),0px_6px_6px_-3px_rgba(0,0,0,0.06),0px_12px_12px_-6px_rgba(0,0,0,0.06)]">
        {/* Queue Header + Clear Filter Tabs */}
        <div className="px-6 py-5 border-b border-stone-100 flex flex-wrap items-center justify-between gap-4 bg-[#FFFDFB]">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#1C1E26] inline-flex items-center gap-2">
              <FiPackage className="w-5 h-5 text-[#ff5200]" />
              Main Gate Orders — {hostelProfile.zoneLabel}
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Pick an awaiting order to receive your Main Gate Pickup OTP (OTP 1)
            </p>
          </div>

          <div className="inline-flex items-center bg-stone-100 p-1 rounded-xl text-xs font-semibold">
            {[
              { id: "all", label: `All (${allowedOrders.length})` },
              { id: "awaiting", label: `Awaiting (${awaitingOrders.length})` },
              { id: "active", label: `In Progress (${activeOrders.length})` },
              { id: "done", label: `Delivered (${doneOrders.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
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

        {/* Clean Divided Order Rows */}
        <div className="divide-y divide-stone-100">
          {visibleOrders.length === 0 ? (
            <div className="px-6 py-14 text-center text-sm text-stone-500">
              No orders in this category right now.
            </div>
          ) : (
            visibleOrders.map((order) => {
              const isAwaiting = order.status === "awaiting";
              const isGatePickup = order.status === "matched_gate";
              const isWalking = order.status === "relay_walking";
              const isDone = order.status === "delivered_locked";

              return (
                <div
                  key={order.id}
                  className={`px-6 py-5 transition ${
                    order.isLiveBuyerOrder ? "bg-orange-50/35" : "bg-white"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Left: Order Metadata */}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-stone-400 font-mono">
                          {order.id}
                        </span>
                        {order.isLiveBuyerOrder && (
                          <span className="bg-[#ff5200] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                            Live Buyer Order
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            isDone
                              ? "bg-emerald-50 text-emerald-700"
                              : isWalking
                              ? "bg-blue-50 text-blue-700"
                              : isGatePickup
                              ? "bg-amber-50 text-amber-800"
                              : "bg-orange-50 text-[#ff5200]"
                          }`}
                        >
                          <FiClock className="w-3 h-3" />
                          {isAwaiting && `Awaiting Pickup · Rider ETA ${order.riderEtaMins}m`}
                          {isGatePickup && "Picked · Show OTP 1 at Main Gate"}
                          {isWalking && "Collected · Walking to Room"}
                          {isDone && "Delivered Successfully"}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-[#1C1E26] mt-2">
                        {order.hostel}, {order.room}{" "}
                        <span className="font-medium text-stone-500">· {order.buyerName}</span>
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {order.restaurant} · {order.itemsSummary} · Swiggy Rider: {order.riderName}
                      </p>
                    </div>

                    {/* Right: Payout + Step-1 Pick Button */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <div className="sm:text-right">
                        <p className="text-base font-extrabold text-emerald-700">
                          +₹{order.payout}
                        </p>
                        <p className="text-[11px] font-medium text-stone-400">
                          ₹{(order.payout * 1.5).toFixed(2)} on Dineout
                        </p>
                      </div>

                      {isAwaiting && (
                        <button
                          type="button"
                          onClick={() => pickRelayOrder(order.id)}
                          className="bg-[#ff5200] hover:bg-[#e54900] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer whitespace-nowrap inline-flex items-center justify-center transition shadow-[0px_3px_8px_rgba(255,82,0,0.22)]"
                        >
                          Pick Order
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Step 2: Order Picked -> Reveal Pickup OTP 1 for Swiggy Rider at Main Gate */}
                  {isGatePickup && (
                    <div className="mt-4 bg-[#FFF6EE] border border-[#ff5200]/25 rounded-2xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="bg-white border border-[#ff5200]/30 rounded-xl px-3.5 py-2 text-center shrink-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                            Pickup OTP 1
                          </p>
                          <p className="text-lg font-extrabold tracking-widest text-[#ff5200]">
                            {order.gateOtp}
                          </p>
                        </div>
                        <p className="text-xs text-stone-700 leading-relaxed">
                          Tell <strong className="text-[#1C1E26]">OTP {order.gateOtp}</strong> to{" "}
                          <strong className="text-[#1C1E26]">{order.riderName}</strong> at the Main
                          Gate to collect the tamper-sealed bag.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => verifyGateOtp(order.id, order.gateOtp)}
                        className="bg-[#1C1E26] hover:bg-black text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer whitespace-nowrap inline-flex items-center justify-center transition shrink-0"
                      >
                        Confirm Bag Collected
                      </button>
                    </div>
                  )}

                  {/* Step 3: Walking to Room -> Enter Buyer's Room OTP 2 */}
                  {isWalking && (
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
                            placeholder={`Ask ${order.buyerName} for Room OTP 2 at ${order.room}`}
                            className="w-full pl-10 pr-24 py-2.5 text-xs font-semibold rounded-xl border border-stone-200 bg-[#FAF8F5] text-[#1C1E26] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setOtpInputs((prev) => ({ ...prev, [order.id]: order.roomOtp }))
                            }
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-stone-500 hover:text-emerald-700 bg-white border border-stone-200/80 px-2.5 py-1 rounded-lg cursor-pointer transition"
                          >
                            Fill {order.roomOtp}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRoomOtpSubmit(order)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer whitespace-nowrap inline-flex items-center justify-center transition"
                        >
                          Complete Delivery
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
                  )}

                  {/* Step 4: Delivered Successfully */}
                  {isDone && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50/70 rounded-xl px-3.5 py-2">
                      <span className="inline-flex items-center gap-1.5">
                        <FiCheckCircle className="w-4 h-4" />
                        Delivered via OTP 2 · +₹15 credited to Swiggy Campus Wallet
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

        {/* Quiet Same-Gender Zone Footer Strip */}
        {blockedOrders.length > 0 && (
          <div className="px-6 py-3.5 bg-[#FAF8F5] border-t border-stone-200/70 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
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
    </main>
  );
}
