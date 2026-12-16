import React from "react";
import ReactDOM from "react-dom/client";
import { CampusRelayProvider, useCampusRelay } from "./context/CampusRelayContext";
import Header from "./component/Header";
import LiveOrderTracker from "./component/LiveOrderTracker";
import CampusFoodHub from "./component/CampusFoodHub";
import StudentRelayDashboard from "./component/StudentRelayDashboard";
import FoodOption from "./component/FoodOption";
import Grocery from "./component/Grocery";
import Dineout from "./component/Dineout";
import DineoutBookingModal from "./component/DineoutBookingModal";
import Banner from "./component/Banner";
import Cites from "./component/Cites";
import OrderGrocer from "./component/OrderGrocer";
import Footer from "./component/Footer";
import McpTracePill from "./component/McpTracePill";

function AppShell() {
  const { role } = useCampusRelay();

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      {role === "relay" ? (
        <StudentRelayDashboard />
      ) : (
        <>
          <LiveOrderTracker />
          <CampusFoodHub />
          <FoodOption />
          <Dineout />
          <Grocery />
          <Banner />
          <div id="cities-section">
            <Cites />
            <OrderGrocer />
          </div>
          <Footer />
        </>
      )}

      <DineoutBookingModal />
      <McpTracePill />
    </div>
  );
}

function App() {
  return (
    <CampusRelayProvider>
      <AppShell />
    </CampusRelayProvider>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
