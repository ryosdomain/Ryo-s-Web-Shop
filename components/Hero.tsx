"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { products } from "@/data/products";
import { SITE } from "@/config/site";
import { createHero, type HeroApi } from "@/lib/heroScene";
import { useStore } from "./StoreContext";

export default function Hero() {
  const home = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), fluid = useRef<HTMLCanvasElement>(null);
  const api = useRef<HeroApi | null>(null);
  const items = useMemo(() => products.slice(0, SITE.heroCount), []);
  const [idx, setIdx] = useState(0);
  const { open, martActive, selected } = useStore();
  const blocked = useRef(false);
  blocked.current = martActive || !!selected;

  useEffect(() => {
    const h = createHero(canvas.current!, fluid.current!, { home: home.current!, items, onSelect: setIdx, onOpen: open, blocked: () => blocked.current });
    api.current = h;
    const io = new IntersectionObserver(([e]) => h.setVisible(e.isIntersecting));
    io.observe(home.current!);
    const spin = () => h.spin();
    window.addEventListener("hero:spin", spin);
    return () => { io.disconnect(); window.removeEventListener("hero:spin", spin); h.dispose(); api.current = null; };
  }, [items, open]);

  const p = items[idx];
  return (
    <section id="home" ref={home} className="hero" style={{ "--acc": p.color } as CSSProperties}>
      <canvas ref={fluid} className="hero-fluid" aria-hidden="true" />
      <div className="hero-stage nosel">
        <div key={p.id} className="hero-word" aria-hidden="true">{p.name.split(" ")[0].toUpperCase()}</div>
        <canvas ref={canvas} aria-label="Rotating 3D product carousel" />
        {/* <span className="hero-cnt glass">{idx + 1} / {items.length}</span> */}
        {/* <span className="hero-hint glass">Drag to spin or click a product</span> */}
        <button className="hero-arr" style={{ left: "max(8px, 2vw)" }} onClick={() => api.current?.prev()} aria-label="Previous product">‹</button>
        <button className="hero-arr" style={{ right: "max(8px, 2vw)" }} onClick={() => api.current?.next()} aria-label="Next product">›</button>
        <div className="hero-dots">
          {items.map((it, i) => <button key={it.id} className={i === idx ? "on" : ""} aria-label={it.name} onClick={() => api.current?.goTo(i)} />)}
        </div>
        <div className="hero-info glass">
          <div><small className="font-semibold transition-colors" style={{ color: p.color }}>{p.category}</small><h3 className="mt-0.5  w-[10ch] truncate text-lg font-bold">{p.name}</h3></div>
          {/* <span className="text-[22px] font-extrabold">${p.price}</span> */}
          <button className="btn btn-g" onClick={() => open(p)}>Quick view</button>
        </div>
      </div>
    </section>
  );
}
