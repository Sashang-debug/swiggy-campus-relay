import React, { useState, useEffect } from "react";
import { FiX, FiUsers, FiCalendar, FiCheckCircle, FiTrendingUp, FiStar } from "react-icons/fi";
import { DINEOUT_SLOTS } from "../data/campusData";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function DineoutBookingModal() {
  const {
    dineoutModalRest,
    setDineoutModalRest,
    walletBalance,
    confirmDineoutWithWallet,
    searchDineoutSquad,
  } = useCampusRelay();

  const [selectedRest, setSelectedRest] = useState(null);
  const [rankedVenues, setRankedVenues] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(DINEOUT_SLOTS[1]);
  const [partySize, setPartySize] = useState(4);
  const [budgetPerHead, setBudgetPerHead] = useState(500);
  const [redeemWallet, setRedeemWallet] = useState(true);
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    if (!dineoutModalRest) return;
    setSelectedRest(dineoutModalRest);
    let active = true;
    searchDineoutSquad({ partySize, budgetPerHead }).then((res) => {
      if (active && Array.isArray(res.data)) {
        setRankedVenues(res.data);
      }
    });
    return () => {
      active = false;
    };
  }, [dineoutModalRest, partySize, budgetPerHead, searchDineoutSquad]);

  if (!dineoutModalRest) return null;

  const activeRest = selectedRest || dineoutModalRest;
  const info = activeRest.info || {};
  const walletToUse = redeemWallet ? walletBalance : 0;
  const dineoutSavings = Math.round(walletToUse * 1.5);

  const handleConfirm = async () => {
    const booking = await confirmDineoutWithWallet({
      restaurant: activeRest,
      slot: selectedSlot,
      partySize,
      walletToUse,
    });
    setConfirmed(booking);
  };

  const handleClose = () => {
    setConfirmed(null);
    setDineoutModalRest(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF8F5] w-full max-w-xl rounded-3xl overflow-hidden shadow-[0_41.8px_33.4px_rgba(0,0,0,0.22)] max-h-[90vh] flex flex-col">
        <div className="bg-[#1C1E26] text-white px-6 py-5 flex items-start justify-between shrink-0">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Swiggy Dineout MCP · Squad Dinner Finder (1.5x Boost)
            </span>
            <h3 className="text-xl font-extrabold mt-0.5">{info.name}</h3>
            <p className="text-xs text-slate-300 mt-0.5">
              {info.locality} · {info.costForTwo} · {info.rating?.value}★
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-full hover:bg-white/10 text-white cursor-pointer"
            aria-label="Close booking modal"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {confirmed ? (
            <div className="text-center py-4 space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <FiCheckCircle className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-extrabold text-[#1C1E26]">
                Table Booked via Dineout MCP!
              </h4>
              <p className="text-xs text-slate-600">
                Booking ID: <strong>{confirmed.bookingId}</strong> · {confirmed.partySize} Guests ·{" "}
                {confirmed.slot}
              </p>
              {confirmed.dineoutSavings > 0 && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-900">
                  <strong>1.5x Closed-Loop Credit Applied:</strong> Redeemed ₹{confirmed.walletUsed}{" "}
                  Relay earnings → <strong>₹{confirmed.dineoutSavings} OFF</strong> your weekend
                  Dineout bill at {confirmed.restaurantName}!
                </div>
              )}
              <button
                type="button"
                onClick={handleClose}
                className="mt-2 bg-[#1C1E26] text-white text-xs font-bold px-6 py-3 rounded-xl cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Squad Size + Budget Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#1C1E26] inline-flex items-center gap-1.5 mb-2">
                    <FiUsers className="w-4 h-4 text-[#ff5200]" />
                    Squad Size
                  </label>
                  <div className="flex gap-1.5">
                    {[2, 4, 6, 8].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setPartySize(n)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border cursor-pointer transition ${
                          partySize === n
                            ? "bg-[#1C1E26] text-white border-[#1C1E26]"
                            : "bg-white text-slate-700 border-slate-200 hover:border-[#ff5200]"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#1C1E26] block mb-2">
                    Max Budget / Student
                  </label>
                  <div className="flex gap-1.5">
                    {[350, 500, 750].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBudgetPerHead(b)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border cursor-pointer transition ${
                          budgetPerHead === b
                            ? "bg-[#1C1E26] text-white border-[#1C1E26]"
                            : "bg-white text-slate-700 border-slate-200 hover:border-[#ff5200]"
                        }`}
                      >
                        ₹{b}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Ranked Venues from Swiggy Dineout MCP */}
              {rankedVenues.length > 0 && (
                <div>
                  <label className="text-xs font-bold text-[#1C1E26] block mb-2">
                    Top Matches via Swiggy Dineout MCP (Stack Offer + 1.5x Wallet)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {rankedVenues.map((venue) => {
                      const vInfo = venue.info || {};
                      const isPicked = vInfo.id === info.id;
                      return (
                        <button
                          key={vInfo.id}
                          type="button"
                          onClick={() => setSelectedRest(venue)}
                          className={`text-left p-3 rounded-2xl border transition cursor-pointer ${
                            isPicked
                              ? "bg-orange-50 border-[#ff5200]"
                              : "bg-white border-stone-200 hover:border-stone-300"
                          }`}
                        >
                          <p className="text-xs font-extrabold text-[#1C1E26] truncate">
                            {vInfo.name}
                          </p>
                          <p className="text-[11px] text-stone-500 mt-0.5 inline-flex items-center gap-1">
                            <FiStar className="w-3 h-3 text-emerald-600 fill-emerald-600" />
                            {vInfo.rating?.value || "4.2"} · {venue.offerText}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Live Slots from Dineout MCP */}
              <div>
                <label className="text-xs font-bold text-[#1C1E26] inline-flex items-center gap-1.5 mb-2">
                  <FiCalendar className="w-4 h-4 text-[#ff5200]" />
                  Live Weekend Slots (Swiggy Dineout MCP)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {DINEOUT_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                        selectedSlot === slot
                          ? "bg-orange-50 text-[#ff5200] border-[#ff5200] font-bold"
                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* 1.5x Campus Wallet Redemption Card */}
              <label className="flex items-start justify-between gap-3 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 cursor-pointer">
                <div>
                  <p className="text-xs font-extrabold text-emerald-900 inline-flex items-center gap-1.5">
                    <FiTrendingUp className="w-4 h-4 text-emerald-700" />
                    Redeem Campus Wallet at 1.5x Value
                  </p>
                  <p className="text-xs text-emerald-800 mt-1">
                    Use <strong>₹{walletBalance}</strong> earned from Campus Relays → unlock{" "}
                    <strong>₹{Math.round(walletBalance * 1.5)} OFF</strong> your restaurant bill
                    (stacks with Dineout flat offers!).
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={redeemWallet}
                  disabled={walletBalance <= 0}
                  onChange={(e) => setRedeemWallet(e.target.checked)}
                  className="w-4 h-4 mt-1 accent-emerald-600"
                />
              </label>

              <button
                type="button"
                onClick={handleConfirm}
                className="w-full bg-[#ff5200] hover:bg-[#e54900] text-white font-extrabold text-sm py-3.5 rounded-2xl cursor-pointer transition shadow-[0px_4px_12px_rgba(255,82,0,0.3)]"
              >
                Confirm Table ({partySize} Guests)
                {dineoutSavings > 0 ? ` · Save ₹${dineoutSavings}` : ""}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
