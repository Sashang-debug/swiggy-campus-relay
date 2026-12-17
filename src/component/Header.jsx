import React, { useState, useRef, useEffect } from "react";
import {
  FiMapPin,
  FiSearch,
  FiShoppingBag,
  FiShield,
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
  const locationRef = useRef(null);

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
      {/* Top Sticky-Style Navigation */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActivePage("home")}
            className="cursor-pointer focus:outline-none"
            aria-label="Go to Swiggy Home"
          >
            <img
              className="w-36 h-10 object-contain"
              src="https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto/portal/static-assets/images/swiggy_logo_white.png"
              alt="Swiggy logo"
            />
          </button>
          <span className="hidden sm:inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm border border-white/25 text-white text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap">
            <FiShield className="w-3.5 h-3.5" />
            Campus Relay
          </span>
        </div>

        {/* Center Demo Role Switcher: Buyer View <-> Student Relay View */}
        <div className="flex items-center bg-black/20 p-1 rounded-full border border-white/20">
          <button
            type="button"
            onClick={() => setRole("buyer")}
            className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
              role === "buyer"
                ? "bg-white text-[#ff5200] shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.15)]"
                : "text-white/90 hover:text-white"
            }`}
          >
            Buyer View
          </button>
          <button
            type="button"
            onClick={() => setRole("relay")}
            className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              role === "relay"
                ? "bg-white text-[#ff5200] shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.15)]"
                : "text-white/90 hover:text-white"
            }`}
          >
            <FiUserCheck className="w-3.5 h-3.5" />
            Student Relay View
            {activeOrder && activeOrder.status === "matched_gate" && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </button>
        </div>

        {/* Right Utility Actions: Campus Wallet + Cart */}
        <div className="flex items-center gap-3 text-sm font-semibold text-white">
          <button
            type="button"
            onClick={() => setActivePage("wallet")}
            className={`flex items-center gap-2 border px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activePage === "wallet"
                ? "bg-white text-[#1C1E26] border-white"
                : "bg-white/15 hover:bg-white/25 border-white/25 text-white"
            }`}
            title="Open Swiggy Campus Wallet (1:1 Food or 1.5x Dineout)"
          >
            <FiCreditCard
              className={`w-4 h-4 ${
                activePage === "wallet" ? "text-[#ff5200]" : "text-amber-200"
              }`}
            />
            <span>₹{walletBalance}</span>
            <span className="hidden md:inline text-[11px] bg-amber-300 text-[#1C1E26] font-bold px-2 py-0.5 rounded-full">
              1.5x Dineout = ₹{Math.round(walletBalance * 1.5)}
            </span>
          </button>

          {activeOrder && activePage !== "track" && (
            <button
              type="button"
              onClick={() => setActivePage("track")}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.2)]"
            >
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span>Track Order</span>
            </button>
          )}

          {activePage === "home" && (
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 bg-[#1C1E26] hover:bg-black text-white px-4 py-2 rounded-xl transition cursor-pointer whitespace-nowrap shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.2)]"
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

      {/* Buyer Hero (Only shown on Home page — hidden on Track Order & Student Relay pages) */}
      {activePage === "home" && (
        <>
          <div className="pt-8 pb-6 relative">
            <img
              className="hidden lg:block h-80 w-52 object-contain absolute top-0 left-0 pointer-events-none select-none opacity-95"
              src="https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto/portal/testing/seo-home/Veggies_new.png"
              alt="Fresh vegetables illustration"
            />
            <img
              className="hidden lg:block h-80 w-52 object-contain absolute top-0 right-0 pointer-events-none select-none opacity-95"
              src="https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto/portal/testing/seo-home/Sushi_replace.png"
              alt="Sushi platter illustration"
            />

            <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
              <div className="inline-flex items-center gap-2 bg-black/20 text-white/95 text-xs font-semibold px-3.5 py-1.5 rounded-full mb-4 border border-white/15">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                After 8 PM Hostel Mode Active • Verified Student Relays Online
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] leading-[1.15] tracking-tight text-white font-extrabold">
                Late-night hostel cravings, delivered to your room door.
              </h1>
              <p className="mt-3 text-white/90 text-sm sm:text-base max-w-2xl mx-auto">
                No more 15-minute Main Gate walks in the cold or dark. Add{" "}
                <strong className="text-white">Room-Door Relay (+₹15)</strong> with 2-OTP security,
                same-gender hostel matching &amp; 1.5x Dineout rewards.
              </p>
            </div>
          </div>

          {/* Hostel Location Selector + Live Search */}
          <div className="max-w-4xl mx-auto px-6 pb-8 relative z-20">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* Custom Polished Hostel Popover Dropdown */}
              <div ref={locationRef} className="md:col-span-5 relative">
                <button
                  type="button"
                  onClick={() => setLocationOpen((prev) => !prev)}
                  aria-expanded={locationOpen}
                  aria-haspopup="listbox"
                  className="w-full flex items-center justify-between gap-2 bg-white hover:bg-[#FFFDFB] rounded-2xl px-4 py-3 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.12)] cursor-pointer transition text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FiMapPin className="w-5 h-5 text-[#ff5200] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1C1E26] truncate leading-tight">
                        {hostelProfile.label}
                      </p>
                      <p className="text-[11px] font-semibold text-stone-500 truncate leading-tight mt-0.5">
                        {hostelProfile.zoneLabel} · {hostelProfile.walkMins}m gate walk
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
                                    {h.walkMins} min Main Gate walk · Relay Active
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

              {/* Unified Smart Search + Ask Swiggy Campus AI Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAiSearch(searchQuery);
                }}
                className="md:col-span-7 relative flex items-center bg-white rounded-2xl pl-4 pr-2 py-2 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.12)]"
              >
                <FiSearch className="w-5 h-5 text-slate-400 shrink-0 mr-2.5" />
                <input
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="w-full bg-transparent text-sm text-[#1C1E26] placeholder:text-slate-400 focus:outline-none py-1"
                  placeholder='Search food or ask AI: "Veg under ₹200 + best coupon"'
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

            {/* Subtle One-Click AI Prompt Chips under Unified Search Bar */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
              {CAMPUS_AI_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => runAiSearch(chip)}
                  className="text-[11px] font-semibold text-white/95 hover:text-white bg-black/15 hover:bg-black/25 border border-white/20 px-3 py-1 rounded-full cursor-pointer transition"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Clean Quick Action Cards (replaces external corporate links) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
              <button
                type="button"
                onClick={() => scrollToSection("campus-food-hub")}
                className="text-left bg-[#FFFBF7] hover:bg-white rounded-2xl p-5 flex items-center justify-between transition cursor-pointer shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_6px_12px_-3px_rgba(0,0,0,0.12)] group"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff5200]">
                    Swiggy Food MCP
                  </span>
                  <h2 className="text-xl font-extrabold text-[#1C1E26] mt-0.5">
                    Hostel Food Delivery
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Room-Door Relay (+₹15) • 2-OTP Verified
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap inline-flex items-center justify-center bg-[#ff5200] text-white text-xs font-bold px-4 py-2.5 rounded-xl group-hover:bg-[#e54900] transition">
                  Order Now
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection("dineout-section")}
                className="text-left bg-[#FFFBF7] hover:bg-white rounded-2xl p-5 flex items-center justify-between transition cursor-pointer shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_6px_12px_-3px_rgba(0,0,0,0.12)] group"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    Swiggy Dineout MCP • 1.5x Boost
                  </span>
                  <h2 className="text-xl font-extrabold text-[#1C1E26] mt-0.5">
                    Weekend Squad Dineout
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    {walletBalance > 0
                      ? `Redeem ₹${walletBalance} Wallet as ₹${Math.round(walletBalance * 1.5)} Off`
                      : "Earn ₹15/drop • Redeem at 1.5x on Dineout"}
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap inline-flex items-center justify-center bg-[#1C1E26] text-white text-xs font-bold px-4 py-2.5 rounded-xl group-hover:bg-black transition">
                  Explore
                </span>
              </button>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
