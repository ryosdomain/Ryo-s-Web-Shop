import Link from "next/link";
import { SITE } from "@/config/site";
import { products } from "@/data/products";

export default function Intro() {
  return (
    <section id="intro" className="mx-auto flex min-h-dvh items-center px-(--g) py-10" style={{ maxWidth: "calc(var(--w) + 2*var(--g))" }}>
  <div className="glass w-full p-[clamp(24px,5vw,56px)]">
        <h1 className="mb-8 text-[clamp(34px,5vw,60px)] leading-[1.05] font-extrabold tracking-tight">
          Hi, I&apos;m Ryo.<br />
          <span className="grad">This is my web shop.</span>
        </h1>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="glass rounded-[22px] p-6">
            <h2 className="mb-2 text-lg font-bold">About me</h2>
            <p className="text-mute leading-relaxed">
              I&apos;m a web developer who builds websites with React, Next.js and Tailwind CSS, and ships them with
              Git, GitHub, Vercel and Netlify. I like making interfaces that feel fun to use, not just functional.
            </p>
          </div>

          <div className="glass rounded-[22px] p-6">
            <h2 className="mb-2 text-lg font-bold">About {SITE.name}</h2>
            <p className="text-mute leading-relaxed">
              {SITE.name} is a prototype 3D online store with dummy products, built as a showcase of my work. Instead
              of a plain product grid, you can walk through a 3D mart, open any product from its frame, and check
              out through the cart.
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <a className="btn" href="#shop">Enter the 3D mart</a>
          <Link className="btn btn-o" href={SITE.shopUrl}>Browse all products</Link>
        </div>
      </div>
    </section>
  );
}