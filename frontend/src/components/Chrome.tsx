import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { CalendarCheck, MapPin, Menu, UserRound, X } from "lucide-react";
import Logo from "./Logo";

const PAGES = [
  ["/", "Home"],
  ["/salons", "Find a salon"],
  ["/rituals", "Rituals"],
  ["/contact", "Contact"],
];

export function Header() {
  const path = useLocation().pathname;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [path]);
  useEffect(() => setOpen(false), [path]);

  const overHero = path === "/" && !scrolled && !open;
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h) || (h === "/salons" && path.startsWith("/book/")));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[1100] transition-colors duration-500 ${
        overHero
          ? "text-ivory"
          : "bg-ink/95 text-ivory shadow-soft backdrop-blur-xl"
      }`}
    >
      <div className="wrap flex h-[76px] items-center justify-between gap-6">
        <Link to="/" aria-label="TrendyFace home"><Logo light /></Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {PAGES.map(([href, label]) => (
            <Link key={href} to={href} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${active(href) ? "bg-ivory text-ink" : "hover:bg-white/15"}`}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to="/bookings"
            className={`hidden items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition sm:flex ${
              active("/booking") ? "bg-ivory text-ink" : "hover:bg-white/15"
            }`}
          >
            <CalendarCheck size={17} /> My bookings
          </Link>
          <Link
            to="/profile"
            aria-label="Profile"
            className={`grid size-11 place-items-center rounded-full border transition ${
              active("/profile") ? "border-ivory bg-ivory text-ink" : "border-current/25 hover:bg-white/15"
            }`}
          >
            <UserRound size={18} />
          </Link>
          <button className="grid size-11 place-items-center lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <nav className="wrap grid gap-1 pb-5 lg:hidden">
          {[...PAGES, ["/bookings", "My bookings"]].map(([href, label]) => (
            <Link key={href} to={href} className="rounded-2xl px-4 py-3 font-semibold hover:bg-white/10">
              {label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  const path = useLocation().pathname;
  if (path.startsWith("/book/") || path === "/salons") return null;
  return (
    <footer className="relative overflow-hidden bg-ink text-ivory">
      <div className="wrap grid gap-12 py-20 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-6 max-w-sm text-sm leading-7 text-ivory/65">Discover the nearest TrendyFace salon, choose what you need and reserve a time that suits you.</p>
          <Link to="/salons" className="btn-light mt-7"><MapPin size={16} /> Find a salon</Link>
        </div>
        {[
          ["Explore", [["/salons", "Nearby salons"], ["/rituals", "Rituals"]]],
          ["Company", [["/contact", "Contact"]]],
          ["Your account", [["/bookings", "Booking history"], ["/profile", "Profile"]]],
        ].map(([title, links]) => (
          <div key={title as string}>
            <h3 className="text-sm font-bold text-blush">{title as string}</h3>
            <ul className="mt-5 space-y-3 text-sm text-ivory/70">
              {(links as string[][]).map(([h, l]) => <li key={h}><Link className="transition hover:text-ivory" to={h}>{l}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <p aria-hidden className="pointer-events-none -mb-[0.22em] text-center text-[13.5vw] leading-none font-extrabold tracking-[-0.05em] text-ivory/[0.06]">TRENDYFACE</p>
      <div className="wrap flex flex-wrap justify-between gap-3 border-t border-ivory/10 py-6 text-xs text-ivory/50">
        <span>© {new Date().getFullYear()} TrendyFace Private Limited</span>
        <span>Preview build with sample salon data</span>
      </div>
    </footer>
  );
}
