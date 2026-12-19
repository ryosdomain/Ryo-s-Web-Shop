"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { products } from "@/data/products";
import { SITE } from "@/config/site";
import { planMart } from "@/lib/layout";
import { createMart, type MartApi } from "@/lib/martScene";
import { useStore } from "./StoreContext";

const PAD: [string, string, string][] = [["KeyW", "▲", "Walk forward"], ["ArrowLeft", "⟲", "Turn left"], ["KeyS", "▼", "Walk back"], ["ArrowRight", "⟳", "Turn right"]];

export default function Mart() {
  const plan = useMemo(() => planMart(products), []);
  const canvas = useRef<HTMLCanvasElement>(null), room = useRef<HTMLDivElement>(null), api = useRef<MartApi | null>(null);
  const { open, selected, cartOpen, setMartActive } = useStore();
  const [active, setActive] = useState(false);
  const [bright, setBright] = useState(SITE.defaultBrightness);
  const state = useRef({ active, paused: !!selected, bright });
  state.current = { active, paused: !!selected, bright };

  useEffect(() => {
    const m = createMart(canvas.current!, plan.slots, open);
    api.current = m;
    m.setActive(state.current.active);
    m.setPaused(state.current.paused);
    m.setBrightness(state.current.bright);
    const io = new IntersectionObserver(([e]) => m.setVisible(e.isIntersecting));
    io.observe(room.current!);
    return () => { io.disconnect(); m.dispose(); api.current = null; };
  }, [plan, open]);

  useEffect(() => { api.current?.setActive(active); setMartActive(active); }, [active, setMartActive]);
  useEffect(() => { api.current?.setPaused(!!selected); }, [selected]);
  useEffect(() => { api.current?.setBrightness(bright); }, [bright]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === "Escape" && active && !selected && !cartOpen) setActive(false); };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [active, selected, cartOpen]);

  const slider = (cls: string) => (
    <input type="range" min={10} max={120} value={bright} onChange={(e) => setBright(+e.target.value)} className={cls} aria-label="Mart brightness" />
  );

  return (
    <section id="shop" className="mx-auto px-(--g) pt-[70px] pb-[60px]" style={{ maxWidth: "calc(var(--w) + 2*var(--g))" }}>
      <h2 className="mb-2 text-[clamp(30px,4vw,52px)] font-extrabold tracking-tight">Walk through the <span className="grad">Mart</span></h2>
      <p className="text-mute mb-6 max-w-[60ch] leading-relaxed">
        One bright room, {plan.shown.length} framed picks. Walk up to anything that catches your eye and click its frame for the full details.
      </p>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="glass flex w-max max-w-full items-center gap-2.5 rounded-full px-4.5 py-2.5 text-[13px] font-semibold">
          🔅 Brightness {slider("w-[150px] max-w-[40vw] cursor-pointer")} 🔆 <b className="min-w-[44px]">{bright}%</b>
        </label>
        <Link href={SITE.shopUrl} className={`btn btn-sm ${plan.overflow ? "" : "btn-o"}`}>Browse all {products.length} products →</Link>
      </div>

      <div ref={room} className={`relative h-[min(78vh,720px)] min-h-[480px] overflow-hidden rounded-[34px] border border-white/80 shadow-[0_20px_60px_rgba(124,92,255,.25)] ${active ? "nosel" : ""}`}>
        <canvas ref={canvas} className="absolute inset-0 block h-full w-full" aria-label="3D shop interior" />
        {active && (
          <div className="pointer-events-none absolute top-3.5 right-3.5 left-3.5 flex flex-wrap items-start justify-between gap-2.5 text-[13px] [&>*]:pointer-events-auto">
            <span className="glass rounded-full px-4 py-2.5">W A S D or arrows to walk · drag to look · click a frame</span>
            <label className="glass flex items-center gap-2 rounded-full px-4 py-2.5">🔅 {slider("w-[110px] cursor-pointer")}<b className="min-w-[40px]">{bright}%</b></label>
            <button className="btn btn-o btn-sm" onClick={() => setActive(false)}>Exit mart</button>
          </div>
        )}
        {active && (
          <div className="absolute right-4 bottom-4 grid grid-cols-3 gap-1.5">
            {[null, PAD[0], null, PAD[1], PAD[2], PAD[3]].map((b, i) => b ? (
              <button key={b[0]} aria-label={b[2]} className="glass h-[46px] w-[46px] touch-none rounded-[14px] text-lg"
                onPointerDown={() => api.current?.setKey(b[0], true)} onPointerUp={() => api.current?.setKey(b[0], false)}
                onPointerLeave={() => api.current?.setKey(b[0], false)} onPointerCancel={() => api.current?.setKey(b[0], false)}>{b[1]}</button>
            ) : <span key={i} />)}
          </div>
        )}
        {!active && (
          <div className="absolute inset-0 grid place-items-center bg-linear-to-br from-pink/20 to-green/20 p-4 text-center backdrop-blur-sm">
            <div className="glass max-w-[440px] px-9 py-8">
              <h3 className="mb-2 text-[28px] font-bold">Ready to browse?</h3>
              <p className="text-mute mb-5 leading-relaxed">Walk with W A S D or the arrow keys, drag to look around, and click a frame to see the product. On a phone, use the on-screen pad.</p>
              <button className="btn" onClick={() => setActive(true)}>Enter the mart</button>
            </div>
          </div>
        )}
      </div>

      {plan.overflow && (
        <div className="glass mt-5 flex flex-wrap items-center justify-between gap-3 px-6 py-4">
          <p className="text-mute text-sm">The mart has room for {plan.capacity} products. <b className="text-ink">{plan.hidden} more</b> are waiting in the full shop.</p>
          <Link href={SITE.shopUrl} className="btn btn-g btn-sm">Browse the full shop →</Link>
        </div>
      )}
    </section>
  );
}
