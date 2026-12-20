import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import ShopBrowser from "@/components/ShopBrowser";
import { SITE } from "@/config/site";

export const metadata: Metadata = { title: `Shop · ${SITE.name}`, description: "Browse every product." };

export default function ShopPage() {
  return (
    <main className="mx-auto px-(--g) pt-28 pb-20" style={{ maxWidth: "calc(var(--w) + 2*var(--g))" }}>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-pink text-sm font-semibold">The full shop</p>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight md:text-5xl">Everything we sell</h1>
        </div>
        <Link href="/#shop" className="btn-line">Walk the 3D mart →</Link>
      </header>
      <Suspense fallback={<div className="h-96" />}>
        <ShopBrowser />
      </Suspense>
    </main>
  );
}
