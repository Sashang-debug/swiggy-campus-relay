
export default function DineCard({ RestData }) {
  return (
      <div className="max-w-sm flex-none">
        <a href={RestData?.cta?.link} target="_blank">
        <div className="relative">
           <img  className="rounded-t-2xl "
             src={"https://media-assets.swiggy.com/swiggy/image/upload/" + RestData?.info?.mediaFiles?.[0]?.url}
             alt={RestData?.info?.name}
           />
           
           <p className="absolute bottom-4 left-4 text-2xl text-white font-extrabold text-[20px]">{RestData?.info?.name}</p>
           <p className="absolute bottom-4 right-4 text-2xl text-white font-extrabold text-[20px]">{RestData?.info?.rating?.value}</p>
        </div>
        </a>
      </div>
  );
}
