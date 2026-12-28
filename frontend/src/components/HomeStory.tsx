import { Link } from "react-router-dom";
import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { CATEGORY, type Category } from "@/lib/format";
import { RITUALS } from "@/lib/rituals";
import ParticleMorph from "./ParticleMorph";
import Video from "./Video";

const rose = RITUALS[0];

const JOURNEY = [
  { n: "1", title: "Find what is near", text: "Share your location and see TrendyFace salons within 5 km, nearest first, on a list and a map.", video: "hero" as const },
  { n: "2", title: "Choose your services", text: "Build the visit around you: hair, skin, hands and feet, with duration and price shown up front.", video: "facial" as const },
  { n: "3", title: "Pick your moment", text: "Request a TF Associate if you like, then take any open time on the calendar.", video: "brush" as const },
  { n: "4", title: "Pay and arrive", text: "Apply a coupon, pay through Cashfree and keep your unique booking ID.", video: "blowdry" as const },
];

const PANELS: [Category, string][] = [
  ["Xpress", "/photos/p5368626.jpg"],
  ["Premium", "/photos/p3992879.jpg"],
  ["Prestige", "/photos/p13068379.jpg"],
  ["Signature", "/photos/p7195809.jpg"],
];

export default function HomeStory() {
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const heroRevealed = useRef(false);
  const [stage, setStage] = useState(0);
  const [panel, setPanel] = useState(3);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    let cancelled = false;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Clean full-bleed parallax hero — no pinning, no arch cutout, stays in lockstep with Lenis.
        gsap.timeline({
          scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
        })
          .fromTo(".hero-film .tf-media", { scale: 1, yPercent: 0 }, { scale: 1.08, yPercent: 14, ease: "none" }, 0)
          .fromTo(".hero-copy", { y: 0, opacity: 1 }, { y: -56, opacity: 0.15, ease: "none" }, 0);

        // Animate hero headline once on mount without any re-parenting replay.
        if (!heroRevealed.current) {
          gsap.fromTo(
            ".hero .mask > span",
            { yPercent: 112, rotate: 3 },
            {
              yPercent: 0,
              rotate: 0,
              duration: 1.05,
              stagger: 0.12,
              ease: "expo.out",
              clearProps: "transform",
              onComplete: () => { heroRevealed.current = true; },
            },
          );
        }

        gsap.utils.toArray<HTMLElement>(".drift").forEach((el, i) => {
          gsap.fromTo(el, { xPercent: i % 2 ? -28 : 0 }, { xPercent: i % 2 ? 0 : -28, ease: "none", scrollTrigger: { trigger: ".kinetic", start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } });
        });

        gsap.fromTo(".reveal-film", { clipPath: "inset(18% 22% 18% 22% round 40px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: ".reveal", start: "top 80%", end: "center center", scrub: true, invalidateOnRefresh: true } });
        gsap.fromTo(".reveal-film .tf-media", { yPercent: -8, scale: 1.18 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".reveal", start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } });
        gsap.utils.toArray<HTMLElement>(".lines").forEach((el) => {
          gsap.from(el.querySelectorAll(".mask > span"), { yPercent: 115, rotate: 3, duration: 1.1, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 82%", once: true } });
        });
      });

      ScrollTrigger.create({
        trigger: ".ritual", start: "top top", end: "+=260%", pin: true, scrub: true, invalidateOnRefresh: true,
        onUpdate: (s) => {
          // Hold on each photograph, travel between them.
          const t = gsap.utils.clamp;
          const p = t(0, 1, (s.progress - 0.14) / 0.26) + t(0, 1, (s.progress - 0.6) / 0.26);
          progress.current = p;
          const next = Math.round(p);
          setStage((prev) => (prev === next ? prev : next));
          gsap.set(".ritual-bar", { scaleX: s.progress });
        },
      });

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const track = root.current?.querySelector<HTMLElement>(".track");
        if (!track) return;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const slide = gsap.to(track, { x: () => -distance(), ease: "none", scrollTrigger: { trigger: ".journey", start: "top top", end: () => `+=${distance()}`, pin: true, scrub: true, invalidateOnRefresh: true } });
        gsap.utils.toArray<HTMLElement>(".slide-media .tf-media").forEach((v) => {
          gsap.fromTo(v, { xPercent: -7, scale: 1.18 }, { xPercent: 7, scale: 1.18, ease: "none", scrollTrigger: { trigger: v.parentElement, containerAnimation: slide, start: "left right", end: "right left", scrub: true } });
        });
      });
    }, root);

    const refresh = () => {
      if (!cancelled) ScrollTrigger.refresh();
    };
    document.fonts?.ready.then(refresh).catch(() => {});

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  return (
    <div ref={root}>
      <section className="hero relative h-[100svh] min-h-[640px] overflow-hidden bg-ink text-ivory">
        <div className="hero-film absolute inset-0">
          <Video name="hero" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/25 to-ink/35" />
        </div>
        <div className="hero-copy wrap relative flex h-full flex-col justify-end pb-10 will-change-transform">
          <h1 className="text-[clamp(3.2rem,9.4vw,9.5rem)] leading-[0.94] font-extrabold">
            <span className="hero-a mask"><span>Beauty, close</span></span>
            <span className="hero-b mask text-right text-champagne"><span>to where you are</span></span>
          </h1>
          <div className="hero-foot mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-ivory/25 pt-7">
            <p className="max-w-md leading-7 text-ivory/80">Discover your nearest TrendyFace salon, choose your services and reserve a time, all in a few calm steps.</p>
            <div className="flex gap-3">
              <Link to="/salons" className="btn-light !px-8 !py-4"><MapPin size={17} /> Find a salon near you</Link>
              <Link to="/rituals" className="btn border border-ivory/40 hover:bg-ivory hover:text-ink">Explore rituals</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="kinetic overflow-hidden border-b border-line py-14 whitespace-nowrap" aria-label="Hair, skin, hands and feet">
        <p className="drift text-[8vw] leading-tight font-extrabold tracking-[-0.045em]">Cut &amp; colour <span className="text-rose">Skin rituals</span> Hair spa <span className="text-rose">Manicure</span> Cut &amp; colour</p>
        <p className="drift text-[8vw] leading-tight font-extralight tracking-[-0.045em] text-mute">Rose petal · Turmeric · Neem · Saffron · Aloe · Rose petal · Turmeric</p>
      </section>

      <section className="ritual relative h-[100svh] min-h-[660px] overflow-hidden text-ivory" style={{ background: rose.bg }}>
        <div className="wrap grid h-full items-center gap-6 pt-[76px] lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="text-sm font-bold" style={{ color: rose.accent }}>From ingredient to ritual</p>
            <div className="relative mt-5 min-h-[210px] lg:min-h-[320px]">
              {rose.stages.map((s, i) => (
                <div key={s.name} className={`absolute inset-0 transition duration-700 ${stage === i ? "opacity-100" : "pointer-events-none translate-y-8 opacity-0"}`}>
                  <h2 className="text-6xl font-extrabold lg:text-[7.5rem] lg:leading-none">{s.name}</h2>
                  <p className="mt-5 max-w-md text-lg leading-8 text-ivory/75">{s.text}</p>
                </div>
              ))}
            </div>
            <ol className="grid max-w-md grid-cols-3 text-sm font-semibold">
              {["Ingredient", "Powder", "Product"].map((l, i) => <li key={l} className={`pb-3 transition ${i <= stage ? "" : "text-ivory/35"}`}>{l}</li>)}
            </ol>
            <div className="h-px max-w-md bg-ivory/15"><div className="ritual-bar h-full origin-left scale-x-0" style={{ background: rose.accent }} /></div>
            <Link to="/rituals" className="mt-8 inline-flex items-center gap-2 text-sm font-bold hover:underline">Explore all three rituals <ArrowRight size={16} /></Link>
          </div>
          <div className="mx-auto w-full max-w-[min(100%,78svh)]">
            <ParticleMorph images={rose.images} progress={progress} />
          </div>
        </div>
      </section>

      <section className="journey overflow-hidden bg-ivory lg:h-[100svh] lg:min-h-[660px]">
        <div className="track flex w-full flex-col gap-10 px-6 py-20 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-8 lg:px-10 lg:pt-[96px] lg:pb-10">
          <div className="lines shrink-0 lg:w-[34vw] lg:pr-8">
            <h2 className="text-5xl leading-[1.02] font-extrabold lg:text-7xl">
              <span className="mask"><span>Four moves</span></span>
              <span className="mask"><span>to your chair.</span></span>
            </h2>
            <p className="mt-6 max-w-sm leading-7 text-mute">Booking follows the same clear order every time. Keep scrolling to walk through it.</p>
          </div>
          {JOURNEY.map((j, i) => (
            <article key={j.n} className={`flex shrink-0 flex-col lg:h-full lg:w-[46vw] ${i % 2 ? "lg:flex-col-reverse" : ""}`}>
              <div className="slide-media h-64 overflow-hidden rounded-[2rem] lg:h-auto lg:flex-1"><Video name={j.video} /></div>
              <div className="flex items-start gap-6 py-6">
                <span className="text-7xl leading-none font-extralight text-rose">{j.n}</span>
                <div>
                  <h3 className="text-3xl font-bold">{j.title}</h3>
                  <p className="mt-2 max-w-md text-sm leading-7 text-mute">{j.text}</p>
                </div>
              </div>
            </article>
          ))}
          <div className="grid shrink-0 place-items-center lg:w-[30vw]">
            <Link to="/salons" className="group grid size-60 place-items-center rounded-full bg-ink text-center font-bold text-ivory transition duration-500 hover:scale-105 hover:bg-rose">
              <span>Start with<br />your location<ArrowUpRight className="mx-auto mt-3 transition group-hover:rotate-45" /></span>
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-white py-28">
        <div className="wrap">
          <div className="lines flex flex-wrap items-end justify-between gap-6">
            <h2 className="text-5xl font-extrabold lg:text-7xl"><span className="mask"><span>Four kinds of</span></span><span className="mask"><span>TrendyFace.</span></span></h2>
            <p className="max-w-sm leading-7 text-mute">Every salon carries a franchise category, shown by colour wherever you see it.</p>
          </div>
          <div className="mt-14 flex flex-col gap-3 lg:h-[560px] lg:flex-row">
            {PANELS.map(([name, img], i) => (
              <Link key={name} to="/salons" onMouseEnter={() => setPanel(i)} onFocus={() => setPanel(i)}
                className="group relative h-72 overflow-hidden rounded-[2rem] text-white transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:h-auto lg:basis-0"
                style={{ flexGrow: panel === i ? 3.2 : 1 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt={`TrendyFace ${name} salon`} className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
                <div className="absolute inset-0 transition-opacity duration-700" style={{ background: `linear-gradient(to top, ${CATEGORY[name].color} 4%, transparent 75%)`, opacity: panel === i ? 0.95 : 0.85 }} />
                <div className="absolute inset-x-7 bottom-7">
                  <h3 className="text-3xl font-extrabold">{name}</h3>
                  <p className={`mt-2 max-w-sm text-sm leading-6 transition duration-500 ${panel === i ? "opacity-90" : "lg:opacity-0"}`}>{CATEGORY[name].line}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="reveal relative h-[100svh] min-h-[600px] overflow-hidden bg-ink text-ivory">
        <div className="reveal-film absolute inset-0"><Video name="facial" /><div className="absolute inset-0 bg-ink/40" /></div>
        <div className="lines wrap relative flex h-full flex-col items-center justify-center text-center">
          <h2 className="text-5xl leading-[1.02] font-extrabold lg:text-8xl">
            <span className="mask"><span>Take the hour.</span></span>
            <span className="mask"><span className="font-extralight">We will keep the chair.</span></span>
          </h2>
          <Link to="/salons" className="btn-light mt-10 !px-9 !py-4">Book an appointment <ArrowRight size={16} /></Link>
        </div>
      </section>
    </div>
  );
}
