import { products } from "@/data/products";
import SpinButton from "./SpinButton";

export default function Intro() {
  return (
    <section id="intro" className="mx-auto px-(--g) py-8" style={{ maxWidth: "calc(var(--w) + 2*var(--g))" }}>
      <div className="glass p-[clamp(28px,6vw,64px)] text-center">
        <span className="glass inline-block rounded-full px-3.5 py-1.5 text-[13px] font-semibold">Winter drop is live</span>
        <h1 className="my-4 text-[clamp(40px,6vw,78px)] leading-[1.02] font-extrabold tracking-tight">
          Shop the future,<br /><span className="grad">step inside it.</span>
        </h1>
        <p className="text-mute mx-auto max-w-[46ch] text-lg leading-relaxed">Spin through our newest picks, then walk into a real 3D mart and take products off the wall yourself.</p>
        <div className="my-7 flex flex-wrap justify-center gap-3">
          <a className="btn" href="#shop">Enter the 3D mart</a>
          <SpinButton />
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {[[String(products.length), "Featured picks"], ["3D", "Walk-in store"], ["4.8★", "Average rating"]].map(([b, s]) => (
            <div key={s} className="glass rounded-[20px] px-5 py-3.5 text-left"><b className="block text-[22px]">{b}</b><small className="text-mute">{s}</small></div>
          ))}
        </div>
      </div>
    </section>
  );
}
