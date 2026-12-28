import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { listAllSalons } from "@/api";
import { addDays, clock, inr, nowIST, prettyDate, type Category } from "@/lib/format";
import { CategoryTag, Stars } from "./bits";

const CATEGORIES: ("All" | Category)[] = ["All", "Signature", "Prestige", "Premium", "Xpress"];

export default function Discover() {
  const [category, setCategory] = useState<"All" | Category>("All");
  const [allSalons] = useState(() => listAllSalons());

  const today = nowIST().date;
  const dayName = (d: string) => (d === today ? "Today" : d === addDays(today, 1) ? "Tomorrow" : prettyDate(d));
  const salons = category === "All" ? allSalons : allSalons.filter((s) => s.category === category);

  return (
    <div className="wrap pt-[108px] pb-20">
      <header className="flex flex-col gap-3 border-b border-line pb-8">
        <p className="kicker">TrendyFace Studios</p>
        <h1 className="text-4xl font-extrabold lg:text-5xl">Our Salons</h1>
        <p className="flex items-center gap-1.5 text-sm text-mute">
          <MapPin size={15} className="text-rose" />
          <span>Bengaluru</span>
          <span className="text-mute/40">·</span>
          <span>{salons.length} {salons.length === 1 ? "salon" : "salons"} available</span>
        </p>
      </header>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition ${
              category === c
                ? "bg-ink text-ivory"
                : "border border-line bg-white text-mute hover:border-ink hover:text-ink"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {salons.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <p className="text-lg font-bold">No {category} salons found.</p>
          <p className="mt-2 text-sm text-mute">Try clearing the category filter to view all available salons.</p>
          <button className="btn-line mt-5 !py-2.5" onClick={() => setCategory("All")}>
            Show all categories
          </button>
        </div>
      ) : (
        <ol className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {salons.map((s) => (
            <li key={s.id} className="card flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
              <Link to={`/salons/${s.slug}`} className="group relative aspect-[4/3] w-full overflow-hidden bg-champagne/40">
                <img
                  src={s.photos[0]}
                  alt={s.name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute top-3.5 left-3.5"><CategoryTag category={s.category} /></span>
              </Link>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg leading-snug font-extrabold">
                    <Link to={`/salons/${s.slug}`} className="hover:text-rose">{s.name}</Link>
                  </h2>
                  <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-ink">
                    <Stars value={s.rating} size={13} />
                    {s.rating.toFixed(1)}
                  </span>
                </div>

                <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-mute">{s.address}</p>

                <div className="mt-4 border-t border-line pt-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold text-mute">
                    <Clock size={12} className="text-rose" />
                    {s.slotDate ? `Next slots · ${dayName(s.slotDate)}` : "No open slots soon"}
                  </p>
                  {s.slots.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {s.slots.slice(0, 3).map((t) => (
                        <Link
                          key={t}
                          to={`/book/${s.slug}/services?date=${s.slotDate}&time=${t}`}
                          className="rounded-full border border-line bg-ivory px-3 py-1 text-xs font-semibold transition hover:border-ink hover:bg-ink hover:text-white"
                        >
                          {clock(t)}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                  <span className="text-xs text-mute">
                    From <b className="text-base text-ink">{inr(s.fromPrice)}</b>
                  </span>
                  <Link to={`/book/${s.slug}/services`} className="btn-dark !px-5 !py-2.5 !text-xs">
                    Book <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
