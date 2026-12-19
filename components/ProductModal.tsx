"use client";
import { useState } from "react";
import type { Product } from "@/data/products";
import { useStore } from "./StoreContext";

function Card({ p }: { p: Product }) {
  const { close, add, setCartOpen } = useStore();
  const [q, setQ] = useState(1);
  const stock = p.stock ?? 12, rating = p.rating ?? 4.6;
  const go = () => { add(p.id, q); close(); setCartOpen(true); };
  return (
    <div className="glass relative grid max-h-[92vh] w-[min(880px,100%)] gap-2 overflow-auto p-3.5 md:grid-cols-[1fr_1.1fr]" style={{ animation: "pop .3s cubic-bezier(.2,1.4,.4,1)" }} role="dialog" aria-label={p.name}>
      <button className="absolute top-3.5 right-3.5 z-10 h-[38px] w-[38px] rounded-full border border-white/80 bg-white/80" onClick={close} aria-label="Close">✕</button>
      <div className="grid min-h-[200px] place-items-center overflow-hidden rounded-[20px] md:min-h-[300px]" style={{ background: `linear-gradient(145deg, ${p.color}66, #fff)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.image ? <img src={p.image} alt={p.name} className="h-full w-full object-cover" /> : <span className="text-[100px] drop-shadow-xl md:text-[150px]">{p.emoji ?? "🛍️"}</span>}
      </div>
      <div className="px-5 py-4">
        <span className="rounded-full px-3.5 py-1.5 text-[13px] font-semibold" style={{ background: p.color + "22", color: p.color }}>{p.category}</span>
        <h2 className="mt-3 mb-1.5 text-[28px] font-bold">{p.name}</h2>
        <div className="text-[#ff9f1c]">★★★★★ <small className="text-mute">{rating} rating · {stock} in stock</small></div>
        <div className="my-2 text-[34px] font-extrabold">${p.price}</div>
        <p className="text-mute leading-relaxed">{p.description}</p>
        <ul className="my-3.5 grid gap-2 text-sm"><li>🚚 Free delivery over $50</li><li>↩️ 30-day easy returns</li><li>🛡️ 1-year warranty</li></ul>
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-3 rounded-full bg-white/70 p-1">
            <button className="h-[34px] w-[34px] rounded-full bg-white text-lg" onClick={() => setQ(Math.max(1, q - 1))} aria-label="Less">−</button>
            <b>{q}</b>
            <button className="h-[34px] w-[34px] rounded-full bg-white text-lg" onClick={() => setQ(Math.min(stock, q + 1))} aria-label="More">+</button>
          </div>
          <button className="btn" onClick={go}>Add to cart</button>
          <button className="btn btn-g" onClick={go}>Buy now</button>
        </div>
      </div>
    </div>
  );
}

export default function ProductModal() {
  const { selected, close } = useStore();
  if (!selected) return null;
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-[#1d1b3a]/30 p-4 backdrop-blur-md" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <Card key={selected.id} p={selected} />
    </div>
  );
}
