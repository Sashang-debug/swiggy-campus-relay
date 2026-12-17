import React, { useEffect, useState } from "react";
import {
  FiStar,
  FiClock,
  FiShield,
  FiPlus,
  FiMinus,
  FiX,
  FiTag,
  FiShoppingBag,
  FiCheckCircle,
  FiAlertTriangle,
} from "react-icons/fi";
import { CAMPUS_RESTAURANTS, CAMPUS_COUPONS, INSTAMART_ADDONS } from "../data/campusData";
import { useCampusRelay } from "../context/CampusRelayContext";

const CATEGORIES = ["All", "Biryani", "Rolls", "Pizzas", "Burgers"];

export default function CampusFoodHub() {
  const {
    hostelProfile,
    matchedZoneRelay,
    searchQuery,
    selectedCategory,
    setSelectedCategory,
    searchFood,
    aiResult,
    setAiResult,
    applyAiBundle,
    activeRestaurant,
    setActiveRestaurant,
    openRestaurantMenu,
    isCartOpen,
    setIsCartOpen,
    cart,
    addToCart,
    addInstamartAddon,
    loadInstamartAddons,
    updateCartQty,
    cartSubtotal,
    cartItemCount,
    deliveryFee,
    relayFee,
    grandTotal,
    appliedCoupon,
    couponSavings,
    fetchCoupons,
    applyCouponCode,
    relayEnabled,
    setRelayEnabled,
    useFoodWallet,
    setUseFoodWallet,
    foodWalletDiscount,
    walletBalance,
    placeCampusOrder,
  } = useCampusRelay();

  const [restaurants, setRestaurants] = useState(CAMPUS_RESTAURANTS);
  const [couponMessage, setCouponMessage] = useState("");

  useEffect(() => {
    let active = true;
    searchFood(searchQuery, selectedCategory).then((res) => {
      if (active && Array.isArray(res.data)) {
        setRestaurants(res.data);
      }
    });
    return () => {
      active = false;
    };
  }, [searchQuery, selectedCategory, searchFood]);

  useEffect(() => {
    if (isCartOpen && cartSubtotal > 0) {
      fetchCoupons();
      loadInstamartAddons();
    }
  }, [isCartOpen, cartSubtotal, fetchCoupons, loadInstamartAddons]);

  const handleApplyCoupon = async (code) => {
    const res = await applyCouponCode(code);
    setCouponMessage(res.applied ? `Applied ${code}: ${res.summary}` : res.summary);
  };

  return (
    <section id="campus-food-hub" className="max-w-7xl mx-auto px-6 lg:px-10 pt-10 pb-6">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ff5200] mb-1">
            <span>Swiggy Food MCP</span>
            <span>•</span>
            <span>Main Gate → {hostelProfile.label}</span>
          </div>
          <h2 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#1C1E26]">
            Order late-night food with Room-Door Relay
          </h2>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#1C1E26] text-white"
                  : "bg-white text-slate-700 hover:bg-orange-50 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.08),0px_0px_0px_1px_rgba(25,28,33,0.08)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Compact AI Result Card (Only appears when user triggers Ask AI in Hero Search) */}
      {aiResult && (
        <div className="mb-7 rounded-3xl border border-transparent [background:linear-gradient(#ffffff,#ffffff)_padding-box,linear-gradient(135deg,rgba(255,82,0,0.36),rgba(255,168,107,0.2),rgba(0,0,0,0.06))_border-box] shadow-[0px_0px_0px_1px_rgba(0,0,0,0.04),0px_6px_16px_-4px_rgba(0,0,0,0.07)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {aiResult.toolsChained.map((tool) => (
                <span
                  key={tool}
                  className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                >
                  <FiCheckCircle className="w-3 h-3 text-emerald-600" />
                  {tool}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setAiResult(null)}
              aria-label="Dismiss AI recommendation"
              className="p-1.5 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-600 cursor-pointer"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-[#FFF8F2] border border-[#ff5200]/20 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[#ff5200] uppercase tracking-wider">
                Swiggy Campus AI Match · {aiResult.restaurant.name}
              </p>
              <h4 className="text-base font-extrabold text-[#1C1E26] mt-0.5">
                {aiResult.item.name} (₹{aiResult.item.price})
              </h4>
              <p className="text-xs text-stone-600 mt-1">
                Auto-applied <strong className="text-[#1C1E26]">{aiResult.couponCode}</strong> (
                <strong className="text-emerald-700">-₹{aiResult.couponSavings}</strong>) — offsets
                your <strong>+₹{aiResult.relayFee} Room-Door Relay fee</strong> and saves{" "}
                <strong className="text-emerald-700">₹{aiResult.netSavingsAfterRelay} net</strong>.
                Delivered total: <strong className="text-[#1C1E26]">₹{aiResult.finalTotal}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => applyAiBundle(aiResult)}
              className="bg-[#1C1E26] hover:bg-black text-white text-xs font-bold px-5 py-3 rounded-xl cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center justify-center transition"
            >
              Build Cart &amp; Open Checkout
            </button>
          </div>
        </div>
      )}

      {/* Campus Restaurant Grid */}
      {restaurants.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center text-slate-500 shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06)]">
          No restaurants matched &ldquo;{searchQuery}&rdquo;. Try searching Biryani, Pizza, or Rolls.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {restaurants.map((rest) => (
            <div
              key={rest.id}
              onClick={() => openRestaurantMenu(rest)}
              className="bg-white rounded-2xl overflow-hidden cursor-pointer group transition-transform duration-200 hover:-translate-y-1 shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_1px_1px_-0.5px_rgba(0,0,0,0.06),0px_3px_3px_-1.5px_rgba(0,0,0,0.06),0px_6px_6px_-3px_rgba(0,0,0,0.06),0px_12px_12px_-6px_rgba(0,0,0,0.06)]"
            >
              <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                <img
                  src={rest.image}
                  alt={rest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute top-3 left-3 bg-[#1C1E26]/85 backdrop-blur-sm text-white text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full">
                  {rest.badge}
                </span>
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                  <span className="text-xs font-bold bg-emerald-600 px-2 py-0.5 rounded-lg inline-flex items-center gap-1">
                    <FiStar className="w-3 h-3 fill-white" />
                    {rest.rating}
                  </span>
                  <span className="text-xs font-semibold inline-flex items-center gap-1">
                    <FiClock className="w-3 h-3" />
                    {rest.deliveryMins}
                  </span>
                </div>
              </div>

              <div className="p-4">
                <h3 className="font-bold text-base text-[#1C1E26] truncate">{rest.name}</h3>
                <p className="text-xs text-slate-500 truncate mt-0.5">
                  {rest.cuisines.join(", ")} • {rest.distance}
                </p>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg inline-flex items-center gap-1">
                    <FiShield className="w-3 h-3" />
                    Relay Ready (+₹15)
                  </span>
                  <span className="text-xs font-bold text-[#ff5200] group-hover:underline whitespace-nowrap">
                    View Menu
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Restaurant Menu Modal */}
      {activeRestaurant && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] w-full max-w-2xl rounded-3xl overflow-hidden shadow-[0_22.3px_17.9px_rgba(0,0,0,0.12),0_41.8px_33.4px_rgba(0,0,0,0.16)] max-h-[88vh] flex flex-col">
            <div className="bg-white px-6 py-5 border-b border-slate-200 flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff5200]">
                  Swiggy Food MCP • Live Menu
                </span>
                <h3 className="text-xl font-extrabold text-[#1C1E26] mt-0.5">
                  {activeRestaurant.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeRestaurant.cuisines.join(", ")} • {activeRestaurant.deliveryMins} •{" "}
                  {activeRestaurant.distance}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRestaurant(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                aria-label="Close menu"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3">
              {activeRestaurant.menu.map((item) => {
                const inCart = cart.find((c) => c.id === item.id);
                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl p-4 flex items-center justify-between gap-4 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.06),0px_0px_0px_1px_rgba(25,28,33,0.07)]"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center ${
                            item.veg ? "border-emerald-600" : "border-red-600"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.veg ? "bg-emerald-600" : "bg-red-600"
                            }`}
                          />
                        </span>
                        {item.bestseller && (
                          <span className="text-[10px] font-bold uppercase tracking-wide text-[#ff5200]">
                            Bestseller
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-sm sm:text-base text-[#1C1E26] mt-1">
                        {item.name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                      <p className="text-sm font-extrabold text-[#1C1E26] mt-1.5">₹{item.price}</p>
                    </div>

                    <div>
                      {inCart ? (
                        <div className="flex items-center gap-3 bg-orange-50 border border-[#ff5200]/30 rounded-xl px-3 py-1.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.id, -1)}
                            className="text-[#ff5200] font-bold cursor-pointer"
                          >
                            <FiMinus className="w-4 h-4" />
                          </button>
                          <span className="text-sm font-extrabold text-[#1C1E26]">
                            {inCart.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.id, 1)}
                            className="text-[#ff5200] font-bold cursor-pointer"
                          >
                            <FiPlus className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addToCart(activeRestaurant, item)}
                          className="px-5 py-2 rounded-xl bg-white hover:bg-orange-50 text-[#ff5200] font-extrabold text-xs border border-[#ff5200]/40 cursor-pointer transition"
                        >
                          ADD +
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {cartItemCount > 0 && (
              <div className="bg-white px-6 py-4 border-t border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">
                    {cartItemCount} item{cartItemCount > 1 ? "s" : ""} in cart
                  </p>
                  <p className="text-lg font-extrabold text-[#1C1E26]">₹{cartSubtotal} + fees</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRestaurant(null);
                    setIsCartOpen(true);
                  }}
                  className="bg-[#ff5200] hover:bg-[#e54900] text-white font-bold text-sm px-6 py-3 rounded-xl cursor-pointer transition whitespace-nowrap inline-flex items-center justify-center"
                >
                  Proceed to Relay Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Slide-Over Cart & Campus Relay Checkout Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="bg-[#FAF8F5] w-full max-w-md h-full flex flex-col shadow-[0_41.8px_33.4px_rgba(0,0,0,0.2)]">
            <div className="bg-white px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FiShoppingBag className="w-5 h-5 text-[#ff5200]" />
                <div>
                  <h3 className="font-extrabold text-base text-[#1C1E26]">Campus Checkout</h3>
                  <p className="text-xs text-slate-500">
                    {hostelProfile.label} • {hostelProfile.zoneLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                aria-label="Close cart"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <p className="text-base font-bold text-[#1C1E26]">Your campus cart is empty</p>
                <p className="text-xs text-slate-500 mt-1">
                  Pick a late-night restaurant to test the 2-OTP Room-Door Relay flow.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    openRestaurantMenu(CAMPUS_RESTAURANTS[0]);
                  }}
                  className="mt-4 bg-[#ff5200] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  Browse Behrouz Biryani
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {/* Cart Items */}
                  <div className="bg-white rounded-2xl p-4 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.06),0px_0px_0px_1px_rgba(25,28,33,0.07)]">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                      {cart[0].restaurantName}
                    </p>
                    <div className="space-y-3">
                      {cart.map((item) => (
                        <div key={item.id} className="flex items-center justify-between gap-2">
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-[#1C1E26]">{item.name}</p>
                            <p className="text-xs text-slate-500">₹{item.price} each</p>
                          </div>
                          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, -1)}
                              className="text-slate-600 cursor-pointer"
                            >
                              <FiMinus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold">{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, 1)}
                              className="text-[#ff5200] cursor-pointer"
                            >
                              <FiPlus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-sm font-bold text-[#1C1E26] w-14 text-right">
                            ₹{item.price * item.qty}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* HERO FEATURE: Room-Door Relay (+₹15) Toggle Card */}
                  <div
                    className={`rounded-2xl p-4 border-2 transition ${
                      relayEnabled
                        ? "bg-orange-50/80 border-[#ff5200]"
                        : "bg-white border-slate-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5 text-amber-700 text-[11px] font-bold">
                          <FiAlertTriangle className="w-3.5 h-3.5" />
                          Main Gate Only after 8 PM ({hostelProfile.walkMins} min walk)
                        </div>
                        <h4 className="font-extrabold text-base text-[#1C1E26] mt-1">
                          Room-Door Relay (+₹15)
                        </h4>
                        <p className="text-xs text-slate-600 mt-0.5">
                          College-ID verified student from{" "}
                          <strong>{hostelProfile.zoneLabel}</strong> brings your sealed bag from
                          Main Gate → <strong>{hostelProfile.room}</strong> via 2-OTP Chain.
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={relayEnabled}
                        onClick={() => setRelayEnabled(!relayEnabled)}
                        className={`w-12 h-7 rounded-full p-1 transition cursor-pointer shrink-0 ${
                          relayEnabled ? "bg-[#ff5200]" : "bg-slate-300"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                            relayEnabled ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    {relayEnabled && (
                      <div className="mt-3 pt-3 border-t border-orange-200/70 space-y-1.5 text-xs text-slate-700">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                            <FiCheckCircle className="w-3.5 h-3.5" />
                            Verified Relay Nearby: {matchedZoneRelay.name} ({matchedZoneRelay.rating}
                            ★)
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600">
                          • <strong>Same-Gender Zone Lock:</strong> Strictly matched within{" "}
                          {hostelProfile.zoneLabel}.
                          <br />• <strong>3-Min Auto-Fallback:</strong> Instant ₹15 refund if no
                          Relay accepts.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Swiggy Instamart MCP — 1-Click Same-Relay Add-on */}
                  <div className="bg-white rounded-2xl p-4 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.06),0px_0px_0px_1px_rgba(25,28,33,0.07)]">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-bold text-[#1C1E26]">
                        Add Drink or Snack · Swiggy Instamart MCP
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full whitespace-nowrap">
                        ₹0 Extra Relay Fee
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {INSTAMART_ADDONS.map((addon) => {
                        const added = cart.some((c) => c.id === addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => addInstamartAddon(addon)}
                            className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                              added
                                ? "bg-emerald-50 border-emerald-300"
                                : "bg-[#FAF8F5] hover:bg-orange-50/60 border-stone-200/80"
                            }`}
                          >
                            <p className="text-[11px] font-bold text-[#1C1E26] line-clamp-1">
                              {addon.name}
                            </p>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-xs font-extrabold text-[#1C1E26]">
                                ₹{addon.price}
                              </span>
                              <span className="text-[10px] font-bold text-[#ff5200]">
                                {added ? "Added" : "+ Add"}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Swiggy Food MCP Coupons */}
                  <div className="bg-white rounded-2xl p-4 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.06),0px_0px_0px_1px_rgba(25,28,33,0.07)]">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-bold text-[#1C1E26] inline-flex items-center gap-1.5">
                        <FiTag className="w-3.5 h-3.5 text-[#ff5200]" />
                        Coupons via Swiggy Food MCP
                      </span>
                      {appliedCoupon && (
                        <span className="text-[11px] font-bold text-emerald-700">
                          {appliedCoupon.code} Applied (-₹{couponSavings})
                        </span>
                      )}
                    </div>
                    <div className="space-y-2">
                      {CAMPUS_COUPONS.map((c) => (
                        <div
                          key={c.code}
                          className="flex items-center justify-between bg-[#FAF8F5] rounded-xl px-3 py-2 border border-slate-200/70"
                        >
                          <div>
                            <p className="text-xs font-extrabold text-[#1C1E26]">{c.code}</p>
                            <p className="text-[11px] text-slate-500">{c.title}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleApplyCoupon(c.code)}
                            className="text-xs font-bold text-[#ff5200] hover:underline cursor-pointer"
                          >
                            {appliedCoupon?.code === c.code ? "Applied" : "Apply"}
                          </button>
                        </div>
                      ))}
                    </div>
                    {couponMessage && (
                      <p className="text-[11px] text-emerald-700 font-semibold mt-2">
                        {couponMessage}
                      </p>
                    )}
                  </div>

                  {/* Optional 1:1 Campus Wallet Redemption on Food */}
                  {walletBalance > 0 && (
                    <label className="flex items-center justify-between bg-white rounded-2xl p-4 cursor-pointer shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.06),0px_0px_0px_1px_rgba(25,28,33,0.07)]">
                      <div>
                        <p className="text-xs font-bold text-[#1C1E26]">
                          Use Swiggy Campus Wallet (₹{walletBalance} avail.)
                        </p>
                        <p className="text-[11px] text-slate-500">
                          1:1 on Food (₹{walletBalance}) • Tip: Worth{" "}
                          <strong className="text-emerald-700">
                            ₹{Math.round(walletBalance * 1.5)} (1.5x)
                          </strong>{" "}
                          on Dineout!
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={useFoodWallet}
                        onChange={(e) => setUseFoodWallet(e.target.checked)}
                        className="w-4 h-4 accent-[#ff5200]"
                      />
                    </label>
                  )}

                  {/* Bill Breakdown */}
                  <div className="bg-white rounded-2xl p-4 space-y-2 text-xs text-slate-600 shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.06),0px_0px_0px_1px_rgba(25,28,33,0.07)]">
                    <div className="flex justify-between">
                      <span>Item Total</span>
                      <span className="font-semibold text-[#1C1E26]">₹{cartSubtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery Fee (Main Gate)</span>
                      <span className="font-semibold text-[#1C1E26]">₹{deliveryFee}</span>
                    </div>
                    {relayEnabled && (
                      <div className="flex justify-between text-[#ff5200] font-semibold">
                        <span>Room-Door Relay ({hostelProfile.room})</span>
                        <span>+₹{relayFee}</span>
                      </div>
                    )}
                    {couponSavings > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Coupon ({appliedCoupon?.code})</span>
                        <span>-₹{couponSavings}</span>
                      </div>
                    )}
                    {foodWalletDiscount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Campus Wallet (1:1 Food)</span>
                        <span>-₹{foodWalletDiscount}</span>
                      </div>
                    )}
                    <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-extrabold text-[#1C1E26]">
                      <span>To Pay</span>
                      <span>₹{grandTotal}</span>
                    </div>
                  </div>
                </div>

                {/* Place Order CTA */}
                <div className="bg-white p-5 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={placeCampusOrder}
                    className="w-full bg-[#ff5200] hover:bg-[#e54900] text-white font-extrabold text-sm py-3.5 rounded-2xl cursor-pointer transition shadow-[0px_4px_12px_rgba(255,82,0,0.3)]"
                  >
                    Place Order • ₹{grandTotal}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
