import type { Product } from "@/data/products";

/** A product picture: the real image if there is one, otherwise a soft tinted tile with its emoji. Scales with its box. */
export default function ProductArt({ p, className = "" }: { p: Product; className?: string }) {
  return (
    <div
      className={`relative grid place-items-center overflow-hidden ${className}`}
      style={{ containerType: "inline-size", background: `radial-gradient(120% 90% at 30% 15%, ${p.color}55, ${p.color}18 55%, #ffffff 100%)` }}
    >
      {p.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.image} alt={p.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <>
          <i className="bg-ink/15 absolute bottom-[17%] h-[3cqw] w-[34cqw] rounded-full blur-md" />
          <span className="relative drop-shadow-[0_12px_12px_rgba(29,27,58,.22)]" style={{ fontSize: "38cqw", lineHeight: 1 }} role="img" aria-label={p.name}>
            {p.emoji ?? "🛍️"}
          </span>
        </>
      )}
    </div>
  );
}
