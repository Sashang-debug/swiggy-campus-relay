import React, { useRef } from "react";
import { dineoutRestaurants } from "../../Utils/DineData";
import Dinecard from "./DineCard";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function Dineout() {
  const scrollRef = useRef(null);
  const { walletBalance } = useCampusRelay();

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -700, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 700, behavior: "smooth" });
  };

  return (
    <section id="dineout-section" className="max-w-7xl mx-auto px-6 lg:px-10 py-10">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Swiggy Dineout MCP • 1.5x Campus Wallet Multiplier
          </span>
          <h2 className="font-extrabold text-2xl sm:text-[26px] tracking-tight text-[#1C1E26] mt-0.5">
            Discover best restaurants on Dineout
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Spend your ₹{walletBalance} Campus Relay earnings at{" "}
            <strong className="text-emerald-700">
              1.5x value (₹{Math.round(walletBalance * 1.5)} off)
            </strong>{" "}
            on weekend dinners with friends.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={scrollLeft}
            aria-label="Scroll Dineout left"
            className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.08)]"
          >
            ←
          </button>
          <button
            type="button"
            onClick={scrollRight}
            aria-label="Scroll Dineout right"
            className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.08)]"
          >
            →
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto scroll-smooth hide-scrollbar pb-4"
      >
        {dineoutRestaurants.map((RestData) => (
          <Dinecard key={RestData?.info?.id} RestData={RestData} />
        ))}
      </div>
    </section>
  );
}
