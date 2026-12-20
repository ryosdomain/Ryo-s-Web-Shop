"use client";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/data/products";
import { money } from "@/lib/catalog";
import ProductArt from "./ProductArt";
import { useStore } from "./StoreContext";

export default function ProductCard({ p }: { p: Product }) {
  const { add } = useStore();
  const [added, setAdded] = useState(false);
  const quickAdd = () => {
    add(p.id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="group surface flex h-full flex-col p-2 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_44px_-18px_rgba(124,92,255,.4)]">
      {/* picture */}
      <Link
        href={`/product/${p.id}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block overflow-hidden rounded-[18px]"
      >
        <ProductArt p={p} className="aspect-square w-full transition duration-500 ease-out group-hover:scale-[1.06]" />
        <span className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
          <i className="h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
          {p.category}
        </span>
        {p.featured && (
          <span className="bg-ink absolute top-2.5 right-2.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white">
            Featured
          </span>
        )}
      </Link>

      {/* info */}
      <div className="flex flex-1 flex-col px-3 pt-3.5 pb-2">
        <Link
          href={`/product/${p.id}`}
          className="line-clamp-2 min-h-[2.6em] leading-snug font-semibold hover:underline"
        >
          {p.name}
        </Link>
        {p.rating ? (
          <p className="text-mute mt-1 text-xs">
            <span className="text-[#ff9f1c]">★</span> {p.rating}
          </p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="text-lg font-bold tracking-tight">{money(p.price)}</span>
          <button
            onClick={quickAdd}
            aria-label={added ? `${p.name} added to cart` : `Add ${p.name} to cart`}
            className={`inline-flex h-10 min-w-[92px] items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white transition active:scale-95 ${
              added ? "bg-green" : "bg-ink hover:bg-violet"
            }`}
          >
            {added ? (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                Added
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}