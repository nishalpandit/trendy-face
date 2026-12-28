import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Scroll-scrubbed motion for server-rendered editorial pages: [data-speed], [data-unmask] and .kinetic-lines. */
export default function Parallax({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    let cancelled = false;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
        const s = Number(el.dataset.speed);
        gsap.fromTo(el, { y: s }, { y: -s, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-unmask]").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(30% 12% 30% 12% round 200px)" }, { clipPath: "inset(0% 0% 0% 0% round 32px)", ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top 30%", scrub: true, invalidateOnRefresh: true } });
      });
      gsap.utils.toArray<HTMLElement>(".kinetic-lines").forEach((el) => {
        gsap.from(el.querySelectorAll(".mask > span"), { yPercent: 115, duration: 1.1, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      });
    }, root);
    const refresh = () => {
      if (!cancelled) ScrollTrigger.refresh();
    };
    const raf = requestAnimationFrame(refresh);
    document.fonts?.ready.then(refresh).catch(() => {});
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, []);
  return <div ref={root}>{children}</div>;
}
