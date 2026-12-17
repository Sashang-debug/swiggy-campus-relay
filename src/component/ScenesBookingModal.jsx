import React, { useState } from "react";
import { FiX, FiCalendar, FiCheckCircle, FiTrendingUp, FiMusic } from "react-icons/fi";
import { SCENES_EVENTS } from "../data/campusData";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function ScenesBookingModal() {
  const {
    scenesModalOpen,
    setScenesModalOpen,
    walletBalance,
    confirmScenesWithWallet,
  } = useCampusRelay();

  const [selectedEvent, setSelectedEvent] = useState(SCENES_EVENTS[0]);
  const [tickets, setTickets] = useState(2);
  const [redeemWallet, setRedeemWallet] = useState(true);
  const [confirmed, setConfirmed] = useState(null);

  if (!scenesModalOpen) return null;

  const walletToUse = redeemWallet ? walletBalance : 0;
  const scenesSavings = Math.round(walletToUse * 1.5);
  const rawTotal = selectedEvent.pricePerTicket * tickets;
  const finalPayable = Math.max(0, rawTotal - scenesSavings);

  const handleConfirm = async () => {
    const res = await confirmScenesWithWallet({
      event: selectedEvent,
      tickets,
      walletToUse,
    });
    setConfirmed(res);
  };

  const handleClose = () => {
    setConfirmed(null);
    setScenesModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF8F5] w-full max-w-lg rounded-3xl overflow-hidden shadow-[0_41.8px_33.4px_rgba(0,0,0,0.22)]">
        <div className="bg-[#1C1E26] text-white px-6 py-5 flex items-start justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
              Swiggy Scenes MCP · 1.5x Campus Wallet Boost
            </span>
            <h3 className="text-xl font-extrabold mt-0.5">Weekend Campus Events</h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Redeem Relay credits at 1.5x on local comedy, music &amp; screenings
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-full hover:bg-white/10 text-white cursor-pointer"
            aria-label="Close Swiggy Scenes modal"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {confirmed ? (
            <div className="text-center py-4 space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <FiCheckCircle className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-extrabold text-[#1C1E26]">
                Tickets Confirmed via Scenes MCP!
              </h4>
              <p className="text-xs text-slate-600">
                Pass ID: <strong>{confirmed.ticketId}</strong> · {confirmed.tickets} Ticket
                {confirmed.tickets > 1 ? "s" : ""} · {confirmed.date}
              </p>
              {confirmed.scenesSavings > 0 && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-900">
                  <strong>1.5x Closed-Loop Credit Applied:</strong> Redeemed ₹{confirmed.walletUsed}{" "}
                  Relay earnings → <strong>₹{confirmed.scenesSavings} OFF</strong>{" "}
                  {confirmed.eventTitle}!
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
              {/* Event Picker */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#1C1E26] inline-flex items-center gap-1.5">
                  <FiMusic className="w-4 h-4 text-[#ff5200]" />
                  Live Weekend Events (Swiggy Scenes MCP)
                </label>
                {SCENES_EVENTS.map((ev) => {
                  const active = ev.id === selectedEvent.id;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedEvent(ev)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                        active
                          ? "bg-orange-50 border-[#ff5200]"
                          : "bg-white border-stone-200 hover:border-stone-300"
                      }`}
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
                          {ev.category} · {ev.date}
                        </span>
                        <p className="text-sm font-extrabold text-[#1C1E26] mt-0.5">{ev.title}</p>
                        <p className="text-xs text-stone-500">{ev.venue}</p>
                      </div>
                      <span className="text-sm font-extrabold text-[#1C1E26] shrink-0">
                        ₹{ev.pricePerTicket}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Ticket Count */}
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-bold text-[#1C1E26] inline-flex items-center gap-1.5">
                  <FiCalendar className="w-4 h-4 text-[#ff5200]" />
                  Tickets
                </span>
                <div className="flex gap-2">
                  {[1, 2, 4].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setTickets(n)}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                        tickets === n
                          ? "bg-[#1C1E26] text-white border-[#1C1E26]"
                          : "bg-white text-stone-700 border-stone-200"
                      }`}
                    >
                      {n} {n === 1 ? "Pass" : "Passes"}
                    </button>
                  ))}
                </div>
              </div>

              {/* 1.5x Wallet Toggle */}
              <label className="flex items-start justify-between gap-3 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 cursor-pointer">
                <div>
                  <p className="text-xs font-extrabold text-emerald-900 inline-flex items-center gap-1.5">
                    <FiTrendingUp className="w-4 h-4 text-emerald-700" />
                    Redeem Campus Wallet at 1.5x Value
                  </p>
                  <p className="text-xs text-emerald-800 mt-1">
                    Use <strong>₹{walletBalance}</strong> Relay credits →{" "}
                    <strong>₹{Math.round(walletBalance * 1.5)} OFF</strong> (Payable: ₹
                    {finalPayable})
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
                Book {tickets} {tickets === 1 ? "Ticket" : "Tickets"} · ₹{finalPayable}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
