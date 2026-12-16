import { CAMPUS_RESTAURANTS, CAMPUS_COUPONS, DINEOUT_SLOTS } from "../data/campusData";
import { dineoutRestaurants } from "../../Utils/DineData";

const MCP_PROXY_URL = "http://localhost:4001/api/mcp/call";

const ENDPOINT_MAP = {
  food: "https://mcp.swiggy.com/food",
  dineout: "https://mcp.swiggy.com/dineout",
  im: "https://mcp.swiggy.com/im",
};

/**
 * Invokes Swiggy MCP via local proxy (if running & OAuth-authenticated)
 * with seamless fallback to campus MCP data so the prototype never fails.
 */
async function invokeSwiggyMcp(domain, tool, args, localResolver, onTrace) {
  const started = performance.now();
  let mode = "campus-mcp";
  let liveResult = null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 700);
    const res = await fetch(MCP_PROXY_URL, {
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
    // Proxy not running locally — cleanly run local Campus MCP resolver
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
      summary:
        Array.isArray(resolved)
          ? `${resolved.length} results`
          : resolved?.summary || "200 OK",
    });
  }

  return { data: resolved, mode, latencyMs };
}

export async function mcpSearchRestaurants({ query = "", category = "" }, onTrace) {
  return invokeSwiggyMcp(
    "food",
    "search_restaurants",
    { query: query || "campus late-night", category: category || "all" },
    () => {
      const q = query.trim().toLowerCase();
      const cat = category.trim().toLowerCase();
      return CAMPUS_RESTAURANTS.filter((r) => {
        const matchesCat =
          !cat ||
          cat === "all" ||
          r.category.toLowerCase().includes(cat) ||
          r.cuisines.some((c) => c.toLowerCase().includes(cat));
        const matchesQuery =
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
          r.menu.some((m) => m.name.toLowerCase().includes(q));
        return matchesCat && matchesQuery;
      });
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
      const rest = CAMPUS_RESTAURANTS.find((r) => r.id === restaurantId) || CAMPUS_RESTAURANTS[0];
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

export async function mcpSearchDineoutVenues(query = "", onTrace) {
  return invokeSwiggyMcp(
    "dineout",
    "search_venues",
    { query: query || "student weekend dineout", offer_boost: "1.5x_campus_wallet" },
    () => dineoutRestaurants.slice(0, 8),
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
