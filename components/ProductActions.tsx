"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@/data/products";
import QtyStepper from "./QtyStepper";
import { useStore } from "./StoreContext";

export default function ProductActions({ p }: { p: Product }) {
  const { add, setCartOpen } = useStore();
  const router = useRouter();
  const [q, setQ] = useState(1);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <QtyStepper value={q} onChange={setQ} max={p.stock ?? 99} />
      <button className=" flex-1 sm:flex-none btn" onClick={() => { add(p.id, q); setCartOpen(true); }}>Add to cart</button>
      {/* <button className="btn-accent flex-1 sm:flex-none" onClick={() => { add(p.id, q); router.push("/checkout"); }}>Buy now</button> */}
    </div>
  );
}
