"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { SITE } from "@/config/site";
import { money, shippingFor } from "@/lib/catalog";
import ProductArt from "./ProductArt";
import { useStore, type Line } from "./StoreContext";

type Order = { id: string; name: string; lines: Line[]; subtotal: number; shipping: number; total: number };

function Steps({ at }: { at: 0 | 1 | 2 }) {
  return (
    <ol className="mb-8 flex items-center gap-3 text-sm font-semibold">
      {["Cart", "Details", "Confirmation"].map((s, i) => (
        <li key={s} className={`flex items-center gap-3 ${i <= at ? "text-ink" : "text-mute"}`}>
          <span className={`grid h-7 w-7 place-items-center rounded-full text-xs ${i < at ? "bg-green text-white" : i === at ? "bg-ink text-white" : "bg-ink/10"}`}>{i < at ? "✓" : i + 1}</span>{s}
          {i < 2 && <span className="bg-ink/15 hidden h-px w-8 sm:block" />}
        </li>
      ))}
    </ol>
  );
}

function Summary({ lines, subtotal, shipping, total }: { lines: Line[]; subtotal: number; shipping: number; total: number }) {
  return (
    <aside className="surface h-fit p-6 lg:sticky lg:top-28">
      <h2 className="mb-4 text-lg font-bold">Order summary</h2>
      <ul className="grid gap-4">
        {lines.map(({ p, q }) => (
          <li key={p.id} className="flex items-center gap-3">
            <div className="relative"><ProductArt p={p} className="h-14 w-14 rounded-xl" /><span className="bg-ink absolute -top-2 -right-2 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold text-white">{q}</span></div>
            <span className="flex-1 text-sm leading-snug font-medium">{p.name}</span>
            <span className="text-sm font-semibold">{money(p.price * q)}</span>
          </li>
        ))}
      </ul>
      <dl className="border-ink/10 mt-5 grid gap-2 border-t pt-4 text-sm">
        <div className="flex justify-between"><dt className="text-mute">Subtotal</dt><dd>{money(subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-mute">Shipping</dt><dd>{shipping ? money(shipping) : "Free"}</dd></div>
        <div className="flex justify-between pt-2 text-lg font-bold"><dt>Total</dt><dd>{money(total)}</dd></div>
      </dl>
    </aside>
  );
}

export default function CheckoutView() {
  const { lines, subtotal, clear, ready } = useStore();
  const [order, setOrder] = useState<Order | null>(null);
  const shipping = shippingFor(subtotal), total = subtotal + shipping;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setOrder({ id: "RY-" + Date.now().toString(36).toUpperCase().slice(-6), name: String(f.get("name") ?? "").split(" ")[0], lines, subtotal, shipping, total });
    clear();
    window.scrollTo({ top: 0 });
  };

  if (!ready) return <div className="h-96" />;

  if (order)
    return (
      <div className="mx-auto max-w-3xl">
        <Steps at={2} />
        <div className="surface p-8 text-center md:p-12">
          <span className="bg-green/15 text-green mx-auto grid h-16 w-16 place-items-center rounded-full"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight">Thanks, {order.name || "friend"}!</h1>
          <p className="text-mute mt-2">Your order <b className="text-ink">{order.id}</b> is confirmed. This is a demo, so nothing was charged.</p>
          <div className="mt-8 text-left"><Summary lines={order.lines} subtotal={order.subtotal} shipping={order.shipping} total={order.total} /></div>
          <Link href="/shop" className="btn-solid mt-8">Continue shopping</Link>
        </div>
      </div>
    );

  if (!lines.length)
    return (
      <div className="surface mx-auto max-w-md p-10 text-center">
        <p className="text-xl font-bold">Your cart is empty</p>
        <p className="text-mute mt-1 text-sm">Add something you like, then come back to check out.</p>
        <Link href="/shop" className="btn-solid mt-6">Browse the shop</Link>
      </div>
    );

  return (
    <div>
      <Steps at={1} />
      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <form onSubmit={submit} className="grid gap-8">
          <fieldset className="surface grid gap-3 p-6 md:grid-cols-2">
            <legend className="sr-only">Contact</legend>
            <h2 className="text-lg font-bold md:col-span-2">Contact</h2>
            <input required name="name" autoComplete="name" className="field" placeholder="Full name" aria-label="Full name" />
            <input required name="phone" type="tel" autoComplete="tel" className="field" placeholder="Phone number" aria-label="Phone number" />
            <input name="email" type="email" autoComplete="email" className="field md:col-span-2" placeholder="Email (optional)" aria-label="Email" />
          </fieldset>
          <fieldset className="surface grid gap-3 p-6 md:grid-cols-2">
            <legend className="sr-only">Delivery</legend>
            <h2 className="text-lg font-bold md:col-span-2">Delivery</h2>
            <input required name="address" autoComplete="street-address" className="field md:col-span-2" placeholder="Street address" aria-label="Street address" />
            <input required name="city" autoComplete="address-level2" className="field" placeholder="City" aria-label="City" />
            <input name="zip" autoComplete="postal-code" className="field" placeholder="Postal code" aria-label="Postal code" />
          </fieldset>
          <fieldset className="surface p-6">
            <legend className="sr-only">Payment</legend>
            <h2 className="mb-3 text-lg font-bold">Payment</h2>
            <label className="border-ink flex items-center gap-3 rounded-2xl border-2 bg-white p-4">
              <input type="radio" name="pay" defaultChecked className="accent-ink h-4 w-4" />
              <span><b className="block text-sm">Pay on delivery</b><span className="text-mute text-sm">Online payment isn’t switched on yet.</span></span>
            </label>
          </fieldset>
          <div className="flex flex-wrap items-center gap-4">
            <button className="btn-accent min-w-56 !py-4 text-base">Place order · {money(total)}</button>
            <Link href="/shop" className="text-mute text-sm font-medium underline-offset-4 hover:underline">Keep shopping</Link>
          </div>
        </form>
        <Summary lines={lines} subtotal={subtotal} shipping={shipping} total={total} />
      </div>
      {shipping > 0 && <p className="text-mute mt-4 text-sm">Add {money(SITE.freeShippingOver - subtotal)} more for free shipping.</p>}
    </div>
  );
}
