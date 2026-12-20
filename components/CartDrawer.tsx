"use client";
import { useState } from "react";
import { products } from "@/data/products";
import { useStore } from "./StoreContext";

const STEPS = ["Cart", "Details", "Done"];

export default function CartDrawer() {
  const { cart, setQty, clear, total, cartOpen, setCartOpen } = useStore();
  const [step, setStep] = useState(0);
  const [order, setOrder] = useState("");
  const rows = Object.entries(cart).flatMap(([id, q]) => { const p = products.find((x) => x.id === id); return p ? [{ p, q }] : []; });
  const finish = () => { setStep(0); setCartOpen(false); };

  return (
    <aside className={`glass fixed backdrop-blur-2xl top-0 right-0 bottom-0 z-[90] flex w-[min(420px,100%)] flex-col gap-3.5 rounded-l-[28px] rounded-r-none p-5.5 transition-transform duration-[400ms] ${cartOpen ? "translate-x-0" : "translate-x-[110%]"}`} aria-label="Cart" aria-hidden={!cartOpen}>
      <div className="flex items-center justify-between">
        <h3 className="text-[22px] font-bold">Your cart</h3>
        <button className="h-[38px] w-[38px] rounded-full border border-white/80 bg-white/80" onClick={() => setCartOpen(false)} aria-label="Close cart">✕</button>
      </div>
      <div className="flex gap-2 text-xs font-semibold">
        {STEPS.map((s, i) => <span key={s} className={`rounded-full px-3 py-1.5 ${i <= step ? "bg-linear-to-br from-pink to-violet text-white" : "text-mute bg-white/60"}`}>{i + 1}. {s}</span>)}
      </div>
      <div className="flex flex-1 flex-col gap-3 overflow-auto">
        {step === 0 && (rows.length === 0 ? (
          <p className="text-mute m-auto text-center leading-loose">Your cart is empty.<br />Walk the mart and click a frame to add something.</p>
        ) : (
          <>
            {rows.map(({ p, q }) => (
              <div key={p.id} className="grid grid-cols-[52px_1fr_auto] items-center gap-3 rounded-[18px] bg-white/55 p-2.5">
                <div className="grid h-[52px] w-[52px] place-items-center rounded-[14px] text-[28px]" style={{ background: p.color + "33" }}>{p.emoji ?? "🛍️"}</div>
                <div><b>{p.name}</b><br /><small className="text-mute">${p.price} each</small></div>
                <div className="inline-flex items-center gap-3 rounded-full bg-white/70 p-1">
                  <button className="h-[34px] w-[34px] rounded-full bg-white text-lg" onClick={() => setQty(p.id, q - 1)} aria-label="Less">−</button>
                  <b>{q}</b>
                  <button className="h-[34px] w-[34px] rounded-full bg-white text-lg" onClick={() => setQty(p.id, q + 1)} aria-label="More">+</button>
                </div>
              </div>
            ))}
            <div className="my-1.5 flex justify-between text-lg"><span>Total</span><b>${total}</b></div>
            <button className="btn" onClick={() => setStep(1)}>Checkout</button>
          </>
        ))}
        {step === 1 && (
          <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); setOrder("RY" + (1000 + Math.floor(Math.random() * 9000))); clear(); setStep(2); }}>
            <input required className="field" placeholder="Full name" aria-label="Full name" />
            <input required type="tel" className="field" placeholder="Phone number" aria-label="Phone" />
            <textarea required rows={3} className="field" placeholder="Delivery address" aria-label="Address" />
            <div className="my-1.5 flex justify-between text-lg"><span>Total</span><b>${total}</b></div>
            <button className="btn btn-g">Place order</button>
            <button type="button" className="btn btn-o" onClick={() => setStep(0)}>Back to cart</button>
          </form>
        )}
        {step === 2 && (
          <div className="m-auto grid gap-2.5 text-center">
            <div className="text-[64px]">🎉</div>
            <h3 className="text-xl font-bold">Order placed!</h3>
            <p className="text-mute">Order #{order} is being packed. This is a UI demo, so no payment was taken.</p>
            <button className="btn" onClick={finish}>Keep shopping</button>
          </div>
        )}
      </div>
    </aside>
  );
}
