import { useEffect, useRef, useState } from "react";

/** Muted looping footage that only plays while on screen, with an animated poster fallback if the video file is unavailable. */
export default function Video({ name, className = "" }: { name: "hero" | "brush" | "facial" | "blowdry"; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (fallback) return;
    const v = ref.current;
    if (!v) return;
    // SSR may fail to load missing .mp4 files before React hydrates and attaches onError.
    if (v.error || v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      setFallback(true);
      return;
    }
    const onErr = () => setFallback(true);
    v.addEventListener("error", onErr);
    v.muted = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => v.removeEventListener("error", onErr);
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    io.observe(v);
    return () => {
      v.removeEventListener("error", onErr);
      io.disconnect();
    };
  }, [fallback]);

  return (
    <div className="tf-media relative h-full w-full overflow-hidden">
      {/* Keep a stable .tf-media wrapper so GSAP ScrollTrigger targets stay attached if <video> falls back to <img>. */}
      {fallback ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/media/${name}.jpg`}
          alt=""
          className={`tf-kenburns h-full w-full object-cover ${className}`}
        />
      ) : (
        <video
          ref={ref}
          className={`h-full w-full object-cover ${className}`}
          src={`/media/${name}.mp4`}
          poster={`/media/${name}.jpg`}
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setFallback(true)}
        />
      )}
    </div>
  );
}
