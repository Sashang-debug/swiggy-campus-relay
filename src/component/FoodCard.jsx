import React from "react";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function FoodCard({ foodData }) {
  const { setSearchQuery, setSelectedCategory } = useCampusRelay();
  const label = foodData?.action?.text || foodData?.accessibility?.altText || "Food item";

  const handleClick = () => {
    setSelectedCategory("All");
    setSearchQuery(label);
    const el = document.getElementById("campus-food-hub");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Filter by ${label}`}
      className="flex flex-col items-center group cursor-pointer focus:outline-none"
    >
      <img
        className="w-28 h-28 sm:w-32 sm:h-32 object-contain rounded-2xl group-hover:scale-105 transition-transform duration-200"
        src={"https://media-assets.swiggy.com/swiggy/image/upload/" + foodData?.imageId}
        alt={label}
      />
    </button>
  );
}
