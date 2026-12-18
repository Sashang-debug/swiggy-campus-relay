import React from "react";
import { FiArrowLeft, FiTrendingUp, FiShoppingBag } from "react-icons/fi";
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
    <main className="max-w-3xl mx-auto px-6 pt-7 pb-20 space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setActivePage("home")}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#1C1E26] hover:text-[#ff5200] cursor-pointer transition"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back
        </button>
        <span className="text-xs font-semibold text-stone-400">{totalDrops} drops completed</span>
      </div>

      <section className="rounded-3xl border border-transparent [background:linear-gradient(#ffffff,#ffffff)_padding-box,linear-gradient(145deg,rgba(255,82,0,0.38),rgba(255,168,107,0.2),rgba(0,0,0,0.06))_border-box] shadow-[0px_0px_0px_1px_rgba(0,0,0,0.04),0px_10px_28px_-8px_rgba(0,0,0,0.07)] overflow-hidden">
        <div className="p-6 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
            Swiggy Campus Wallet
          </p>

          <div className="grid grid-cols-2 gap-6 mt-4 pb-6 border-b border-stone-100">
            <div>
              <p className="text-xs font-medium text-stone-500">Food (1:1)</p>
              <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1C1E26] mt-1">
                ₹{walletBalance}
              </p>
            </div>
            <div className="pl-6 border-l border-stone-200/80">
              <p className="text-xs font-bold text-[#ff5200] inline-flex items-center gap-1">
                <FiTrendingUp className="w-3.5 h-3.5" />
                Dineout &amp; Scenes (1.5x)
              </p>
              <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#ff5200] mt-1">
                ₹{dineoutValue}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => openDineoutBooking(dineoutRestaurants[0])}
              className="bg-[#ff5200] hover:bg-[#e54900] text-white font-bold text-xs py-3 px-4 rounded-xl cursor-pointer inline-flex items-center justify-center whitespace-nowrap transition"
            >
              Dineout (1.5x)
            </button>
            <button
              type="button"
              onClick={openScenesBooking}
              className="bg-[#1C1E26] hover:bg-black text-white font-bold text-xs py-3 px-4 rounded-xl cursor-pointer inline-flex items-center justify-center whitespace-nowrap transition"
            >
              Scenes (1.5x)
            </button>
            <button
              type="button"
              onClick={() => setActivePage("home")}
              className="bg-[#FAF8F5] hover:bg-stone-100 text-[#1C1E26] border border-stone-200 font-bold text-xs py-3 px-4 rounded-xl cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition"
            >
              <FiShoppingBag className="w-3.5 h-3.5 text-[#ff5200]" />
              Order Food
            </button>
          </div>
        </div>

        <div className="px-6 sm:px-7 py-5 bg-[#FAF8F5]/80 border-t border-stone-100">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-3">
            Activity
          </h2>
          <div className="divide-y divide-stone-200/60">
            {walletHistory.map((item) => (
              <div
                key={item.id}
                className="py-3 flex items-center justify-between gap-4 text-xs first:pt-0 last:pb-0"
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
      </section>
    </main>
  );
}
