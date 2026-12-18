import React, { useState } from "react";
import {
  FiShield,
  FiLock,
  FiCheckCircle,
  FiKey,
  FiClock,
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
        [order.id]: { tone: "success", text: "Delivered · +₹15 added to wallet" },
      }));
    } else {
      setFeedback((prev) => ({
        ...prev,
        [order.id]: { tone: "error", text: `Wrong OTP · Use ${order.roomOtp}` },
      }));
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-6 pt-7 pb-20 space-y-6">
      {/* Compact Header: Profile + Numeric KPI Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-200/80">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#ff5200] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
            {matchedZoneRelay.avatar}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-[#1C1E26]">
                {matchedZoneRelay.name}
              </h1>
              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                <FiShield className="w-3 h-3" />
                Verified
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              {hostelProfile.zone === "boys" ? "Boys' Zone" : "Girls' Zone"} ·{" "}
              {hostelProfile.nearbyHostels.join(", ")}
            </p>
          </div>
        </div>

        {/* Minimal Numeric KPI Strip */}
        <div className="inline-flex items-center bg-white rounded-2xl px-1.5 py-2 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.07),0px_0px_0px_1px_rgba(25,28,33,0.07)] divide-x divide-stone-200/80 self-start sm:self-auto">
          <div className="px-4 py-0.5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              Awaiting
            </p>
            <p className="text-lg font-extrabold text-[#ff5200] leading-tight mt-0.5">
              {awaitingOrders.length}
            </p>
          </div>
          <div className="px-4 py-0.5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              Active
            </p>
            <p className="text-lg font-extrabold text-[#1C1E26] leading-tight mt-0.5">
              {activeOrders.length}
            </p>
          </div>
          <div className="px-4 py-0.5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              Delivered
            </p>
            <p className="text-lg font-extrabold text-emerald-700 leading-tight mt-0.5">
              {totalDeliveredSuccessfully}
            </p>
          </div>
        </div>
      </div>

      {/* Master Orders List */}
      <section className="bg-white rounded-3xl overflow-hidden shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_6px_16px_-4px_rgba(0,0,0,0.06)]">
        {/* Clean Header + Filter Tabs */}
        <div className="px-6 py-4 border-b border-stone-100 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-extrabold text-[#1C1E26]">Main Gate Orders</h2>

          <div className="inline-flex items-center bg-stone-100 p-1 rounded-xl text-xs font-semibold">
            {[
              { id: "all", label: `All (${allowedOrders.length})` },
              { id: "awaiting", label: `Awaiting (${awaitingOrders.length})` },
              { id: "active", label: `Active (${activeOrders.length})` },
              { id: "done", label: `Done (${doneOrders.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`px-3 py-1 rounded-lg transition cursor-pointer whitespace-nowrap ${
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

        {/* Clean Divided Rows */}
        <div className="divide-y divide-stone-100">
          {visibleOrders.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-stone-400">
              No orders right now.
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
                  className={`px-6 py-4 transition ${
                    order.isLiveBuyerOrder ? "bg-orange-50/30" : "bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    {/* Left: Minimal Scannable Info */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-stone-400 font-mono">
                          {order.id}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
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
                          {isAwaiting && `${order.riderEtaMins}m to Gate`}
                          {isGatePickup && "Gate Pickup"}
                          {isWalking && "Walking"}
                          {isDone && "Delivered"}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-[#1C1E26] mt-1">
                        {order.hostel}, {order.room}{" "}
                        <span className="font-medium text-stone-400">· {order.buyerName}</span>
                      </h3>
                      <p className="text-xs text-stone-500 truncate mt-0.5">
                        {order.restaurant} · {order.riderName}
                      </p>
                    </div>

                    {/* Right: Payout + Pick CTA */}
                    <div className="flex items-center gap-3.5 shrink-0">
                      <span className="text-sm font-extrabold text-emerald-700">
                        +₹{order.payout}
                      </span>

                      {isAwaiting && (
                        <button
                          type="button"
                          onClick={() => pickRelayOrder(order.id)}
                          className="bg-[#ff5200] hover:bg-[#e54900] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer whitespace-nowrap inline-flex items-center justify-center transition"
                        >
                          Pick Order
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Step 2: Gate OTP 1 */}
                  {isGatePickup && (
                    <div className="mt-3.5 bg-[#FFF6EE] border border-[#ff5200]/20 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="bg-white border border-[#ff5200]/30 rounded-lg px-3 py-1 text-sm font-extrabold tracking-widest text-[#ff5200]">
                          OTP 1 · {order.gateOtp}
                        </span>
                        <span className="text-xs text-stone-600">
                          Show to <strong className="text-[#1C1E26]">{order.riderName}</strong> at
                          Main Gate
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => verifyGateOtp(order.id, order.gateOtp)}
                        className="bg-[#1C1E26] hover:bg-black text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer whitespace-nowrap transition"
                      >
                        Bag Collected
                      </button>
                    </div>
                  )}

                  {/* Step 3: Room OTP 2 */}
                  {isWalking && (
                    <div className="mt-3.5">
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <FiKey className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            maxLength={4}
                            value={otpInputs[order.id] || ""}
                            onChange={(e) =>
                              setOtpInputs((prev) => ({ ...prev, [order.id]: e.target.value }))
                            }
                            placeholder={`Enter Room OTP 2 (${order.room})`}
                            className="w-full pl-9 pr-20 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-[#FAF8F5] text-[#1C1E26] focus:outline-none focus:bg-white focus:border-emerald-600 transition"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setOtpInputs((prev) => ({ ...prev, [order.id]: order.roomOtp }))
                            }
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-stone-500 hover:text-emerald-700 bg-white border border-stone-200 px-2 py-0.5 rounded-lg cursor-pointer"
                          >
                            Fill {order.roomOtp}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRoomOtpSubmit(order)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer whitespace-nowrap transition"
                        >
                          Deliver
                        </button>
                      </div>

                      {feedback[order.id] && (
                        <p
                          className={`text-xs font-semibold mt-1.5 ${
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

                  {/* Step 4: Delivered */}
                  {isDone && (
                    <div className="mt-2.5 flex items-center justify-between text-xs font-semibold text-emerald-700 bg-emerald-50/70 rounded-xl px-3 py-1.5">
                      <span className="inline-flex items-center gap-1.5">
                        <FiCheckCircle className="w-3.5 h-3.5" />
                        Delivered · +₹15 credited
                      </span>
                      <span className="inline-flex items-center gap-1 text-stone-400 font-medium">
                        <FiLock className="w-3 h-3" />
                        Privacy locked
                      </span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}
