import {FaFacebook,FaInstagram,FaTwitter,FaLinkedin,} from "react-icons/fa";
import logo from "../../Utils/swiggy.png";

export default function Footer() {
  return (
    <div className="bg-[#f0f0f5] py-16 mt-15">
      <div className="w-[80%] mx-auto flex justify-between">
        <div>
          <img
            src="{logo}"
            className="w-[160px]"/>
          <h3 className="mt-2 text-[16px] text-gray-600">
            © 2025 Swiggy Limited
          </h3>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="font-bold text-[20px]">Company</h2>
          <a href="https://careers.swiggy.com/#/">About Us</a>
          <a href="https://www.swiggy.com/corporate/">Swiggy Corporate</a>
          <a href="https://careers.swiggy.com/#/">Careers</a>
          <a href="https://careers.swiggy.com/#/">Team</a>
          <a href="https://www.swiggy.com/swiggy-super">Swiggy One</a>
          <a href="https://www.swiggy.com/instamart">Instamart</a>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="font-bold text-[20px]">Contact Us</h2>
          <a href="https://www.swiggy.com/support">Help & Support</a>
          <a href="https://partner.swiggy.com/food/login">Partner With Us</a>
          <a href="https://ride.swiggy.com/">Ride With Us</a>
          <h2 className="font-bold text-[20px] mt-6">Legal</h2>
          <a href="https://www.swiggy.com/terms-and-conditions">Terms & Conditions</a>
          <a href="https://www.swiggy.com/cookie-policy">Cookie Policy</a>
          <a href="https://www.swiggy.com/privacy-policy">Privacy Policy</a>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="font-bold text-[20px]">Available In</h2>
          <a href="https://www.swiggy.com/city/bangalore">Bangalore</a>
          <a href="https://www.swiggy.com/city/gurgaon">Gurgaon</a>
          <a href="https://www.swiggy.com/city/hyderabad">Hyderabad</a>
          <a href="https://www.swiggy.com/city/delhi">Delhi</a>
          <a href="https://www.swiggy.com/city/mumbai">Mumbai</a>
          <button className="border border-gray-300 rounded-xl px-4 py-2 text-left">
            685+ Cities
          </button>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="font-bold text-[20px]">Life at Swiggy</h2>
          <a href="https://blog.swiggy.com/">Explore With Swiggy</a>
          <a href="https://blog.swiggy.com/category/swiggy-restaurant-awards/">Swiggy News</a>
          <a href="https://blog.swiggy.com/category/snackables/campaigns/">Snackables</a>
          <h2 className="font-bold text-[20px] mt-6">Social Links</h2>
          <div className="flex gap-4 text-2xl">
            <a href="https://www.linkedin.com/company/swiggy-in/"><FaLinkedin /></a>
            <a href="https://www.instagram.com/swiggyindia/?hl=en"><FaInstagram /></a>
            <a href="https://www.facebook.com/swiggy.in/"><FaFacebook /></a>
            <a href="https://x.com/Swiggy"><FaTwitter /></a>
          </div>
        </div>
      </div>
    </div>
  );
}



