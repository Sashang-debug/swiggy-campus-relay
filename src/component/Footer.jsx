import React from "react";
import { FaFacebook, FaInstagram, FaTwitter, FaLinkedin } from "react-icons/fa";

const swiggyLogoUrl = new URL("../../Utils/swiggy.png", import.meta.url).href;

export default function Footer() {
  const scrollToCities = () => {
    const el = document.getElementById("cities-section");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <footer className="bg-[#f0f0f5] py-14 mt-14 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
        <div>
          <img src={swiggyLogoUrl} alt="Swiggy Logo" className="w-36 h-auto object-contain" />
          <p className="mt-3 text-sm text-slate-600">© 2026 Swiggy Limited</p>
          <p className="mt-1 text-xs text-slate-500">
            Swiggy Campus Relay • Food for Thought 2.0 Prototype
          </p>
        </div>

        <div className="flex flex-col gap-3 text-sm text-slate-600">
          <h2 className="font-bold text-base text-[#1C1E26]">Company</h2>
          <a className="hover:text-[#ff5200]" href="https://www.swiggy.com/about-us" target="_blank" rel="noreferrer">About Us</a>
          <a className="hover:text-[#ff5200]" href="https://www.swiggy.com/corporate/" target="_blank" rel="noreferrer">Swiggy Corporate</a>
          <a className="hover:text-[#ff5200]" href="https://careers.swiggy.com/" target="_blank" rel="noreferrer">Careers</a>
          <a className="hover:text-[#ff5200]" href="https://www.swiggy.com/swiggy-super" target="_blank" rel="noreferrer">Swiggy One</a>
          <a className="hover:text-[#ff5200]" href="https://www.swiggy.com/instamart" target="_blank" rel="noreferrer">Instamart</a>
        </div>

        <div className="flex flex-col gap-3 text-sm text-slate-600">
          <h2 className="font-bold text-base text-[#1C1E26]">Contact Us</h2>
          <a className="hover:text-[#ff5200]" href="https://www.swiggy.com/support" target="_blank" rel="noreferrer">Help &amp; Support</a>
          <a className="hover:text-[#ff5200]" href="https://partner.swiggy.com/food/login" target="_blank" rel="noreferrer">Partner With Us</a>
          <a className="hover:text-[#ff5200]" href="https://ride.swiggy.com/" target="_blank" rel="noreferrer">Ride With Us</a>
          <h2 className="font-bold text-base text-[#1C1E26] mt-4">Legal</h2>
          <a className="hover:text-[#ff5200]" href="https://www.swiggy.com/terms-and-conditions" target="_blank" rel="noreferrer">Terms &amp; Conditions</a>
          <a className="hover:text-[#ff5200]" href="https://www.swiggy.com/privacy-policy" target="_blank" rel="noreferrer">Privacy Policy</a>
        </div>

        <div className="flex flex-col gap-3 text-sm text-slate-600">
          <h2 className="font-bold text-base text-[#1C1E26]">Available In</h2>
          <a className="hover:text-[#ff5200]" href="https://www.swiggy.com/city/bangalore" target="_blank" rel="noreferrer">Bangalore</a>
          <a className="hover:text-[#ff5200]" href="https://www.swiggy.com/city/gurgaon" target="_blank" rel="noreferrer">Gurgaon</a>
          <a className="hover:text-[#ff5200]" href="https://www.swiggy.com/city/hyderabad" target="_blank" rel="noreferrer">Hyderabad</a>
          <a className="hover:text-[#ff5200]" href="https://www.swiggy.com/city/delhi" target="_blank" rel="noreferrer">Delhi</a>
          <a className="hover:text-[#ff5200]" href="https://www.swiggy.com/city/mumbai" target="_blank" rel="noreferrer">Mumbai</a>
          <button
            type="button"
            onClick={scrollToCities}
            className="border border-slate-300 bg-white hover:border-[#ff5200] rounded-xl px-4 py-2 text-center text-xs font-semibold text-[#1C1E26] cursor-pointer transition w-fit whitespace-nowrap"
          >
            685+ Cities
          </button>
        </div>

        <div className="flex flex-col gap-3 text-sm text-slate-600">
          <h2 className="font-bold text-base text-[#1C1E26]">Life at Swiggy</h2>
          <a className="hover:text-[#ff5200]" href="https://blog.swiggy.com/" target="_blank" rel="noreferrer">Explore With Swiggy</a>
          <a className="hover:text-[#ff5200]" href="https://blog.swiggy.com/category/swiggy-restaurant-awards/" target="_blank" rel="noreferrer">Swiggy News</a>
          <a className="hover:text-[#ff5200]" href="https://blog.swiggy.com/category/snackables/campaigns/" target="_blank" rel="noreferrer">Snackables</a>
          <h2 className="font-bold text-base text-[#1C1E26] mt-4">Social Links</h2>
          <div className="flex gap-4 text-xl text-slate-700">
            <a aria-label="LinkedIn" className="hover:text-[#ff5200]" href="https://www.linkedin.com/company/swiggy-in/" target="_blank" rel="noreferrer"><FaLinkedin /></a>
            <a aria-label="Instagram" className="hover:text-[#ff5200]" href="https://www.instagram.com/swiggyindia/?hl=en" target="_blank" rel="noreferrer"><FaInstagram /></a>
            <a aria-label="Facebook" className="hover:text-[#ff5200]" href="https://www.facebook.com/swiggy.in/" target="_blank" rel="noreferrer"><FaFacebook /></a>
            <a aria-label="X" className="hover:text-[#ff5200]" href="https://x.com/Swiggy" target="_blank" rel="noreferrer"><FaTwitter /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
