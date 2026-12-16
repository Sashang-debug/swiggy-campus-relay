import { useState,useRef } from "react";
import { imageGridCards } from "../../Utils/FoodData";
import FoodCard from "./FoodCard";

export default function FoodOption() {
  const [startIndex, setStartIndex] = useState(0);
  const scrollRef = useRef(null);
  const itemsPerPage = 7;

  const scrollLeft = () => {
    scrollRef.current.scrollBy({ left: -1200, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollRef.current.scrollBy({ left: 1200, behavior: "smooth" });
  };

  const visibleItems = imageGridCards.slice(startIndex, startIndex + itemsPerPage * 2);

  const handlePrev = () => {
    if (startIndex > 0) setStartIndex(startIndex - itemsPerPage);
  };

  const handleNext = () => {
    if (startIndex + itemsPerPage * 2 < imageGridCards.length)
      setStartIndex(startIndex + itemsPerPage);
  };

  return (
    <div className="w-[80%] mx-auto py-10">

      <div className="flex justify-between items-center mb-6">
        <h2 className=" font-[sans-serif] font-semibold text-[24px] leading-[26px] tracking-[-0.6px] text-[rgba(2,6,12,0.92)]">
          Order our best food Options
        </h2>
        <div className="flex gap-2">
          <button
            onClick={handlePrev}
            disabled={startIndex === 0}
            className="w-10 h-10 rounded-3xl border border-black-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
          >
            ←
          </button>
          <button
            onClick={handleNext}
            disabled={startIndex + itemsPerPage * 2 >= imageGridCards.length}
            className="w-10 h-10 rounded-3xl border border-black-500 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
          >
            →
          </button>
        </div>
      </div>
      <div  ref={scrollRef} className="grid grid-cols-7 gap-y-6">
        {visibleItems.map((foodData) => (
          <FoodCard key={foodData.id} foodData={foodData} />
        ))}
      </div>

    </div>
  );
}