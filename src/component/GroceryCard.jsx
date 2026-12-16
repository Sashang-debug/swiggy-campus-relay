
export default function GroceryCard({ Grocery }) {
  return (
      <a
      href={Grocery?.action?.link}
      target="_blank"
      rel="noreferrer"
      className="flex flex-col items-center gap-3 cursor-pointer group"
      style={{ minWidth: "150px", width: "150px" }}
    >
      <div
        className="bg-gray-100 rounded-2xl flex items-center justify-center group-hover:shadow-md transition"
        style={{ width: "150px", height: "150px" }}
      >
        <img
          src={"https://media-assets.swiggy.com/swiggy/image/upload/" + Grocery?.imageId}
          alt={Grocery?.description}
          style={{ width: "144px", height: "180px", objectFit: "contain" }}
        />
      </div>
      <p className="font-semibold text-sm text-center text-[rgba(2,6,12,0.92)]" style={{ width: "150px" }}>
        {Grocery?.description}
      </p>
    </a>
  );
}