"use client";
import { SITE } from "@/config/site";
import { useStore } from "./StoreContext";

const LINKS = [["Home", "#home"], ["About", "#intro"], ["3D Mart", "#shop"], ["Contact", "#contact"]];

export default function Header() {
  const { count, setCartOpen } = useStore();
  return (
    <header
      className="glass fixed left-1/2 z-50 flex -translate-x-1/2 items-center justify-between rounded-full py-2.5 pr-3 pl-5"
      style={{ top: "calc(12px + env(safe-area-inset-top, 0px))", width: "min(var(--w), calc(100% - 2*var(--g)))" }}
    >
      <a href="#home" className="flex items-center gap-2.5 text-lg font-extrabold"><i className="logo-dot" />{SITE.name}</a>
      <nav className="flex items-center gap-1.5 text-sm font-semibold">
        {LINKS.map(([l, h]) => (
          <a key={h} href={h} className="hidden rounded-full px-4 py-2 hover:bg-white/70 md:block">{l}</a>
        ))}
        <button className="btn btn-sm" onClick={() => setCartOpen(true)} aria-label="Open cart">
          Cart <b className="text-pink ml-1 rounded-full bg-white px-2">{count}</b>
        </button>
      </nav>
    </header>
  );
}
