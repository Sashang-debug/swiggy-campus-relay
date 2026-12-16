import React from "react";
import { FiStar, FiTrendingUp } from "react-icons/fi";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function DineCard({ RestData }) {
  const { openDineoutBooking, walletBalance } = useCampusRelay();
  const info = RestData?.info || {};
  const offerHeader =
    info?.offerInfoV2?.otherOffers?.offers?.[0]?.header || "FLAT 25% OFF";

  return (
    <div className="w-[310px] sm:w-[325px] flex-none bg-white rounded-2xl overflow-hidden shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_1px_1px_-0.5px_rgba(0,0,0,0.06),0px_3px_3px_-1.5px_rgba(0,0,0,0.06),0px_6px_6px_-3px_rgba(0,0,0,0.06),0px_12px_12px_-6px_rgba(0,0,0,0.06)] flex flex-col justify-between">
      <div>
        <div className="relative h-[192px] w-full overflow-hidden bg-slate-200">
          <img
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            src={
              "https://media-assets.swiggy.com/swiggy/image/upload/" +
              info?.mediaFiles?.[0]?.url
            }
            alt={info?.name || "Dineout restaurant"}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
            <h3 className="text-base font-extrabold text-white leading-snug line-clamp-1">
              {info?.name}
            </h3>
            <span className="shrink-0 inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-2 py-0.5 rounded-lg">
              <FiStar className="w-3 h-3 fill-white" />
              {info?.rating?.value || "4.2"}
            </span>
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-600 gap-2">
            <span className="truncate">{(info?.cuisines || []).join(" • ")}</span>
            <span className="font-semibold text-[#1C1E26] shrink-0">
              {info?.costForTwo}
            </span>
          </div>
          <p className="text-xs text-slate-500 truncate mt-1">
            {info?.locality} • {info?.locationInfo?.distanceString}
          </p>

          <div className="mt-3 flex items-center justify-between bg-emerald-50 text-emerald-800 rounded-xl px-3 py-1.5 text-xs font-bold">
            <span>{offerHeader}</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#ff5200]">
              <FiTrendingUp className="w-3 h-3" />
              +1.5x Wallet
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={() => openDineoutBooking(RestData)}
          className="w-full bg-[#1C1E26] hover:bg-[#ff5200] text-white text-xs font-bold py-2.5 rounded-xl transition cursor-pointer"
        >
          Book Table • Save ₹{Math.round(walletBalance * 1.5)} (1.5x)
        </button>
      </div>
    </div>
  );
}
