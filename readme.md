<div align="center">

<img src="Utils/swiggy.png" alt="Swiggy Campus Relay" width="220" />

# Swiggy Campus Relay

**Solving the Last-300-Meters Hostel Delivery Bottleneck with Zero Gate Hardware & a 4-Vertical Swiggy MCP Flywheel**

*Built for **Swiggy Food for Thought 2.0***

[![Live Demo](https://img.shields.io/badge/Live_Demo-swiggy--campus--relay.vercel.app-FF5200?style=for-the-badge&logo=vercel&logoColor=white)](https://swiggy-campus-relay.vercel.app)
[![React 19](https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Swiggy MCP](https://img.shields.io/badge/Swiggy_MCP-4_Verticals-1C1E26?style=for-the-badge)](https://mcp.swiggy.com)

[Live Production App](https://swiggy-campus-relay.vercel.app) · [90-Second Judge Walkthrough](#90-second-judge-walkthrough) · [Swiggy MCP Architecture](#4-vertical-swiggy-mcp-integration) · [Local Setup](#local-development)

</div>

---

https://github.com/user-attachments/assets/f9092fd9-152d-42a3-99a3-7b44e205f178

## The Problem vs. Swiggy Campus Relay

After 8 PM on most Indian residential college campuses, delivery partners are restricted to the **Main Gate**. Students face a 15–20 minute late-night walk—causing cart abandonment—while Swiggy delivery riders lose 10–15 minutes per order waiting at the gate during peak dinner hours.

**Swiggy Campus Relay** solves this with a **₹0-CAPEX peer relay software layer** that matches College-ID-verified hostel-mates already near the gate to carry tamper-sealed bags to the room door for **+₹15**, recycling 100% of relay payouts back into Swiggy via a **1.5x closed-loop Campus Wallet**.

| Dimension | Current Campus Flow | Swiggy Campus Relay |
| :--- | :--- | :--- |
| **Gate Hardware CAPEX** | Lockers / drop-boxes (`₹30k–₹1L+` / gate) | **₹0 CAPEX** (pure software + tamper-sealed bag) |
| **Rider Gate Turnaround** | `10–15 mins` waiting for student to walk | **`~30 secs`** via 5-min pre-arrival match & Gate OTP 1 |
| **Student Walk** | `15–20 mins` round trip past 8 PM | **`0 mins`** — delivered straight to the room door |
| **Unmatched Reliability** | Rider wait / manual cancellation | **3-Min Auto-Fallback** (instant `₹15` refund + early gate alert) |
| **Safety & Privacy** | Exposed phone numbers & manual coordination | **Same-Gender Zone Lock**, number-masked call/chat & **Privacy Auto-Lock** |
| **Payout Retention** | Cash leakage if paid to bank | **100% Closed-Loop** (`1:1` Food, **`1.5x`** on Dineout & Scenes) |

---

## System Architecture & 2-OTP Security Flow

```mermaid
sequenceDiagram
    autonumber
    actor Buyer as Buyer (Hostel B, Room 304)
    participant App as Swiggy Campus Relay + MCP
    actor Rider as Swiggy Rider (Main Gate)
    actor Relay as Student Relay (Same-Gender Zone)

    Buyer->>App: Select Hostel Zone + Ask AI (5 Food MCP tools) + Opt-in Relay (+₹15)
    Note over App: T-5 mins before rider arrival: broadcast to same-gender zone only
    alt Relay accepts within 3 mins
        Relay->>App: Tap "Pick Order" → Unlocks Gate OTP 1 (7392)
        Relay->>Rider: Show OTP 1 at Main Gate → Collect tamper-sealed bag
        Note over Rider: Rider departs in ~30 seconds
        App-->>Buyer: Live tracking flips to Student Relay (Walking Pin + Masked Chat + Room OTP 2)
        Relay->>Buyer: Deliver sealed bag at Room 304 → Verify Room OTP 2 (4821)
        App->>App: Instant Privacy Auto-Lock (disables location, chat & call permanently)
        App->>Relay: Credit +₹15 to Campus Wallet (₹22.50 value on Dineout & Scenes)
    else No Relay accepts within 3 mins
        App-->>Buyer: 3-Min Auto-Fallback → Instant ₹15 refund + early heads-up to walk to gate
    end
```

---

## Core Product Features

- **Direct 2-OTP Security Chain (`₹0` Hardware):** No lockers or gate infrastructure required. `OTP 1` stays hidden until a Relay commits via **Pick Order** and verifies bag pickup from the Swiggy rider at the Main Gate; `OTP 2` releases payout only upon room-door handoff.
- **Strict Same-Gender Hostel Zone Lock:** Relays only view and batch orders within their own and adjacent same-gender hostel blocks (e.g., carrying 3 bags in one 5-minute walk earns `₹45`). Cross-gender hostel orders are completely hidden with zero metadata leakage.
- **3-Minute Auto-Fallback Guard:** If no Relay accepts within 3 minutes, the `+₹15` fee refunds automatically and the buyer gets an early heads-up—guaranteeing zero failed orders.
- **Live Walking Pin, Masked Call/Chat & Instant Privacy Auto-Lock:** Once `OTP 1` is verified, buyer tracking transitions from the Swiggy rider to the Student Relay with an animated route pin and number-masked in-app chat/call. The instant `OTP 2` is confirmed, location sharing and messaging lock permanently.
- **1.5x Closed-Loop Campus Wallet:** Dedicated wallet page where relay earnings remain inside the Swiggy ecosystem—redeemable **1:1 on Swiggy Food** (`₹90 = ₹90`) or at **1.5x value on Swiggy Dineout & Swiggy Scenes** (`₹90 = ₹135`), driving zero-CAC weekend acquisition across Swiggy's high-margin verticals.

---

## 4-Vertical Swiggy MCP Integration

The prototype connects to all four Swiggy MCP endpoints through a dual-mode client ([`src/services/swiggyMcpClient.js`](src/services/swiggyMcpClient.js)) backed by an optional local OAuth 2.1 PKCE proxy ([`server/mcp-proxy.js`](server/mcp-proxy.js)):

| Vertical | Endpoint | Prototype Experience |
| :--- | :--- | :--- |
| **Swiggy Food MCP** | `https://mcp.swiggy.com/food` | **Ask AI** integrated directly into the hero search bar—chains 5 Food MCP tools (location, restaurant discovery, menu match, coupon optimization, net total) to auto-apply `CAMPUS50 (-₹50)`, offsetting the entire `+₹15` Relay fee. |
| **Swiggy Instamart MCP** | `https://mcp.swiggy.com/im` | Horizontal checkout add-on strip (`Coca-Cola Zero Can`, `Red Bull`, `Lay's`, `Amul Dark Chocolate`) bundled onto the exact same Relay bag at **`₹0` extra relay fee**. |
| **Swiggy Dineout MCP** | `https://mcp.swiggy.com/dineout` | **Squad Dinner Finder** modal with party size, budget, live table slots, and automatic **1.5x Campus Wallet** redemption. |
| **Swiggy Scenes MCP** | `https://mcp.swiggy.com/scenes` | **Weekend Events** modal (stand-up comedy, indie acoustic nights, rooftop screenings) redeemable at **1.5x Campus Wallet** value. |

> **Execution Modes:** On the hosted HTTPS deployment (`https://swiggy-campus-relay.vercel.app`), the app automatically runs in **Campus Sandbox Mode** with zero console errors or mixed-content blocks. Locally, running `npm run mcp` starts the Node.js MCP proxy on `http://localhost:4001` with full OAuth 2.1 PKCE discovery and Bearer token forwarding to live `mcp.swiggy.com/*` servers.

---

## 90-Second Judge Walkthrough

Open **[https://swiggy-campus-relay.vercel.app](https://swiggy-campus-relay.vercel.app)** and follow this flow to test every feature end-to-end:

1. **Same-Gender Zone Lock:** Click the **Hostel B, Room 304** location selector in the hero to view separated **Boys'** and **Girls'** hostel zones.
2. **Ask AI (5-Tool Food MCP Chain):** Click the **`Veg under ₹200`** prompt chip (or type a custom query and click **Ask AI**). Inspect the AI Pick card (`Subz-e-Biryani Bowl · ₹183 delivered`, with `CAMPUS50 -₹50` covering the `₹15` Relay fee).
3. **Checkout & Instamart Bundle:** Click **Add to Checkout**. Toggle **Room-Door Relay (+₹15)**, add **`Coca-Cola Zero Can`** (`₹0 extra relay fee`), expand offers, and click **Place Order**.
4. **3-Min Auto-Fallback (Optional):** On the tracking page, test **`3m Timeout (₹15 Refund)`** in Demo Controls to see the instant refund & fallback alert, then place a fresh order to continue.
5. **Relay Mode & Gate OTP 1:** Flip the center header toggle from **Buyer** → **Relay Mode**. Notice only same-gender orders appear. Click **Pick Order** to reveal **`OTP 1 · 7392`**, then click **Bag Collected**.
6. **Live Walking Pin & Masked Chat:** Flip back to **Buyer** → **Track Order**. View Rohan Sharma's walking progress pin and **`ROOM OTP 2 · 4821`**, open **Chat**, and send a masked message (`At Room 304!`).
7. **Privacy Auto-Lock & 1.5x Wallet:** Click **`Verify Room OTP 2`** in Demo Controls to trigger **Privacy Auto-Lock** and watch the header Campus Wallet jump from `₹75` → **`₹90`**. Click the wallet pill to redeem at **1.5x (`₹135`)** inside **Dineout (1.5x)** and **Scenes (1.5x)**.

---

## Tech Stack

- **Frontend:** React 19, Tailwind CSS v4 (`@tailwindcss/postcss`), React Icons, Parcel v2
- **MCP Proxy Server:** Node.js (zero external server dependencies, OAuth 2.1 PKCE + JSON-RPC 2.0)
- **Hosting & CI/CD:** Vercel (automated production builds on `main` via [`vercel.json`](vercel.json))

---

## Project Structure

```text
swiggy-campus-relay/
├── server/
│   └── mcp-proxy.js                    # Local OAuth 2.1 PKCE & Bearer proxy for mcp.swiggy.com/*
├── src/
│   ├── component/
│   │   ├── Header.jsx                  # Fixed Buyer/Relay toggle, Zone Lock dropdown, Ask AI bar
│   │   ├── CampusFoodHub.jsx           # AI Pick card, restaurant menu modal & Checkout drawer
│   │   ├── StudentRelayDashboard.jsx   # Same-gender awaiting queue, Pick Order -> OTP 1 -> OTP 2
│   │   ├── OrderTrackingPage.jsx       # Dedicated tracking, walking pin, masked chat & Auto-Lock
│   │   ├── WalletPage.jsx              # Closed-loop Campus Wallet (1:1 Food vs 1.5x Dineout/Scenes)
│   │   ├── DineoutBookingModal.jsx     # Swiggy Dineout MCP squad table finder & 1.5x redemption
│   │   ├── ScenesBookingModal.jsx      # Swiggy Scenes MCP weekend events & 1.5x ticket passes
│   │   ├── McpTracePill.jsx            # Auto-fading live Swiggy MCP invocation micro-toast
│   │   ├── Dineout.jsx / DineCard.jsx  # Dineout venue discovery rail
│   │   ├── FoodOption.jsx / FoodCard.jsx
│   │   ├── Grocery.jsx / GroceryCard.jsx
│   │   ├── Banner.jsx / Cites.jsx / Footer.jsx
│   ├── context/
│   │   └── CampusRelayContext.jsx      # Unified Buyer/Relay/Tracking/Wallet/MCP state machine
│   ├── data/
│   │   └── campusData.js               # Hostel zones, relays, menus, coupons, Instamart & Scenes data
│   ├── services/
│   │   └── swiggyMcpClient.js          # 4-vertical Swiggy MCP client with HTTPS sandbox fallback
│   ├── App.jsx
│   └── index.css
├── Utils/                              # Catalog datasets & official Swiggy mark
├── index.html
├── vercel.json                         # Vercel Parcel build & SPA rewrite config
└── package.json
```

---

## Local Development

### Prerequisites
- Node.js `>= 20` (recommended `22.x`)
- npm `>= 10`

### 1. Clone & Install

```bash
git clone https://github.com/Sashang-debug/swiggy-campus-relay.git
cd swiggy-campus-relay
npm install
```

### 2. Run Frontend (`http://localhost:1234`)

```bash
npm start
```

### 3. Run Swiggy MCP Proxy (Optional, `http://localhost:4001`)

In a second terminal:

```bash
npm run mcp
```

### 4. Production Build

```bash
npm run build
```

Outputs the optimized production bundle into `dist/`.

---

## Competition & Confidentiality Notice

Built for **Swiggy Food for Thought 2.0**. Please follow official competition guidelines regarding sharing or publicizing submission materials prior to approval from Swiggy.




