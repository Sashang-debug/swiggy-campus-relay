import React, { useState } from "react";
import { imageGridCards } from "../../Utils/FoodData";
import FoodCard from "./FoodCard";

export default function FoodOption() {
  const [startIndex, setStartIndex] = useState(0);
  const itemsPerPage = 7;

  const visibleItems = imageGridCards.slice(startIndex, startIndex + itemsPerPage * 2);

  const handlePrev = () => {
    if (startIndex > 0) setStartIndex(Math.max(0, startIndex - itemsPerPage));
  };

  const handleNext = () => {
    if (startIndex + itemsPerPage * 2 < imageGridCards.length) {
      setStartIndex(startIndex + itemsPerPage);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-10 py-10">
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-extrabold text-2xl sm:text-[26px] tracking-tight text-[#1C1E26]">
          Order our best food options
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={startIndex === 0}
            aria-label="Previous food options"
            className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 cursor-pointer shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.08)]"
          >
            ←
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={startIndex + itemsPerPage * 2 >= imageGridCards.length}
            aria-label="Next food options"
            className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 cursor-pointer shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.08)]"
          >
            →
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-y-6 gap-x-3">
        {visibleItems.map((foodData) => (
          <FoodCard key={foodData.id} foodData={foodData} />
        ))}
      </div>
    </section>
  );
}
