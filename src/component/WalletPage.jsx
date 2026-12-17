import React from "react";
import { FiArrowLeft, FiTrendingUp, FiCreditCard, FiShoppingBag } from "react-icons/fi";
import { dineoutRestaurants } from "../../Utils/DineData";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function WalletPage() {
  const {
    walletBalance,
    walletHistory,
    setActivePage,
    openDineoutBooking,
    openScenesBooking,
    matchedZoneRelay,
    sessionDeliveredCount,
  } = useCampusRelay();

  const dineoutValue = Math.round(walletBalance * 1.5);
  const totalDrops = matchedZoneRelay.completedDrops + sessionDeliveredCount;

  return (
    <main className="max-w-4xl mx-auto px-6 pt-8 pb-24 space-y-6">
      {/* Top Back Navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setActivePage("home")}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#1C1E26] hover:text-[#ff5200] cursor-pointer transition"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back to Swiggy
        </button>
        <span className="text-xs font-semibold text-stone-500">
          Swiggy Money · Campus Relay Closed-Loop Wallet
        </span>
      </div>

      {/* Main Wallet Hero Card (orange-clean-paper-saas + css-border-gradient) */}
      <section className="rounded-3xl border border-transparent [background:linear-gradient(#ffffff,#ffffff)_padding-box,linear-gradient(145deg,rgba(255,82,0,0.4),rgba(255,168,107,0.22),rgba(0,0,0,0.06))_border-box] shadow-[0px_0px_0px_1px_rgba(0,0,0,0.04),0px_6px_12px_-3px_rgba(0,0,0,0.06),0px_18px_32px_-8px_rgba(0,0,0,0.06)] overflow-hidden">
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500">
              <FiCreditCard className="w-4 h-4 text-[#ff5200]" />
              Swiggy Campus Wallet
            </div>
            <span className="text-xs font-semibold text-stone-600 bg-stone-100 px-3 py-1 rounded-full whitespace-nowrap">
              {totalDrops} Successful Campus Drops
            </span>
          </div>

          {/* 1:1 Food vs 1.5x Dineout Split */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6 pb-6 border-b border-stone-100">
            <div>
              <p className="text-xs font-semibold text-stone-500">Swiggy Food Balance (1:1)</p>
              <p className="text-4xl font-extrabold tracking-tight text-[#1C1E26] mt-1">
                ₹{walletBalance}
              </p>
              <p className="text-xs text-stone-500 mt-1">
                Use 1:1 on any late-night hostel food order
              </p>
            </div>

            <div className="sm:pl-6 sm:border-l sm:border-stone-200/80">
              <p className="text-xs font-bold text-[#ff5200] inline-flex items-center gap-1.5">
                <FiTrendingUp className="w-4 h-4" />
                Dineout &amp; Scenes Value (1.5x Boost)
              </p>
              <p className="text-4xl font-extrabold tracking-tight text-[#ff5200] mt-1">
                ₹{dineoutValue}
              </p>
              <p className="text-xs text-stone-500 mt-1">
                Every ₹100 earned = ₹150 off Dineout dinners or Scenes events
              </p>
            </div>
          </div>

          {/* Action Row */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => openDineoutBooking(dineoutRestaurants[0])}
              className="bg-[#ff5200] hover:bg-[#e54900] text-white font-bold text-xs sm:text-sm py-3.5 px-4 rounded-xl cursor-pointer inline-flex items-center justify-center whitespace-nowrap transition shadow-[0px_4px_12px_rgba(255,82,0,0.25)]"
            >
              Redeem on Dineout (1.5x)
            </button>

            <button
              type="button"
              onClick={openScenesBooking}
              className="bg-[#1C1E26] hover:bg-black text-white font-bold text-xs sm:text-sm py-3.5 px-4 rounded-xl cursor-pointer inline-flex items-center justify-center whitespace-nowrap transition"
            >
              Redeem on Scenes (1.5x)
            </button>

            <button
              type="button"
              onClick={() => setActivePage("home")}
              className="bg-[#FAF8F5] hover:bg-stone-100 text-[#1C1E26] border border-stone-200 font-bold text-xs sm:text-sm py-3.5 px-4 rounded-xl cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition"
            >
              <FiShoppingBag className="w-4 h-4 text-[#ff5200]" />
              Order Food (1:1)
            </button>
          </div>
        </div>

        {/* Full Credit Activity Ledger */}
        <div className="px-6 sm:px-8 py-6 bg-[#FAF8F5]/80 border-t border-stone-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-4">
            Transaction &amp; Credit History
          </h2>
          <div className="divide-y divide-stone-200/70">
            {walletHistory.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex items-center justify-between gap-4 text-sm first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#1C1E26]">{item.title}</p>
                  <p className="text-xs text-stone-400 mt-0.5">{item.time}</p>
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
      </section>
    </main>
  );
}
