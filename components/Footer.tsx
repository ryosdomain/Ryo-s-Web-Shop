import { SITE } from "@/config/site";

const SOCIALS = [
  ["GitHub", "https://github.com/ryosdomain"],
  ["Instagram", "https://www.instagram.com/ryos_domain"],
  ["Portfolio", "#"],
];

export default function Footer() {
  return (
    <footer id="contact" className="glass mx-auto mt-8 mb-6 grid gap-7 p-9 md:grid-cols-[1.5fr_1fr_1fr_1.4fr]" style={{ width: "min(var(--w), calc(100% - 2*var(--g)))" }}>
      <div>
        <a href="/" className="mb-2.5 flex items-center gap-2.5 text-lg font-extrabold"><i className="logo-dot" />{SITE.name}</a>
        <p className="text-mute text-sm leading-relaxed">Bright things for bright days. A 3D shopping experience made by Ryo.</p>
      </div>
      <div className="text-mute text-sm [&_a]:my-2 [&_a]:block [&_a:hover]:text-pink">
        <h4 className="text-ink mb-3 font-bold">Explore</h4>
        <a href="/">Home</a><a href="/?#mart">3D Mart</a><a href={SITE.shopUrl}>Full shop</a>
      </div>
      <div className="text-mute text-sm [&_a]:my-2 [&_a]:block [&_a:hover]:text-pink">
        <h4 className="text-ink mb-3 font-bold">Find me</h4>
        {SOCIALS.map(([label, href]) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
        ))}
      </div>
      <div>
        <h4 className="mb-3 font-bold">Get the next drop</h4>
        <div className="flex gap-2">
          <input className="field min-w-0 flex-1" type="email" placeholder="you@email.com" aria-label="Email" />
          <button className="btn btn-g btn-sm">Join</button>
        </div>
      </div>
      <div className="text-mute border-t border-black/10 pt-4 text-[13px] md:col-span-4">© 2026 {SITE.name}. All rights reserved.</div>
    </footer>
  );
}