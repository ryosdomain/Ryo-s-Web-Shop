"use client";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/config/site";
import { useStore } from "./StoreContext";

const LINKS = [["Home", "/"], ["Shop", "/shop"], ["3D Mart", "/?#mart"], ["Contact", "/#contact"]];

export default function Header() {
  const { count, setCartOpen, martActive } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const dock = useRef<HTMLDivElement>(null);

useEffect(() => {
  const onScroll = (e: Event) => {
    const t = e.target as HTMLElement | Document;
    const y = Math.max(window.scrollY, t instanceof HTMLElement ? t.scrollTop : 0);
    const s = y > 80;
    setScrolled(s);
    if (!s) setOpen(false);
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
  const onClick = (e: MouseEvent) => {
    if (dock.current && !dock.current.contains(e.target as Node)) setOpen(false);
  };
  window.addEventListener("scroll", onScroll, { passive: true, capture: true });
  window.addEventListener("keydown", onKey);
  window.addEventListener("pointerdown", onClick);
  return () => {
    window.removeEventListener("scroll", onScroll, { capture: true });
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("pointerdown", onClick);
  };
}, []);

  const show = scrolled && !martActive; // dock hides while you're walking inside the mart

  return (
    <>
      {/* full header: only at the top of the page */}
      <header
        className={`glass fixed left-1/2 z-50 flex -translate-x-1/2 items-center justify-between rounded-full py-2.5 pr-3 pl-5 transition-all duration-300 ${
          scrolled ? "pointer-events-none -translate-y-6 opacity-0" : "translate-y-0 opacity-100"
        }`}
        style={{ top: "calc(12px + env(safe-area-inset-top, 0px))", width: "min(var(--w), calc(100% - 2*var(--g)))" }}
        aria-hidden={scrolled}
      >
        <a href="/" className="flex items-center gap-2.5 text-lg font-extrabold"><i className="logo-dot" />{SITE.name}</a>
        <nav className="flex items-center gap-1.5 text-sm font-semibold">
          {LINKS.map(([l, h]) => (
            <a key={h} href={h} tabIndex={scrolled ? -1 : 0} className="hidden rounded-full px-4 py-2 hover:bg-white/70 md:block">{l}</a>
          ))}
          <button className="btn btn-sm" onClick={() => setCartOpen(true)} aria-label="Open cart">
            Cart <b className="text-pink ml-1 rounded-full bg-white px-2">{count}</b>
          </button>
        </nav>
      </header>

      {/* dock: one button, bottom center, opens upward */}
      <div
        ref={dock}
        className={`fixed left-4 z-50 flex flex-col-reverse items-start gap-2 transition-all duration-300  ${
          show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
        style={{ bottom: "calc(16px + env(safe-area-inset-bottom, 0px))" }}
        aria-hidden={!show}
      >
        <button
          tabIndex={show ? 0 : -1}
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="glass grid h-12 w-12 place-items-center rounded-full text-lg"
        >
          {open ? "✕" : "☰"}
        </button>

        <nav
          className={`glass flex flex-col rounded-3xl p-2 text-sm font-semibold transition-all duration-300 ${
            open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-3 scale-95 opacity-0"
          }`}
          aria-hidden={!open}
        >
          {LINKS.map(([l, h]) => (
            <a key={h} href={h} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="rounded-full px-5 py-2 text-center hover:bg-white/70">
              {l}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}