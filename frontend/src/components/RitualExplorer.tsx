import { Link } from "react-router-dom";
import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { RITUALS } from "@/lib/rituals";
import ParticleMorph from "./ParticleMorph";

export default function RitualExplorer() {
  const [idx, setIdx] = useState(0);
  const [stage, setStage] = useState(0);
  const progress = useRef(0);
  const r = RITUALS[idx];

  const go = (s: number) => {
    setStage(s);
    progress.current = s;
  };
  const pick = (i: number) => {
    setIdx(i);
    go(0);
  };

  return (
    <section className="min-h-screen pt-[76px] text-ivory transition-colors duration-1000" style={{ background: r.bg }}>
      <div className="wrap py-10">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <h1 className="rise text-4xl font-extrabold lg:text-6xl"><span className="mask"><span>Explore the rituals</span></span></h1>
          <div className="flex rounded-full bg-white/10 p-1.5" role="tablist">
            {RITUALS.map((x, i) => (
              <button key={x.key} role="tab" aria-selected={i === idx} onClick={() => pick(i)} className="cursor-pointer rounded-full px-6 py-2.5 text-sm font-bold transition" style={i === idx ? { background: x.accent, color: x.bg } : undefined}>{x.name}</button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1fr_1.2fr_0.8fr]">
          <div key={r.key} className="enter order-2 lg:order-1">
            <h2 className="text-3xl font-extrabold lg:text-4xl" style={{ color: r.accent }}>{r.title}</h2>
            <p key={stage} className="enter mt-5 min-h-24 text-lg leading-8 text-ivory/80">{r.stages[stage].text}</p>
            <Link to="/salons" className="btn-light mt-6">Find a salon <ArrowRight size={16} /></Link>
          </div>

          <div className="relative order-1 cursor-pointer lg:order-2" onClick={() => go((stage + 1) % 3)}>
            <p aria-hidden className="pointer-events-none absolute inset-x-0 top-0 text-center text-[9vw] leading-none font-extrabold opacity-[0.07]">{r.stages[stage].name}</p>
            <ParticleMorph key={r.key} images={r.images} progress={progress} className="mx-auto max-w-[min(100%,68svh)]" />
          </div>

          <ol className="order-3 space-y-3">
            {r.stages.map((s, i) => (
              <li key={s.name}>
                <button onClick={() => go(i)} aria-pressed={i === stage} className={`flex w-full cursor-pointer items-center gap-4 rounded-3xl border p-3 text-left transition duration-500 ${i === stage ? "border-transparent bg-white/15" : "border-white/10 hover:bg-white/5"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.images[i]} alt="" className="size-20 rounded-2xl bg-black object-cover" />
                  <span><b className="block text-lg">{s.name}</b><span className="text-xs text-ivory/55">{["Ingredient", "Powder", "Product"][i]}</span></span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-10 grid gap-px overflow-hidden rounded-3xl bg-white/10 sm:grid-cols-4">
          {r.feel.map((f, i) => (
            <div key={f} className="p-6" style={{ background: r.bg }}>
              <p className="text-4xl font-extralight" style={{ color: r.accent }}>{i + 1}</p>
              <p className="mt-3 font-bold">{f}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
