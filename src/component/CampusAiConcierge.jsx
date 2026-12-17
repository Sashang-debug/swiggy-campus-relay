import React, { useState } from "react";
import { FiZap, FiCheckCircle, FiCpu } from "react-icons/fi";
import { CAMPUS_AI_PROMPTS } from "../data/campusData";
import { runCampusAiFoodAgent } from "../services/swiggyMcpClient";
import { useCampusRelay } from "../context/CampusRelayContext";

export default function CampusAiConcierge() {
  const { hostelProfile, pushMcpTrace, applyAiBundle } = useCampusRelay();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const executePrompt = async (text) => {
    const q = (text || prompt).trim();
    if (!q) return;
    setPrompt(q);
    setLoading(true);
    try {
      const res = await runCampusAiFoodAgent(
        { prompt: q, hostelLabel: hostelProfile.label },
        pushMcpTrace
      );
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-8 rounded-3xl border border-transparent [background:linear-gradient(#ffffff,#ffffff)_padding-box,linear-gradient(135deg,rgba(255,82,0,0.34),rgba(255,168,107,0.2),rgba(0,0,0,0.06))_border-box] shadow-[0px_0px_0px_1px_rgba(0,0,0,0.04),0px_4px_10px_-2px_rgba(0,0,0,0.05),0px_12px_24px_-8px_rgba(0,0,0,0.05)] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-[#FFF4EB] text-[#ff5200] flex items-center justify-center">
            <FiCpu className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-[#1C1E26]">
              Ask Swiggy Campus AI
            </h3>
            <p className="text-xs text-stone-500">
              Chains 5 Swiggy Food MCP tools to find a meal + coupon that offsets your ₹15 Relay fee
            </p>
          </div>
        </div>
        <span className="text-[11px] font-bold text-[#ff5200] bg-[#FFF4EB] px-2.5 py-1 rounded-full whitespace-nowrap">
          Multi-Tool MCP Agent
        </span>
      </div>

      {/* Prompt Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          executePrompt(prompt);
        }}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={`e.g. Veg meal under ₹200 for ${hostelProfile.label} — cover my ₹15 Relay fee`}
          className="flex-1 px-4 py-3 text-xs sm:text-sm rounded-xl border border-stone-200 bg-[#FAF8F5] text-[#1C1E26] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#ff5200] focus:ring-2 focus:ring-[#ff5200]/15 transition"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-[#ff5200] hover:bg-[#e54900] disabled:opacity-60 text-white text-xs sm:text-sm font-bold px-5 py-3 rounded-xl cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition"
        >
          <FiZap className="w-4 h-4" />
          {loading ? "Chaining MCP..." : "Find Best Deal"}
        </button>
      </form>

      {/* One-Click Student Prompt Chips */}
      <div className="flex flex-wrap gap-2 mt-3">
        {CAMPUS_AI_PROMPTS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => executePrompt(chip)}
            className="text-[11px] font-semibold text-stone-600 hover:text-[#ff5200] bg-[#FAF8F5] hover:bg-[#FFF4EB] border border-stone-200/80 hover:border-[#ff5200]/30 px-3 py-1.5 rounded-full cursor-pointer transition"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Agent Output Card */}
      {result && (
        <div className="mt-4 pt-4 border-t border-stone-100">
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            {result.toolsChained.map((tool) => (
              <span
                key={tool}
                className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
              >
                <FiCheckCircle className="w-3 h-3 text-emerald-600" />
                {tool}
              </span>
            ))}
          </div>

          <div className="bg-[#FFF8F2] border border-[#ff5200]/20 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[#ff5200] uppercase tracking-wider">
                Best Match · {result.restaurant.name}
              </p>
              <h4 className="text-base font-extrabold text-[#1C1E26] mt-0.5">
                {result.item.name} (₹{result.item.price})
              </h4>
              <p className="text-xs text-stone-600 mt-1">
                Auto-applied <strong className="text-[#1C1E26]">{result.couponCode}</strong> (
                <strong className="text-emerald-700">-₹{result.couponSavings}</strong>) — completely
                covers your <strong>+₹{result.relayFee} Room-Door Relay fee</strong> and still saves{" "}
                <strong className="text-emerald-700">₹{result.netSavingsAfterRelay} net</strong>!
                Final delivered total: <strong className="text-[#1C1E26]">₹{result.finalTotal}</strong>
              </p>
            </div>

            <button
              type="button"
              onClick={() => applyAiBundle(result)}
              className="bg-[#1C1E26] hover:bg-black text-white text-xs font-bold px-5 py-3 rounded-xl cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center justify-center transition"
            >
              Build Cart &amp; Open Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
