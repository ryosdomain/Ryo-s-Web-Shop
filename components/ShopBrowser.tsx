"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { products } from "@/data/products";
import { categories } from "@/lib/catalog";
import ProductCard from "./ProductCard";

const SORTS = { featured: "Featured", "price-asc": "Price: low to high", "price-desc": "Price: high to low", name: "Name: A–Z" } as const;
type Sort = keyof typeof SORTS;

export default function ShopBrowser() {
  const sp = useSearchParams();
  const cats = useMemo(categories, []);
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [cat, setCat] = useState(sp.get("cat") ?? "All");
  const s0 = sp.get("sort");
  const [sort, setSort] = useState<Sort>(s0 && s0 in SORTS ? (s0 as Sort) : "featured");

  // keep the address bar in sync so filters survive refresh / back / sharing
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (cat !== "All") p.set("cat", cat);
    if (sort !== "featured") p.set("sort", sort);
    const s = p.toString();
    window.history.replaceState(null, "", s ? `?${s}` : window.location.pathname);
  }, [q, cat, sort]);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const r = products.filter((p) => (cat === "All" || p.category === cat) && (!t || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(t)));
    if (sort === "price-asc") return [...r].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") return [...r].sort((a, b) => b.price - a.price);
    if (sort === "name") return [...r].sort((a, b) => a.name.localeCompare(b.name));
    return [...r].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  }, [q, cat, sort]);

  const reset = () => { setQ(""); setCat("All"); setSort("featured"); };
  const chip = (on: boolean) => `shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-ink bg-ink text-white" : "border-ink/15 text-ink hover:border-ink/40 bg-white"}`;

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search products</span>
          <svg className="text-mute pointer-events-none absolute top-1/2 left-4 -translate-y-1/2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Search products" className="field !rounded-full !py-3 !pr-4 !pl-11" />
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <span className="text-mute">Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field !w-auto !rounded-full !py-3">
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>

      <div className="-mx-(--g) mt-4 flex gap-2 overflow-x-auto px-(--g) pb-1 [scrollbar-width:none]">
        {["All", ...cats].map((c) => (
          <button key={c} onClick={() => setCat(c)} className={chip(cat === c)} aria-pressed={cat === c}>
            {c} <span className="opacity-60">{c === "All" ? products.length : products.filter((p) => p.category === c).length}</span>
          </button>
        ))}
      </div>

      <p className="text-mute mt-6 mb-4 text-sm" aria-live="polite">{list.length} {list.length === 1 ? "product" : "products"}</p>

      {list.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      ) : (
        <div className="surface mx-auto max-w-md p-10 text-center">
          <p className="text-lg font-bold">No products match that</p>
          <p className="text-mute mt-1 text-sm">Try a different word or clear the filters.</p>
          <button onClick={reset} className="btn-solid mt-5">Clear filters</button>
        </div>
      )}
    </div>
  );
}
