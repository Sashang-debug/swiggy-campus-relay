import { useRef } from "react";
import { dineoutRestaurants } from "../../Utils/DineData";
import Dinecard from "./DineCard";


export default function Dineout() {
     const scrollRef = useRef(null);

  const scrollLeft = () => {
    scrollRef.current.scrollBy({ left: -1200, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollRef.current.scrollBy({ left: 1200, behavior: "smooth" });
  };
    return(
        <div className="w-[80%] mx-auto mt-10">
              <div className="flex justify-between items-center mb-6">
                <h2 className=" font-[sans-serif] font-semibold text-[24px] leading-[26px] tracking-[-0.6px] text-[rgba(2,6,12,0.92)]">
                  Discover best restaurants on Dineout
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={scrollLeft}
                    className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
                  >
                    ←
                  </button>
                  <button
                    onClick={scrollRight}
                    className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
                  >
                    →
                  </button>
                </div>
              </div>
              <div
                ref={scrollRef}
                className="flex gap-6 overflow-x-scroll scroll-smooth hide-scrollbar"
                >
                {dineoutRestaurants.map((RestData) => (
                  <Dinecard key={RestData?.info?.id} RestData={RestData} />
                ))}
              </div>
        
            </div>
          
    );
}