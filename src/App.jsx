import React from "react";
import ReactDOM from "react-dom/client";
import { CampusRelayProvider, useCampusRelay } from "./context/CampusRelayContext";
import Header from "./component/Header";
import OrderTrackingPage from "./component/OrderTrackingPage";
import CampusFoodHub from "./component/CampusFoodHub";
import StudentRelayDashboard from "./component/StudentRelayDashboard";
import WalletPage from "./component/WalletPage";
import FoodOption from "./component/FoodOption";
import Grocery from "./component/Grocery";
import Dineout from "./component/Dineout";
import DineoutBookingModal from "./component/DineoutBookingModal";
import ScenesBookingModal from "./component/ScenesBookingModal";
import Banner from "./component/Banner";
import Cites from "./component/Cites";
import OrderGrocer from "./component/OrderGrocer";
import Footer from "./component/Footer";
import McpTracePill from "./component/McpTracePill";

function AppShell() {
  const { activePage } = useCampusRelay();

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Header />

      <div key={activePage} className="animate-page-enter">
        {activePage === "relay" ? (
          <StudentRelayDashboard />
        ) : activePage === "track" ? (
          <OrderTrackingPage />
        ) : activePage === "wallet" ? (
          <WalletPage />
        ) : (
          <>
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
      </div>

      <DineoutBookingModal />
      <ScenesBookingModal />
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
