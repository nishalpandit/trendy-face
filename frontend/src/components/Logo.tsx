export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt=""
        width={48}
        height={48}
        className="size-12 shrink-0 object-contain"
      />
      <span className="leading-none">
        <span className={`block text-[17px] font-extrabold tracking-[0.2em] ${light ? "text-ivory" : "text-ink"}`}>TRENDYFACE</span>
        <span className={`mt-1 block text-[10px] font-semibold tracking-[0.12em] ${light ? "text-champagne" : "text-rose"}`}>Private Limited</span>
      </span>
    </span>
  );
}
