import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import {
  HOSTEL_PROFILES,
  VERIFIED_RELAYS,
  INITIAL_RELAY_BATCH_ORDERS,
} from "../data/campusData";
import {
  mcpSearchRestaurants,
  mcpGetRestaurantMenu,
  mcpFetchFoodCoupons,
  mcpApplyFoodCoupon,
  runCampusAiFoodAgent,
  mcpSearchInstamartAddons,
  mcpAddInstamartAddon,
  mcpSearchDineoutVenues,
  mcpGetDineoutSlots,
  mcpConfirmDineoutBooking,
  mcpSearchScenesEvents,
  mcpBookScenesTickets,
} from "../services/swiggyMcpClient";

const CampusRelayContext = createContext(null);

export function CampusRelayProvider({ children }) {
  // Navigation: 'home' | 'track' | 'relay' | 'wallet'
  const [activePage, setActivePage] = useState("home");
  const role = activePage === "relay" ? "relay" : "buyer";
  const setRole = useCallback((nextRole) => {
    setActivePage(nextRole === "relay" ? "relay" : "home");
  }, []);

  // Track successful deliveries completed in this session
  const [sessionDeliveredCount, setSessionDeliveredCount] = useState(0);

  // Buyer's hostel & gender zone
  const [hostelProfile, setHostelProfile] = useState(HOSTEL_PROFILES[0]);

  // Search & category filter + integrated Campus AI state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  // Selected restaurant drawer & cart
  const [activeRestaurant, setActiveRestaurant] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponSavings, setCouponSavings] = useState(0);
  const [relayEnabled, setRelayEnabled] = useState(true);
  const [useFoodWallet, setUseFoodWallet] = useState(false);

  // Active Buyer Order State Machine:
  // null | 'matching' | 'fallback_refunded' | 'matched_gate' | 'relay_walking' | 'delivered_locked'
  const [activeOrder, setActiveOrder] = useState(null);

  // Student Relay Batch Orders (same-gender + cross-gender demo)
  const [relayOrders, setRelayOrders] = useState(INITIAL_RELAY_BATCH_ORDERS);

  // Swiggy Campus Wallet (starts at ₹75 so 3 drops = ₹120 = ₹180 Dineout!)
  const [walletBalance, setWalletBalance] = useState(75);
  const [walletHistory, setWalletHistory] = useState([
    {
      id: "wh-1",
      title: "3 Hostel B Batched Drops (Yesterday)",
      amount: +45,
      type: "earn",
      time: "Yesterday, 10:42 PM",
    },
    {
      id: "wh-2",
      title: "2 Hostel B Drops (Mon Night)",
      amount: +30,
      type: "earn",
      time: "Mon, 11:15 PM",
    },
  ]);

  // Dineout & Scenes Booking Modals (for 1.5x Campus Wallet redemption)
  const [dineoutModalRest, setDineoutModalRest] = useState(null);
  const [dineoutBookings, setDineoutBookings] = useState([]);
  const [scenesModalOpen, setScenesModalOpen] = useState(false);

  // Live Swiggy MCP Trace Logs
  const [mcpLogs, setMcpLogs] = useState([]);
  const pushMcpTrace = useCallback((entry) => {
    setMcpLogs((prev) => [entry, ...prev].slice(0, 25));
  }, []);

  // Current verified Relay for the active hostel's gender zone
  const matchedZoneRelay = useMemo(
    () => VERIFIED_RELAYS[hostelProfile.zone],
    [hostelProfile.zone]
  );

  // Cart totals
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );
  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );
  const foodWalletDiscount = useMemo(() => {
    if (!useFoodWallet || walletBalance <= 0) return 0;
    const afterCoupon = Math.max(0, cartSubtotal - couponSavings);
    return Math.min(walletBalance, afterCoupon);
  }, [useFoodWallet, walletBalance, cartSubtotal, couponSavings]);

  const deliveryFee = cartSubtotal > 0 ? 29 : 0;
  const relayFee = cartSubtotal > 0 && relayEnabled ? 15 : 0;
  const grandTotal = Math.max(
    0,
    cartSubtotal - couponSavings - foodWalletDiscount + deliveryFee + relayFee
  );

  // Cart helpers
  const addToCart = useCallback((restaurant, menuItem) => {
    setCart((prev) => {
      // If adding from a different restaurant, switch smoothly
      const sameRest = prev.length === 0 || prev[0].restaurantId === restaurant.id;
      const base = sameRest ? prev : [];
      const existing = base.find((i) => i.id === menuItem.id);
      if (existing) {
        return base.map((i) => (i.id === menuItem.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...base,
        {
          ...menuItem,
          qty: 1,
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
        },
      ];
    });
  }, []);

  const addInstamartAddon = useCallback(
    async (addon) => {
      await mcpAddInstamartAddon(addon, pushMcpTrace);
      setCart((prev) => {
        const existing = prev.find((i) => i.id === addon.id);
        if (existing) {
          return prev.map((i) => (i.id === addon.id ? { ...i, qty: i.qty + 1 } : i));
        }
        return [
          ...prev,
          {
            id: addon.id,
            name: `${addon.name} (Instamart)`,
            price: addon.price,
            qty: 1,
            isInstamart: true,
            restaurantId: prev[0]?.restaurantId || "instamart",
            restaurantName: prev[0]?.restaurantName || "Swiggy Instamart",
          },
        ];
      });
    },
    [pushMcpTrace]
  );

  const loadInstamartAddons = useCallback(async () => {
    return await mcpSearchInstamartAddons("late night campus drinks snacks", pushMcpTrace);
  }, [pushMcpTrace]);

  const applyAiBundle = useCallback(({ restaurant, item, couponCode, couponSavings: savings }) => {
    setCart([
      {
        ...item,
        qty: 1,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
      },
    ]);
    setAppliedCoupon({ code: couponCode });
    setCouponSavings(savings);
    setRelayEnabled(true);
    setIsCartOpen(true);
  }, []);

  const runAiSearch = useCallback(
    async (customPrompt) => {
      const q = (customPrompt ?? searchQuery).trim() ||
        `Veg meal under ₹200 for ${hostelProfile.label} — cover my ₹15 Relay fee`;
      setSearchQuery(q);
      setAiLoading(true);
      try {
        const res = await runCampusAiFoodAgent(
          { prompt: q, hostelLabel: hostelProfile.label },
          pushMcpTrace
        );
        setAiResult(res);
        const el = document.getElementById("campus-food-hub");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      } finally {
        setAiLoading(false);
      }
    },
    [searchQuery, hostelProfile.label, pushMcpTrace]
  );

  const searchDineoutSquad = useCallback(
    async ({ partySize, budgetPerHead }) => {
      return await mcpSearchDineoutVenues({ partySize, budgetPerHead }, pushMcpTrace);
    },
    [pushMcpTrace]
  );

  const updateCartQty = useCallback((itemId, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === itemId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }, []);

  const openRestaurantMenu = useCallback(
    async (restaurant) => {
      setActiveRestaurant(restaurant);
      await mcpGetRestaurantMenu(restaurant.id, pushMcpTrace);
    },
    [pushMcpTrace]
  );

  const searchFood = useCallback(
    async (q, cat) => {
      return await mcpSearchRestaurants({ query: q, category: cat }, pushMcpTrace);
    },
    [pushMcpTrace]
  );

  const fetchCoupons = useCallback(async () => {
    return await mcpFetchFoodCoupons(cartSubtotal, pushMcpTrace);
  }, [cartSubtotal, pushMcpTrace]);

  const applyCouponCode = useCallback(
    async (code) => {
      const res = await mcpApplyFoodCoupon(code, cartSubtotal, pushMcpTrace);
      if (res.data?.applied) {
        setAppliedCoupon(res.data.coupon);
        setCouponSavings(res.data.savings);
      }
      return res.data;
    },
    [cartSubtotal, pushMcpTrace]
  );

  // Place Order -> Starts Campus Relay 2-OTP Flow
  const placeCampusOrder = useCallback(() => {
    if (cart.length === 0) return;
    const orderId = `ORD-${Math.floor(8900 + Math.random() * 900)}`;
    const gateOtp = "7392";
    const roomOtp = "4821";
    const itemsSummary = cart.map((i) => `${i.name} × ${i.qty}`).join(", ");
    const restName = cart[0].restaurantName;

    if (foodWalletDiscount > 0) {
      setWalletBalance((w) => Math.max(0, w - foodWalletDiscount));
      setWalletHistory((prev) => [
        {
          id: `wh-${Date.now()}`,
          title: `1:1 Food Redemption (${restName})`,
          amount: -foodWalletDiscount,
          type: "spend_food",
          time: "Just now",
        },
        ...prev,
      ]);
    }

    const newOrder = {
      id: orderId,
      buyerName: "You",
      restaurant: restName,
      itemsSummary,
      totalPaid: grandTotal,
      hostel: hostelProfile.hostel,
      room: hostelProfile.room,
      zone: hostelProfile.zone,
      zoneLabel: hostelProfile.zoneLabel,
      relayEnabled,
      relayFeeRefunded: false,
      riderName: "Suresh Kumar (Swiggy Rider)",
      relay: matchedZoneRelay,
      gateOtp,
      roomOtp,
      status: relayEnabled ? "matching" : "standard_gate",
      placedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setActiveOrder(newOrder);
    if (relayEnabled) {
      setRelayOrders((orders) => [
        {
          id: orderId,
          buyerName: "You (Live Order)",
          restaurant: restName,
          itemsSummary,
          hostel: hostelProfile.hostel,
          room: hostelProfile.room,
          zone: hostelProfile.zone,
          riderName: "Suresh Kumar",
          gateOtp,
          roomOtp,
          payout: 15,
          status: "awaiting",
          riderEtaMins: 4,
          isLiveBuyerOrder: true,
        },
        ...orders,
      ]);
    }
    setCart([]);
    setAppliedCoupon(null);
    setCouponSavings(0);
    setUseFoodWallet(false);
    setIsCartOpen(false);
    setActiveRestaurant(null);
    setActivePage("track");
  }, [
    cart,
    foodWalletDiscount,
    grandTotal,
    hostelProfile,
    relayEnabled,
    matchedZoneRelay,
  ]);

  // Relay Action: Pick an awaiting order -> Reveals Gate OTP 1 & syncs Buyer View
  const pickRelayOrder = useCallback((orderId) => {
    setRelayOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: "matched_gate" } : o))
    );
    setActiveOrder((prev) =>
      prev && prev.id === orderId ? { ...prev, status: "matched_gate" } : prev
    );
  }, []);

  // Buyer/Demo Action: Match Relay (5-min pre-arrival)
  const confirmRelayMatch = useCallback(() => {
    setActiveOrder((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, status: "matched_gate" };
      setRelayOrders((orders) => {
        if (orders.some((o) => o.id === prev.id)) {
          return orders.map((o) =>
            o.id === prev.id ? { ...o, status: "matched_gate" } : o
          );
        }
        return [
          {
            id: prev.id,
            buyerName: "You (Live Order)",
            restaurant: prev.restaurant,
            itemsSummary: prev.itemsSummary,
            hostel: prev.hostel,
            room: prev.room,
            zone: prev.zone,
            riderName: "Suresh Kumar",
            gateOtp: prev.gateOtp,
            roomOtp: prev.roomOtp,
            payout: 15,
            status: "matched_gate",
            riderEtaMins: 1,
            isLiveBuyerOrder: true,
          },
          ...orders,
        ];
      });
      return updated;
    });
  }, []);

  // Buyer/Demo Action: Simulate 3-Min Auto-Fallback (instant ₹15 refund)
  const triggerAutoFallback = useCallback(() => {
    setActiveOrder((prev) =>
      prev
        ? {
            ...prev,
            status: "fallback_refunded",
            relayFeeRefunded: true,
          }
        : prev
    );
  }, []);

  // OTP 1 Verification at Main Gate (switches tracking from Rider -> Student Relay)
  const verifyGateOtp = useCallback((orderId, enteredOtp) => {
    let ok = false;
    setRelayOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId && o.gateOtp === enteredOtp.trim()) {
          ok = true;
          return { ...o, status: "relay_walking" };
        }
        return o;
      })
    );
    setActiveOrder((prev) => {
      if (prev && prev.id === orderId && prev.gateOtp === enteredOtp.trim()) {
        ok = true;
        return { ...prev, status: "relay_walking" };
      }
      return prev;
    });
    return ok;
  }, []);

  // OTP 2 Verification at Room Door (Privacy Auto-Lock + Instant ₹15 Credit)
  const verifyRoomOtp = useCallback((orderId, enteredOtp) => {
    let ok = false;
    let earnedOrder = null;

    setRelayOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId && o.roomOtp === enteredOtp.trim()) {
          ok = true;
          earnedOrder = o;
          return { ...o, status: "delivered_locked" };
        }
        return o;
      })
    );

    setActiveOrder((prev) => {
      if (prev && prev.id === orderId && prev.roomOtp === enteredOtp.trim()) {
        ok = true;
        earnedOrder = earnedOrder || prev;
        return { ...prev, status: "delivered_locked" };
      }
      return prev;
    });

    if (ok) {
      setSessionDeliveredCount((c) => c + 1);
      setWalletBalance((w) => w + 15);
      setWalletHistory((prev) => [
        {
          id: `wh-${Date.now()}`,
          title: `Room-Door Drop (${earnedOrder?.hostel || "Hostel B"}, ${
            earnedOrder?.room || "Room 304"
          })`,
          amount: +15,
          type: "earn",
          time: "Just now",
        },
        ...prev,
      ]);
    }
    return ok;
  }, []);

  // Dineout 1.5x Booking Modal helpers
  const openDineoutBooking = useCallback(
    async (restaurant) => {
      setDineoutModalRest(restaurant);
      await mcpGetDineoutSlots(restaurant?.info?.id || "dine-1", 4, pushMcpTrace);
    },
    [pushMcpTrace]
  );

  const confirmDineoutWithWallet = useCallback(
    async ({ restaurant, slot, partySize, walletToUse }) => {
      const dineoutValue = Math.round(walletToUse * 1.5);
      const res = await mcpConfirmDineoutBooking(
        {
          restaurantName: restaurant?.info?.name,
          slot,
          partySize,
          walletUsed: walletToUse,
          dineoutCreditValue: dineoutValue,
        },
        pushMcpTrace
      );

      if (walletToUse > 0) {
        setWalletBalance((w) => Math.max(0, w - walletToUse));
        setWalletHistory((prev) => [
          {
            id: `wh-${Date.now()}`,
            title: `1.5x Dineout Boost at ${restaurant?.info?.name} (₹${walletToUse} → ₹${dineoutValue} off)`,
            amount: -walletToUse,
            type: "spend_dineout",
            time: "Just now",
          },
          ...prev,
        ]);
      }

      const booking = {
        bookingId: res.data?.bookingId,
        restaurantName: restaurant?.info?.name,
        slot,
        partySize,
        walletUsed: walletToUse,
        dineoutSavings: dineoutValue,
      };
      setDineoutBookings((prev) => [booking, ...prev]);
      return booking;
    },
    [pushMcpTrace]
  );

  // Swiggy Scenes 1.5x Booking Modal helpers
  const openScenesBooking = useCallback(async () => {
    setScenesModalOpen(true);
    await mcpSearchScenesEvents("weekend student comedy music", pushMcpTrace);
  }, [pushMcpTrace]);

  const confirmScenesWithWallet = useCallback(
    async ({ event, tickets, walletToUse }) => {
      const scenesValue = Math.round(walletToUse * 1.5);
      const res = await mcpBookScenesTickets(
        {
          eventTitle: event.title,
          date: event.date,
          tickets,
          walletUsed: walletToUse,
          scenesCreditValue: scenesValue,
        },
        pushMcpTrace
      );

      if (walletToUse > 0) {
        setWalletBalance((w) => Math.max(0, w - walletToUse));
        setWalletHistory((prev) => [
          {
            id: `wh-${Date.now()}`,
            title: `1.5x Scenes Boost: ${event.title} (₹${walletToUse} → ₹${scenesValue} off)`,
            amount: -walletToUse,
            type: "spend_scenes",
            time: "Just now",
          },
          ...prev,
        ]);
      }

      return {
        ticketId: res.data?.ticketId,
        eventTitle: event.title,
        date: event.date,
        tickets,
        walletUsed: walletToUse,
        scenesSavings: scenesValue,
      };
    },
    [pushMcpTrace]
  );

  const value = {
    activePage,
    setActivePage,
    role,
    setRole,
    hostelProfile,
    setHostelProfile,
    matchedZoneRelay,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    aiLoading,
    aiResult,
    setAiResult,
    runAiSearch,
    activeRestaurant,
    setActiveRestaurant,
    openRestaurantMenu,
    searchFood,
    isCartOpen,
    setIsCartOpen,
    cart,
    addToCart,
    addInstamartAddon,
    loadInstamartAddons,
    applyAiBundle,
    searchDineoutSquad,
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
    placeCampusOrder,
    activeOrder,
    setActiveOrder,
    confirmRelayMatch,
    triggerAutoFallback,
    relayOrders,
    pickRelayOrder,
    verifyGateOtp,
    verifyRoomOtp,
    sessionDeliveredCount,
    walletBalance,
    walletHistory,
    dineoutModalRest,
    setDineoutModalRest,
    openDineoutBooking,
    confirmDineoutWithWallet,
    dineoutBookings,
    scenesModalOpen,
    setScenesModalOpen,
    openScenesBooking,
    confirmScenesWithWallet,
    mcpLogs,
    pushMcpTrace,
  };

  return (
    <CampusRelayContext.Provider value={value}>
      {children}
    </CampusRelayContext.Provider>
  );
}

export function useCampusRelay() {
  const ctx = useContext(CampusRelayContext);
  if (!ctx) throw new Error("useCampusRelay must be used within CampusRelayProvider");
  return ctx;
}
