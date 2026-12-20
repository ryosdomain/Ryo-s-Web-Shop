"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { products } from "@/data/products";
import { SITE } from "@/config/site";
import { planMart } from "@/lib/layout";
import { createMart, type MartApi } from "@/lib/martScene";
import { money } from "@/lib/catalog";
import { useStore } from "./StoreContext";

function Joystick({ onMove }: { onMove: (x: number, y: number) => void }) {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const R = 38;
  const update = (e: React.PointerEvent) => {
    const b = base.current!.getBoundingClientRect();
    let dx = e.clientX - (b.left + b.width / 2),
      dy = e.clientY - (b.top + b.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > R) {
      dx = (dx / d) * R;
      dy = (dy / d) * R;
    }
    setKnob({ x: dx, y: dy });
    const nx = dx / R,
      ny = -dy / R;
    onMove(Math.abs(nx) < 0.12 ? 0 : nx, Math.abs(ny) < 0.12 ? 0 : ny); // small dead zone
  };
  const end = () => {
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };
  return (
    <div
      ref={base}
      aria-label="Move joystick"
      className="glass relative h-[112px] w-[112px] touch-none rounded-full select-none"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) update(e);
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div className="pointer-events-none hidden md:block">
        {[
          ["W", "top-1.5 left-1/2 -translate-x-1/2"],
          ["S", "bottom-1.5 left-1/2 -translate-x-1/2"],
          ["A", "left-2 top-1/2 -translate-y-1/2"],
          ["D", "right-2 top-1/2 -translate-y-1/2"],
        ].map(([k, pos]) => (
          <span
            key={k}
            className={`absolute text-[11px] font-extrabold text-ink/60 ${pos}`}
          >
            {k}
          </span>
        ))}
      </div>
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[48px] w-[48px] rounded-full bg-white shadow-[0_6px_18px_rgba(124,92,255,.45)]"
        style={{
          transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))`,
        }}
      />
    </div>
  );
}

export default function Mart() {
  const plan = useMemo(() => planMart(products), []);
  const canvas = useRef<HTMLCanvasElement>(null),
    room = useRef<HTMLDivElement>(null),
    api = useRef<MartApi | null>(null);
  const {
    open,
    selected,
    cartOpen,
    setMartActive,
    count,
    total: subtotal,
    setCartOpen,
  } = useStore();
  const [counterOpen, setCounterOpen] = useState(false);
  const [active, setActive] = useState(false);
  const [bright, setBright] = useState(SITE.defaultBrightness);
  const state = useRef({ active, paused: !!selected, bright });
  state.current = { active, paused: !!selected, bright };

  useEffect(() => {
    const m = createMart(canvas.current!, plan.slots, open, () =>
      setCounterOpen(true),
    );
    api.current = m;
    m.setActive(state.current.active);
    m.setPaused(state.current.paused);
    m.setBrightness(state.current.bright);
    const io = new IntersectionObserver(([e]) =>
      m.setVisible(e.isIntersecting),
    );
    io.observe(room.current!);
    return () => {
      io.disconnect();
      m.dispose();
      api.current = null;
    };
  }, [plan, open]);

  useEffect(() => {
    api.current?.setActive(active);
    setMartActive(active);
    if (!active) setCounterOpen(false);
  }, [active, setMartActive]);
  useEffect(() => {
    api.current?.setPaused(!!selected);
  }, [selected]);
  useEffect(() => {
    api.current?.setBrightness(bright);
  }, [bright]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === "Escape" && active && !selected && !cartOpen)
        setActive(false);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [active, selected, cartOpen]);

  const slider = (cls: string) => (
    <input
      type="range"
      min={10}
      max={120}
      value={bright}
      onChange={(e) => setBright(+e.target.value)}
      className={cls}
      aria-label="Mart brightness"
    />
  );

  return (
    <section id="shop" className="pt-[70px] pb-[60px]">
      <div
        className="mx-auto px-(--g)"
        style={{ maxWidth: "calc(var(--w) + 2*var(--g))" }}
      >
        {/* h2, p, and the brightness + Browse all controls, unchanged */}
        <h2 className="mb-2 text-[clamp(30px,4vw,52px)] font-extrabold tracking-tight">
          Walk through the <span className="grad">Mart</span>
        </h2>
        <p className="text-mute mb-6 max-w-[60ch] leading-relaxed">
          Browse {plan.shown.length} products in 3D. Walk the aisles, click any
          frame to see the details, and add it to your cart.
        </p>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <label className="glass flex w-max max-w-full items-center gap-2.5 rounded-full px-4.5 py-2.5 text-[13px] font-semibold">
            🔅 Brightness {slider("w-[150px] max-w-[40vw] cursor-pointer")} 🔆{" "}
            <b className="min-w-[44px]">{bright}%</b>
          </label>
          <Link
            href={SITE.shopUrl}
            className={`btn btn-sm ${plan.overflow ? "" : "btn-o"}`}
          >
            Browse all {products.length} products →
          </Link>
        </div>
      </div>

      <div
        onContextMenu={(e) => e.preventDefault()}
        ref={room}
        className={`relative h-[90dvh] min-h-[480px] w-full overflow-hidden ${active ? "nosel" : ""}`}
      >
        <canvas
          ref={canvas}
          className="absolute inset-0 block h-full w-full"
          aria-label="3D shop interior"
        />
        {active && (
          <div className="pointer-events-none absolute top-3.5 right-3.5 left-3.5 flex flex-wrap items-start justify-between gap-2.5 text-[13px] [&>*]:pointer-events-auto">
            <span className="glass rounded-full px-4 py-2.5">
              drag to look · click a frame to buy
            </span>
            {/* <label className="glass flex items-center gap-2 rounded-full px-4 py-2.5">
              🔅 {slider("w-[110px] cursor-pointer")}
              <b className="min-w-[40px]">{bright}%</b>
            </label> */}
            <button
              className="btn btn-o btn-sm"
              onClick={() => setActive(false)}
            >
              Exit mart
            </button>
          </div>
        )}
        {active && (
          <div className="absolute left-4 bottom-4">
            <Joystick onMove={(x, y) => api.current?.setStick(x, y)} />
          </div>
        )}
        {active && counterOpen && (
          <div className="glass absolute bottom-[116px] left-1/2 z-10 flex w-[min(440px,calc(100%-32px))] -translate-x-1/2 items-center gap-3 rounded-[22px] p-4 sm:bottom-5">
            <div className="min-w-0 flex-1">
              <p className="font-bold">Checkout counter</p>
              <p className="text-mute text-sm">
                {count
                  ? `${count} item${count > 1 ? "s" : ""} · ${money(subtotal)}`
                  : "Your cart is empty. Click a frame to add something."}
              </p>
            </div>
            {count ? (
              <button
                className="btn btn-sm shrink-0"
                onClick={() => {
                  setCartOpen(true);
                  setCounterOpen(false);
                }}
              >
                Checkout →
              </button>
            ) : (
              <Link href={SITE.shopUrl} className="btn btn-sm shrink-0">
                Browse shop
              </Link>
            )}
            <button
              onClick={() => setCounterOpen(false)}
              aria-label="Close"
              className="hover:bg-ink/5 grid h-8 w-8 shrink-0 place-items-center rounded-full"
            >
              ✕
            </button>
          </div>
        )}
        {!active && (
          <div className="absolute inset-0 grid place-items-center bg-linear-to-br from-pink/20 to-green/20 p-4 text-center backdrop-blur-sm">
            <div className="glass max-w-[440px] px-9 py-8">
              <h3 className="mb-2 text-[28px] font-bold">Ready to browse?</h3>
              <p className="text-mute mb-5 leading-relaxed">
                Walk with W A S D or the arrow keys, drag to look around, and
                click a frame to see the product. On a phone, use the on-screen
                pad.
              </p>
              <button className="btn" onClick={() => setActive(true)}>
                Enter the mart
              </button>
            </div>
          </div>
        )}
      </div>

      {plan.overflow && (
        <div
          className="mx-auto mt-5 px-(--g)"
          style={{ maxWidth: "calc(var(--w) + 2*var(--g))" }}
        >
          <div className="glass flex flex-wrap items-center justify-between gap-3 px-6 py-4">
            {/* same content as before */}
            <p className="text-mute text-sm">
              The mart has room for {plan.capacity} products.{" "}
              <b className="text-ink">{plan.hidden} more</b> are waiting in the
              full shop.
            </p>
            <Link href={SITE.shopUrl} className="btn btn-g btn-sm">
              Browse the full shop →
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
