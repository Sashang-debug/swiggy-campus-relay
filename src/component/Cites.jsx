import { useState } from 'react';
import { Cities } from "../../Utils/CitiesData";

export default function LocationComponent() {
  const [showAll, setShowAll] = useState(false);

  const visibleCities = showAll ? Cities : Cities.slice(0, 11);

  return (
    <div className="mt-20 w-[80%] mx-auto">
      <h2 className="mb-5 font-[sans-serif] font-semibold text-[24px] leading-[26px] tracking-[-0.6px] text-[rgba(2,6,12,0.92)]">
        Cities with food delivery
      </h2>
      <div className="grid grid-cols-4 gap-3">
        {visibleCities.map((item, index) => (
          <a key={index} href={item.link} className="border border-[#e9e9eb] rounded-[10px] px-[20px] py-[16px] text-[14px] text-center cursor-pointer hover:shadow-sm transition-shadow">
            <div className="font-normal text-[14px] leading-[18px] tracking-[-0.35px]">{item.text}
            </div>
          </a>
        ))}

        {/* Show More / Show Less button always as last cell */}
        <button
          onClick={() => setShowAll(!showAll)}
          className="border border-[#e9e9eb] rounded-[10px] px-[20px] py-[16px] text-[14px] text-center cursor-pointer text-orange-500 font-extrabold flex items-center justify-center gap-1"
        >
          {showAll ? "Show Less ▴" : "Show More ▾"}
        </button>
      </div>
    </div>
  );
}