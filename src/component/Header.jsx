import React from "react";


export default function Header() {
    return(
        <>
        <header className="header bg-[#ff5200]  font-serif m-0">
            <div className="flex w-full items-center justify-between container mx-auto px-8 py-4">
                <img className="w-40 h-12" src="https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto/portal/static-assets/images/swiggy_logo_white.png" alt="Swiggy logo"></img>
                <div className="flex items-center gap-6 font-serif text-base font-bold text-white">
                    <a target="_blank" href="https://www.swiggy.com/corporate/">Swiggy Corporate</a>
                     <a target="_blank" href="https://partner.swiggy.com/login#/swiggy" >Partner with us</a>
                     <a className="border border-white py-3 px-4 rounded-2xl" target="_blank" href="https://www.swiggy.com/corporate/">Get the App</a>
                     <a className="border border-black bg-black py-3 px-4 rounded-2xl text-white" target="_blank" href="https://www.swiggy.com/corporate/">Sign in </a>
                </div>
            </div>
            <div className="pt-16 pb-8 relative">
                <img className="h-110 w-60 absolute top-0 left-0" src="https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto/portal/testing/seo-home/Veggies_new.png" alt="Veggies"></img>
                <img className="h-110 w-60 absolute top-0 right-0" src="https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto/portal/testing/seo-home/Sushi_replace.png" alt="Sushi"></img>
                <div className="max-w-[60%] text-5xl text-white font-bold text-center mx-auto">
                    Order Food and groceries. Discover best restaurants. Swiggy it!
                </div>
            </div>
            <div className="max-w-70% container mx-auto flex justify-center gap-4 mt-5 mb-5">
                <input className="bg-white w-[25%] text-xl px-6 py-4 rounded-2xl" placeholder="Enter your Delivery Location" type="text"></input>
                <input className="bg-white w-[35%] text-xl px-6 py-4 rounded-2xl" placeholder="Search for restaurants and items for more" type="text"></input>
            </div>
            <div className="max-w-[80%] container mx-auto flex justify-center gap-4 mt-5 mb-5">
                   <a href="https://www.swiggy.com/restaurants">
                    <img className="" src="https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto/MERCHANDISING_BANNERS/IMAGES/MERCH/2024/7/23/faa6d07d-e43c-4aa1-90d8-eda6c14e467d_Food2BU.png"></img>
                   </a>
                   <a href="https://www.swiggy.com/instamart?entryId=1234&entryName=mainTileEntry4&v=1">
                    <img className="" src="https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto/MERCHANDISING_BANNERS/IMAGES/MERCH/2024/7/23/7a7904a7-e0a9-4466-8226-715999664e83_IM2BU.png"></img>
                   </a>

            </div>
        </header>
        </>
    )
}
