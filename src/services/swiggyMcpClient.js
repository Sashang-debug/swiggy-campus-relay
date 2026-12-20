import {
  CAMPUS_RESTAURANTS,
  CAMPUS_COUPONS,
  DINEOUT_SLOTS,
  INSTAMART_ADDONS,
  SCENES_EVENTS,
} from "../data/campusData";
import { dineoutRestaurants } from "../../Utils/DineData";

const MCP_PROXY_BASE = "http://localhost:4001/api/mcp";
const IS_LOCAL_HOST =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const ENDPOINT_MAP = {
  food: "https://mcp.swiggy.com/food",
  im: "https://mcp.swiggy.com/im",
  dineout: "https://mcp.swiggy.com/dineout",
  scenes: "https://mcp.swiggy.com/scenes",
};

export async function getMcpConnectionStatus() {
  if (!IS_LOCAL_HOST) {
    return { status: "ok", connected: false, mode: "campus-sandbox" };
  }
  try {
    const res = await fetch(`${MCP_PROXY_BASE}/health`);
    if (res.ok) return await res.json();
  } catch {
    // proxy offline
  }
  return { status: "offline", connected: false, mode: "campus-sandbox" };
}

export async function setMcpBearerToken(token) {
  const res = await fetch(`${MCP_PROXY_BASE}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  return await res.json();
}

export function getMcpOAuthStartUrl(domain = "food") {
  return `${MCP_PROXY_BASE}/oauth/start?domain=${encodeURIComponent(domain)}`;
}

async function invokeSwiggyMcp(domain, tool, args, localResolver, onTrace) {
  const started = performance.now();
  let mode = "campus-mcp";
  let liveResult = null;

  if (IS_LOCAL_HOST) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 900);
      const res = await fetch(`${MCP_PROXY_BASE}/call`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain, tool, arguments: args }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (data.mode === "live-swiggy-mcp" && data.result) {
          mode = "live-swiggy-mcp";
          liveResult = data.result;
        }
      }
    } catch {
      // Graceful local Campus MCP fallback
    }
  }

  const resolved = liveResult || localResolver(args);
  const latencyMs = Math.max(42, Math.round(performance.now() - started));

  if (typeof onTrace === "function") {
    onTrace({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      domain,
      endpoint: ENDPOINT_MAP[domain],
      tool,
      args,
      mode,
      latencyMs,
      summary: Array.isArray(resolved)
        ? `${resolved.length} results`
        : resolved?.summary || "200 OK",
    });
  }

  return { data: resolved, mode, latencyMs };
}

// ============================================================
// 1. SWIGGY FOOD MCP (mcp.swiggy.com/food)
// ============================================================
export async function mcpGetAddresses(hostelLabel, onTrace) {
  return invokeSwiggyMcp(
    "food",
    "get_addresses",
    { campus_pin: hostelLabel },
    () => ({
      address: `${hostelLabel} (Main Gate Relay Enabled)`,
      summary: `Pin: ${hostelLabel}`,
    }),
    onTrace
  );
}

export async function mcpSearchRestaurants({ query = "", category = "" }, onTrace) {
  return invokeSwiggyMcp(
    "food",
    "search_restaurants",
    { query: query || "campus late-night", category: category || "all" },
    () => {
      const q = query.trim().toLowerCase();
      const cat = category.trim().toLowerCase();

      // Detect natural-language AI prompts and match by food/diet keywords
      const foodKeywords = ["biryani", "wrap", "roll", "pizza", "burger", "coffee", "paneer", "chicken", "fries"];
      const matchedKeywords = foodKeywords.filter((kw) => q.includes(kw));
      const isNaturalLanguage =
        q.split(/\s+/).length >= 3 ||
        q.includes("under") ||
        q.includes("coupon") ||
        q.includes("relay") ||
        q.includes("offer");

      const results = CAMPUS_RESTAURANTS.filter((r) => {
        const matchesCat =
          !cat ||
          cat === "all" ||
          r.category.toLowerCase().includes(cat) ||
          r.cuisines.some((c) => c.toLowerCase().includes(cat));
        if (!matchesCat) return false;
        if (!q) return true;

        const haystack = [
          r.name,
          ...r.cuisines,
          ...r.menu.map((m) => m.name),
        ]
          .join(" ")
          .toLowerCase();

        if (matchedKeywords.length > 0) {
          return matchedKeywords.some((kw) => haystack.includes(kw));
        }
        if (isNaturalLanguage) {
          // Broad budget/diet query like "Veg meal under ₹200" -> show all matching restaurants
          return true;
        }
        return haystack.includes(q);
      });

      return results;
    },
    onTrace
  );
}

export async function mcpGetRestaurantMenu(restaurantId, onTrace) {
  return invokeSwiggyMcp(
    "food",
    "get_restaurant_menu",
    { restaurant_id: restaurantId },
    () => {
      const rest =
        CAMPUS_RESTAURANTS.find((r) => r.id === restaurantId) || CAMPUS_RESTAURANTS[0];
      return { restaurant: rest, items: rest.menu, summary: `${rest.menu.length} menu items` };
    },
    onTrace
  );
}

export async function mcpFetchFoodCoupons(cartTotal, onTrace) {
  return invokeSwiggyMcp(
    "food",
    "fetch_food_coupons",
    { cart_total: cartTotal, segment: "swiggy_student_rewards" },
    () => CAMPUS_COUPONS,
    onTrace
  );
}

export async function mcpApplyFoodCoupon(code, cartTotal, onTrace) {
  return invokeSwiggyMcp(
    "food",
    "apply_food_coupon",
    { coupon_code: code, cart_total: cartTotal },
    () => {
      const c = CAMPUS_COUPONS.find((x) => x.code === code);
      if (!c || cartTotal < c.minCart) {
        return { applied: false, savings: 0, summary: "Min cart not met" };
      }
      const savings = c.discountPct
        ? Math.min(c.maxDiscount, Math.round((cartTotal * c.discountPct) / 100))
        : c.discount;
      return { applied: true, coupon: c, savings, summary: `Saved ₹${savings}` };
    },
    onTrace
  );
}

/**
 * Multi-Tool Chained Campus AI Agent (Chains 4 Swiggy Food MCP tools automatically!)
 */
export async function runCampusAiFoodAgent({ prompt, hostelLabel }, onTrace) {
  const q = prompt.toLowerCase();
  const wantsVeg = q.includes("veg") && !q.includes("non-veg") && !q.includes("non veg");
  const wantsNonVeg = q.includes("non-veg") || q.includes("non veg") || q.includes("chicken");
  const budgetMatch = q.match(/(\d{3})/);
  const maxBudget = budgetMatch ? Number(budgetMatch[1]) : 220;

  let queryHint = "";
  if (q.includes("pizza")) queryHint = "pizza";
  else if (q.includes("biryani")) queryHint = "biryani";
  else if (q.includes("wrap") || q.includes("roll")) queryHint = "roll";
  else if (q.includes("burger")) queryHint = "burger";

  // Tool 1: get_addresses
  await mcpGetAddresses(hostelLabel, onTrace);

  // Tool 2: search_restaurants
  const restRes = await mcpSearchRestaurants({ query: queryHint, category: "All" }, onTrace);
  const candidates =
    Array.isArray(restRes.data) && restRes.data.length > 0
      ? restRes.data
      : CAMPUS_RESTAURANTS;

  // Tool 3: get_restaurant_menu for top matching restaurant
  const pickedRest = candidates[0];
  const menuRes = await mcpGetRestaurantMenu(pickedRest.id, onTrace);
  const menuItems = menuRes.data?.items || pickedRest.menu;

  const filteredItems = menuItems.filter((item) => {
    if (wantsVeg && !item.veg) return false;
    if (wantsNonVeg && item.veg) return false;
    return true;
  });

  const bestItem =
    filteredItems.find((i) => i.price <= maxBudget + 30) ||
    filteredItems[0] ||
    menuItems[0];

  // Tool 4: fetch_food_coupons + apply_food_coupon to offset +₹15 Relay fee
  await mcpFetchFoodCoupons(bestItem.price, onTrace);
  const bestCouponCode = bestItem.price >= 199 ? "NIGHTBITE" : "CAMPUS50";
  const couponRes = await mcpApplyFoodCoupon(bestCouponCode, bestItem.price, onTrace);

  const savings = couponRes.data?.savings || 50;
  const deliveryFee = 29;
  const relayFee = 15;
  const finalTotal = Math.max(0, bestItem.price + deliveryFee + relayFee - savings);

  return {
    restaurant: pickedRest,
    item: bestItem,
    couponCode: bestCouponCode,
    couponSavings: savings,
    relayFee,
    netSavingsAfterRelay: savings - relayFee,
    finalTotal,
    toolsChained: [
      "food.get_addresses",
      "food.search_restaurants",
      "food.get_restaurant_menu",
      "food.fetch_food_coupons",
      "food.apply_food_coupon",
    ],
  };
}

// ============================================================
// 2. SWIGGY INSTAMART MCP (mcp.swiggy.com/im)
// ============================================================
export async function mcpSearchInstamartAddons(query = "late night snacks drinks", onTrace) {
  return invokeSwiggyMcp(
    "im",
    "search_products",
    { query, bundle_mode: "same_relay_trip" },
    () => INSTAMART_ADDONS,
    onTrace
  );
}

export async function mcpAddInstamartAddon(addon, onTrace) {
  return invokeSwiggyMcp(
    "im",
    "update_cart",
    { sku_id: addon.id, name: addon.name, qty: 1, relay_bundle: true },
    () => ({ added: true, addon, summary: `Added ${addon.name} (₹${addon.price})` }),
    onTrace
  );
}

// ============================================================
// 3. SWIGGY DINEOUT MCP (mcp.swiggy.com/dineout)
// ============================================================
export async function mcpSearchDineoutVenues({ partySize = 4, budgetPerHead = 500 }, onTrace) {
  return invokeSwiggyMcp(
    "dineout",
    "search_venues",
    {
      party_size: partySize,
      max_budget_per_head: budgetPerHead,
      boost: "1.5x_campus_wallet",
    },
    () => {
      // Rank top 3 venues with strong ratings & offers
      return dineoutRestaurants.slice(0, 3).map((r) => {
        const costText = r?.info?.costForTwo || "₹1200 for two";
        const numMatch = costText.match(/(\d+)/);
        const estPerHead = numMatch ? Math.round(Number(numMatch[1]) / 2) : 500;
        return {
          ...r,
          estPerHead,
          offerText:
            r?.info?.offerInfoV2?.otherOffers?.offers?.[0]?.header || "FLAT 25% OFF",
        };
      });
    },
    onTrace
  );
}

export async function mcpGetDineoutSlots(restaurantId, partySize, onTrace) {
  return invokeSwiggyMcp(
    "dineout",
    "get_available_slots",
    { restaurant_id: restaurantId, party_size: partySize },
    () => ({ slots: DINEOUT_SLOTS, summary: `${DINEOUT_SLOTS.length} live slots` }),
    onTrace
  );
}

export async function mcpConfirmDineoutBooking(
  { restaurantName, slot, partySize, walletUsed, dineoutCreditValue },
  onTrace
) {
  return invokeSwiggyMcp(
    "dineout",
    "create_booking",
    {
      restaurant: restaurantName,
      slot,
      party_size: partySize,
      campus_wallet_redeemed: walletUsed,
      dineout_1_5x_value: dineoutCreditValue,
    },
    () => ({
      bookingId: `SWG-DN-${Math.floor(100000 + Math.random() * 900000)}`,
      status: "CONFIRMED",
      summary: `Booked ${partySize} seats (${slot})`,
    }),
    onTrace
  );
}

// ============================================================
// 4. SWIGGY SCENES MCP (mcp.swiggy.com/scenes)
// ============================================================
export async function mcpSearchScenesEvents(query = "weekend campus events", onTrace) {
  return invokeSwiggyMcp(
    "scenes",
    "search_events",
    { query, boost: "1.5x_campus_wallet" },
    () => SCENES_EVENTS,
    onTrace
  );
}

export async function mcpBookScenesTickets(
  { eventTitle, date, tickets, walletUsed, scenesCreditValue },
  onTrace
) {
  return invokeSwiggyMcp(
    "scenes",
    "book_tickets",
    {
      event: eventTitle,
      date,
      tickets,
      campus_wallet_redeemed: walletUsed,
      scenes_1_5x_value: scenesCreditValue,
    },
    () => ({
      ticketId: `SWG-SC-${Math.floor(100000 + Math.random() * 900000)}`,
      status: "CONFIRMED",
      summary: `Booked ${tickets} ticket${tickets > 1 ? "s" : ""} (${date})`,
    }),
    onTrace
  );
}
