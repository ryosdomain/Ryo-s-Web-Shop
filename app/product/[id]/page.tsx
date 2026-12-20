import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { products } from "@/data/products";
import { SITE } from "@/config/site";
import { getProduct, money, related } from "@/lib/catalog";
import ProductArt from "@/components/ProductArt";
import ProductActions from "@/components/ProductActions";
import ProductCard from "@/components/ProductCard";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).id);
  return p ? { title: `${p.name} · ${SITE.name}`, description: p.description } : {};
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).id);
  if (!p) notFound();

  return (
    <main className="mx-auto px-(--g) pt-28 pb-20" style={{ maxWidth: "calc(var(--w) + 2*var(--g))" }}>
      <nav aria-label="Breadcrumb" className="text-mute mb-6 flex flex-wrap items-center gap-2 text-sm">
        <Link href="/shop" className="hover:text-ink">Shop</Link><span>/</span>
        <Link href={`/shop?cat=${encodeURIComponent(p.category)}`} className="hover:text-ink">{p.category}</Link><span>/</span>
        <span className="text-ink font-medium">{p.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="surface overflow-hidden"><ProductArt p={p} className="aspect-square w-full" /></div>
        </div>

        <div className="max-w-xl">
          <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: p.color }}><i className="h-2 w-2 rounded-full" style={{ background: p.color }} />{p.category}</p>
          <h1 className="mt-2 text-4xl leading-tight font-extrabold tracking-tight md:text-5xl">{p.name}</h1>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{money(p.price)}</span>
            {p.rating ? <span className="text-mute text-sm"><span className="text-[#ff9f1c]">★</span> {p.rating}</span> : null}
            {p.stock ? <span className="text-green text-sm font-semibold">{p.stock} in stock</span> : null}
          </div>
          <p className="text-mute mt-5 text-lg leading-relaxed">{p.description}</p>

          {p.details?.length ? (
            <ul className="mt-6 grid gap-2.5">
              {p.details.map((d) => (
                <li key={d} className="flex items-start gap-3 text-[15px]">
                  <svg className="mt-0.5 shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={p.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{d}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-8"><ProductActions p={p} /></div>

          <div className="border-ink/10 text-mute mt-8 grid gap-2 border-t pt-5 text-sm">
            {SITE.perks.map((x) => <p key={x}>✓ {x}</p>)}
            <Link href="/#shop" className="text-ink mt-1 font-semibold underline-offset-4 hover:underline">See it in the 3D mart →</Link>
          </div>
        </div>
      </div>

      <section className="mt-20" aria-labelledby="more">
        <h2 id="more" className="mb-6 text-2xl font-bold tracking-tight">You might also like</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {related(p).map((r) => <ProductCard key={r.id} p={r} />)}
        </div>
      </section>
    </main>
  );
}
