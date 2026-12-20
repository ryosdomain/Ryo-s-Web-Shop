"use client";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/data/products";
import { SITE } from "@/config/site";
import { useStore } from "./StoreContext";

const productHref = (p: Product) => `product/${p.id}`; // change to match your product page route

function Card({ p }: { p: Product }) {
  const { close, add, setCartOpen } = useStore();
  const [q, setQ] = useState(1);
  const max = p.stock ?? 99;
  const go = () => { add(p.id, q); close(); setCartOpen(true); };

  return (
    <div
      className="glass relative grid max-h-[92vh] w-[min(760px,100%)] gap-2 overflow-auto p-3 md:grid-cols-[1fr_1.1fr]"
      style={{ animation: "pop .3s cubic-bezier(.2,1.4,.4,1)" }}
      role="dialog"
      aria-label={p.name}
    >
      <button
        className="absolute top-3.5 right-3.5 z-10 h-[38px] w-[38px] rounded-full border border-white/80 bg-white/80"
        onClick={close}
        aria-label="Close"
      >✕</button>

      <div
        className="grid aspect-[4/3] place-items-center overflow-hidden rounded-[20px] md:aspect-auto md:min-h-[320px]"
        style={{ background: `linear-gradient(145deg, ${p.color}66, #fff)` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.image ? <img src={p.image} alt={p.name} className="h-full w-full object-cover" /> : <span className="text-[100px] drop-shadow-xl md:text-[140px]">{p.emoji ?? "🛍️"}</span>}
      </div>

      <div className="flex flex-col px-4 py-3 md:px-5 md:py-4">
        <span className="w-max rounded-full px-3.5 py-1.5 text-[13px] font-semibold" style={{ background: p.color + "22", color: p.color }}>{p.category}</span>
        <h2 className="mt-3 text-[26px] leading-tight font-bold">{p.name}</h2>
        {p.rating && <div className="mt-1 text-sm text-[#ff9f1c]">★ {p.rating}</div>}
        <div className="my-2 text-[32px] font-extrabold">${p.price}</div>
        <p className="text-mute line-clamp-3 leading-relaxed">{p.description}</p>

        <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
          <div className="inline-flex items-center gap-3 rounded-full bg-white/70 p-1">
            <button className="h-[34px] w-[34px] rounded-full bg-white text-lg" onClick={() => setQ(Math.max(1, q - 1))} aria-label="Less">−</button>
            <b className="min-w-4 text-center">{q}</b>
            <button className="h-[34px] w-[34px] rounded-full bg-white text-lg" onClick={() => setQ(Math.min(max, q + 1))} aria-label="More">+</button>
          </div>
          <button className="btn flex-1" onClick={go}>Add to cart</button>
        </div>
        <Link href={productHref(p)} onClick={close} className="text-mute hover:text-pink mt-3 text-center text-sm font-semibold">
          View full details →
        </Link>
      </div>
    </div>
  );
}

export default function ProductModal() {
  const { selected, close } = useStore();
  if (!selected) return null;
  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-[#1d1b3a]/30 p-4 backdrop-blur-md"
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
    >
      <Card key={selected.id} p={selected} />
    </div>
  );
}