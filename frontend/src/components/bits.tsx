import { Star } from "lucide-react";
import { CATEGORY, type Category } from "@/lib/format";

export function CategoryTag({ category }: { category: Category }) {
  return <span className="inline-block rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: CATEGORY[category].color }}>{category}</span>;
}

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} className={i <= Math.round(value) ? "fill-[#c68a3f] text-[#c68a3f]" : "text-line"} />)}
    </span>
  );
}

export function PageHead({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div className="enter">
        <h1 className="text-4xl font-extrabold lg:text-5xl">{title}</h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-mute">{text}</p>
      </div>
      {children}
    </div>
  );
}
