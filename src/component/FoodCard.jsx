export default function FoodCard({ foodData }) {
  return (
    <a href={foodData?.action?.link} className="flex flex-col items-center gap-2 group cursor-pointer">
      <img
        className="w-35 h-35 object-contain rounded-2xl group-hover:scale-110 transition-transform duration-200"
        src={"https://media-assets.swiggy.com/swiggy/image/upload/" + foodData?.imageId}
        alt={foodData?.name}
      />
      <p className="text-sm font-medium text-center text-[rgba(2,6,12,0.92)]">
        {foodData?.name}
      </p>
    </a>
  );
}