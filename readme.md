# Swiggy Campus Relay

**Swiggy Food for Thought 2.0 — Campus Last-300-Meters Delivery & Closed-Loop Credit Prototype**

Swiggy Campus Relay solves the late-night college hostel delivery bottleneck—where delivery riders are restricted at the Main Gate, students abandon carts over 15–20 minute walks, and riders waste 10–15 minutes waiting—using a **₹0-hardware peer relay layer** and a **closed-loop Swiggy Food + Dineout credit flywheel**.

---

## Core Solution

1. **Direct 2-OTP Security Chain (`₹0` Gate Hardware):**
   - **Pre-Arrival Matching:** Matches a College-ID-verified Student Relay from the buyer's hostel zone ~5 minutes before the Swiggy rider reaches the Main Gate.
   - **OTP 1 (Main Gate):** Relay meets the rider at the gate, verifies Gate OTP, collects the tamper-evident sealed bag(s), and the rider departs immediately.
   - **OTP 2 (Room Door):** Relay delivers to the buyer's room door and enters the Room OTP to complete the handoff.
2. **3-Minute Auto-Fallback:**
   - If no Relay accepts within 3 minutes, the `+₹15` Relay fee is auto-refunded instantly and the buyer is notified early to walk to the gate—zero failed orders.
3. **Same-Gender Zone Matching:**
   - Relays are matched only within their own hostel and nearby same-gender hostels (e.g., carrying 3 bags in one walk = `₹45` in 5 minutes). Cross-gender hostel matching is strictly blocked.
4. **Live Relay Tracking & Privacy Auto-Lock:**
   - Once OTP 1 is verified, buyer tracking switches from the Swiggy Rider to the Student Relay (Name, Photo, Hostel Verification Badge, Masked In-App Call/Chat, Live Walking Pin).
   - Immediately after OTP 2 is verified, live location sharing and call/chat access lock automatically.
5. **1.5x Dineout Credit Loop:**
   - Relays earn `₹15/bag` into their **Swiggy Campus Wallet**, redeemable **1:1 on Swiggy Food** (`₹100 = ₹100`) or at **1.5x value on Swiggy Dineout** (`₹100 = ₹150` off weekend group dining).

---

## Tech Stack

- **Frontend:** React 19, Tailwind CSS v4, React Icons, Parcel
- **Swiggy MCP Integration (Prototype Layer):** Swiggy Food MCP (`mcp.swiggy.com/food`) & Swiggy Dineout MCP (`mcp.swiggy.com/dineout`)

---

## Project Structure

```text
swiggy-campus-relay/
├── Utils/
│   ├── CitiesData.js
│   ├── DineData.js
│   ├── FoodData.js
│   ├── Grocery.js
│   ├── Order.js
│   └── swiggy.png
├── src/
│   ├── component/
│   │   ├── Banner.jsx
│   │   ├── Cites.jsx
│   │   ├── DineCard.jsx
│   │   ├── Dineout.jsx
│   │   ├── FoodCard.jsx
│   │   ├── FoodOption.jsx
│   │   ├── Footer.jsx
│   │   ├── Grocery.jsx
│   │   ├── GroceryCard.jsx
│   │   ├── Header.jsx
│   │   └── OrderGrocer.jsx
│   ├── App.jsx
│   ├── index.css
│   └── index.html
├── index.html
├── package.json
└── readme.md
```

---

## Local Setup

```bash
git clone https://github.com/Sashang-debug/swiggy-campus-relay.git
cd swiggy-campus-relay
npm install
npm start
```

### Production Build

```bash
npm run build
```

---

## Confidentiality Notice

Built exclusively for **Swiggy Food for Thought 2.0**. Per competition guidelines, this repository and prototype are kept **private** and must not be publicly showcased without prior approval from Swiggy.
