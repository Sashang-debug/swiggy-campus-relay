import React, { useState, useRef, useEffect } from "react";
import {
  FiMapPin,
  FiSearch,
  FiShoppingBag,
  FiUserCheck,
  FiCreditCard,
  FiChevronDown,
  FiCheck,
  FiZap,
} from "react-icons/fi";
import { HOSTEL_PROFILES, CAMPUS_AI_PROMPTS } from "../data/campusData";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function Header() {
  const {
    activePage,
    setActivePage,
    role,
    setRole,
    hostelProfile,
    setHostelProfile,
    searchQuery,
    setSearchQuery,
    searchFood,
    aiLoading,
    runAiSearch,
    cartItemCount,
    setIsCartOpen,
    walletBalance,
    activeOrder,
  } = useCampusRelay();

  const [locationOpen, setLocationOpen] = useState(false);
  const [isSwitchingMode, setIsSwitchingMode] = useState(false);
  const locationRef = useRef(null);

  const handleModeSwitch = (nextRole) => {
    if (nextRole === role) return;
    setIsSwitchingMode(true);
    setRole(nextRole);
    setTimeout(() => setIsSwitchingMode(false), 420);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (locationRef.current && !locationRef.current.contains(e.target)) {
        setLocationOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setLocationOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    searchFood(val, "All");
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header className="bg-[#ff5200] m-0 relative">
      {/* Subtle Top Mode-Switch Loading Shimmer */}
      {isSwitchingMode && (
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-white/25 overflow-hidden z-50">
          <div className="h-full w-2/5 bg-white rounded-full animate-mode-bar" />
        </div>
      )}

      {/* Top Navigation Bar — Locked 3-Column Grid so Toggle NEVER Shifts Position */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-4 grid grid-cols-2 md:grid-cols-3 items-center gap-4 relative z-20">
        <button
          type="button"
          onClick={() => setActivePage("home")}
          className="cursor-pointer focus:outline-none justify-self-start"
          aria-label="Go to Swiggy Home"
        >
          <img
            className="w-32 sm:w-36 h-9 object-contain"
            src="https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto/portal/static-assets/images/swiggy_logo_white.png"
            alt="Swiggy logo"
          />
        </button>

        {/* Center Role Switcher — Fixed Width + Real Sliding White Pill */}
        <div className="order-3 col-span-2 md:order-none md:col-span-1 justify-self-center">
          <div className="relative grid grid-cols-2 w-[240px] bg-black/20 p-1 rounded-full border border-white/15 select-none">
            {/* Sliding Active Pill */}
            <span
              aria-hidden="true"
              className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-white shadow-[0px_2px_6px_rgba(0,0,0,0.16)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                role === "relay" ? "translate-x-full" : "translate-x-0"
              }`}
            />

            <button
              type="button"
              onClick={() => handleModeSwitch("buyer")}
              className={`relative z-10 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap text-center ${
                role === "buyer" ? "text-[#ff5200]" : "text-white/90 hover:text-white"
              }`}
            >
              Buyer
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch("relay")}
              className={`relative z-10 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
                role === "relay" ? "text-[#ff5200]" : "text-white/90 hover:text-white"
              }`}
            >
              <FiUserCheck className="w-3.5 h-3.5" />
              Relay Mode
              {activeOrder && activeOrder.status === "matched_gate" && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </button>
          </div>
        </div>

        {/* Right Actions: Wallet, Track Order (when active), Cart */}
        <div className="flex items-center justify-self-end gap-2.5 text-sm font-semibold text-white">
          <button
            type="button"
            onClick={() => setActivePage("wallet")}
            className={`flex items-center gap-2 border px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activePage === "wallet"
                ? "bg-white text-[#1C1E26] border-white"
                : "bg-white/15 hover:bg-white/25 border-white/20 text-white"
            }`}
            title="Swiggy Campus Wallet (1.5x on Dineout & Scenes)"
          >
            <FiCreditCard
              className={`w-4 h-4 ${
                activePage === "wallet" ? "text-[#ff5200]" : "text-white/90"
              }`}
            />
            <span>₹{walletBalance}</span>
            <span
              className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                activePage === "wallet"
                  ? "bg-orange-100 text-[#ff5200]"
                  : "bg-white/20 text-white"
              }`}
            >
              1.5x
            </span>
          </button>

          {activeOrder && activePage !== "track" && (
            <button
              type="button"
              onClick={() => setActivePage("track")}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.18)]"
            >
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span>Track Order</span>
            </button>
          )}

          {activePage === "home" && (
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 bg-[#1C1E26] hover:bg-black text-white px-4 py-2 rounded-xl transition cursor-pointer whitespace-nowrap shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.18)]"
            >
              <FiShoppingBag className="w-4 h-4" />
              <span>Cart</span>
              {cartItemCount > 0 && (
                <span className="bg-[#ff5200] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {cartItemCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Buyer Hero — Crisp, Minimal Production Swiggy Aesthetic */}
      {activePage === "home" && (
        <div className="relative">
          <img
            className="hidden lg:block h-72 w-48 object-contain absolute -top-2 left-0 pointer-events-none select-none opacity-95"
            src="https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto/portal/testing/seo-home/Veggies_new.png"
            alt="Fresh vegetables illustration"
          />
          <img
            className="hidden lg:block h-72 w-48 object-contain absolute -top-2 right-0 pointer-events-none select-none opacity-95"
            src="https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto/portal/testing/seo-home/Sushi_replace.png"
            alt="Sushi platter illustration"
          />

          <div className="max-w-4xl mx-auto px-6 pt-8 pb-10 relative z-20">
            <div className="text-center mb-7">
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] leading-[1.14] tracking-tight text-white font-extrabold">
                Order food to your hostel room.
              </h1>
              <p className="mt-2.5 text-white/90 text-sm sm:text-base font-medium">
                Room-Door Relay (+₹15) · 2-OTP verified · Same-gender zones
              </p>
            </div>

            {/* Hostel Location Selector + Unified Search & AI Bar */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* Custom Hostel Popover */}
              <div ref={locationRef} className="md:col-span-5 relative">
                <button
                  type="button"
                  onClick={() => setLocationOpen((prev) => !prev)}
                  aria-expanded={locationOpen}
                  aria-haspopup="listbox"
                  className="w-full h-14 flex items-center justify-between gap-2 bg-white hover:bg-[#FFFDFB] rounded-2xl px-4 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.12)] cursor-pointer transition text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FiMapPin className="w-5 h-5 text-[#ff5200] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1C1E26] truncate leading-tight">
                        {hostelProfile.label}
                      </p>
                      <p className="text-[11px] font-medium text-stone-500 truncate leading-tight mt-0.5">
                        {hostelProfile.zone === "boys" ? "Boys' Zone" : "Girls' Zone"} ·{" "}
                        {hostelProfile.walkMins}m gate walk
                      </p>
                    </div>
                  </div>
                  <FiChevronDown
                    className={`w-4 h-4 text-stone-400 shrink-0 transition-transform duration-200 ${
                      locationOpen ? "rotate-180 text-[#ff5200]" : ""
                    }`}
                  />
                </button>

                {locationOpen && (
                  <div
                    role="listbox"
                    className="absolute left-0 right-0 mt-2 bg-white rounded-2xl p-2 border border-stone-200/80 shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_12px_28px_-6px_rgba(0,0,0,0.18)] z-50 space-y-2"
                  >
                    {[
                      { zone: "boys", title: "Boys' Hostel Zone" },
                      { zone: "girls", title: "Girls' Hostel Zone" },
                    ].map((group) => (
                      <div key={group.zone}>
                        <p className="px-3 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                          {group.title}
                        </p>
                        <div className="space-y-0.5">
                          {HOSTEL_PROFILES.filter((h) => h.zone === group.zone).map((h) => {
                            const selected = h.id === hostelProfile.id;
                            return (
                              <button
                                key={h.id}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onClick={() => {
                                  setHostelProfile(h);
                                  setLocationOpen(false);
                                }}
                                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left cursor-pointer transition ${
                                  selected
                                    ? "bg-[#FFF4EB] text-[#1C1E26]"
                                    : "hover:bg-stone-50 text-[#1C1E26]"
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-bold truncate">
                                    {h.label}
                                  </p>
                                  <p className="text-[11px] text-stone-500">
                                    {h.walkMins}m gate walk · Relay active
                                  </p>
                                </div>
                                {selected && (
                                  <FiCheck className="w-4 h-4 text-[#ff5200] shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Unified Search + Ask AI */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAiSearch(searchQuery);
                }}
                className="md:col-span-7 h-14 relative flex items-center bg-white rounded-2xl pl-4 pr-2 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.12)]"
              >
                <FiSearch className="w-4 h-4 text-slate-400 shrink-0 mr-2.5" />
                <input
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="w-full bg-transparent text-sm text-[#1C1E26] placeholder:text-slate-400 focus:outline-none"
                  placeholder="Search dishes or ask AI for best deal..."
                  type="text"
                />
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="ml-2 shrink-0 whitespace-nowrap bg-[#ff5200] hover:bg-[#e54900] disabled:opacity-60 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer inline-flex items-center justify-center gap-1.5 transition"
                >
                  <FiZap className="w-3.5 h-3.5" />
                  {aiLoading ? "Finding..." : "Ask AI"}
                </button>
              </form>
            </div>

            {/* Ultra-Clean Single-Row Quick AI Chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3.5">
              {CAMPUS_AI_PROMPTS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => runAiSearch(chip.prompt)}
                  className="text-xs font-semibold text-white/95 hover:text-white bg-black/15 hover:bg-black/25 border border-white/20 px-3.5 py-1.5 rounded-full cursor-pointer transition whitespace-nowrap"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Clean, Minimal 2-Card Entry Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              <button
                type="button"
                onClick={() => scrollToSection("campus-food-hub")}
                className="text-left bg-[#FFFDFB] hover:bg-white rounded-2xl px-5 py-4 flex items-center justify-between gap-4 transition cursor-pointer shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_6px_12px_-3px_rgba(0,0,0,0.12)]"
              >
                <div>
                  <h2 className="text-lg font-extrabold text-[#1C1E26]">Food Delivery</h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Hostel room-door delivery in minutes
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap inline-flex items-center justify-center bg-[#ff5200] text-white text-xs font-bold px-4 py-2 rounded-xl">
                  Order Now
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection("dineout-section")}
                className="text-left bg-[#FFFDFB] hover:bg-white rounded-2xl px-5 py-4 flex items-center justify-between gap-4 transition cursor-pointer shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_6px_12px_-3px_rgba(0,0,0,0.12)]"
              >
                <div>
                  <h2 className="text-lg font-extrabold text-[#1C1E26]">Dineout &amp; Scenes</h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {walletBalance > 0
                      ? `₹${Math.round(walletBalance * 1.5)} ready with 1.5x boost`
                      : "1.5x boost on Campus Wallet credits"}
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap inline-flex items-center justify-center bg-[#1C1E26] text-white text-xs font-bold px-4 py-2 rounded-xl">
                  Explore
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
