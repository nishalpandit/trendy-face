import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CircleCheck, Send } from "lucide-react";
import { sendMessage, type FormResult } from "@/api";
import type { Category } from "@/lib/format";
import { CategoryTag } from "./bits";
import SalonMap, { type Pin } from "./SalonMap";

export default function ContactPanel({ salons }: { salons: (Pin & { slug: string; address: string; category: Category })[] }) {
  const [state, setState] = useState<FormResult>({});
  const [v, setV] = useState({ name: "", email: "", message: "" });
  const [active, setActive] = useState(salons[0]?.id ?? null);
  const [pins] = useState(salons);
  const bind = (k: keyof typeof v) => ({
    id: k,
    name: k,
    value: v[k],
    required: true,
    className: "field",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value }),
  });
  const current = salons.find((s) => s.id === active);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setState(sendMessage(v));
  };

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="card p-8 lg:p-10">
          {state.ok ? (
            <div className="enter grid h-full place-items-center text-center">
              <div><CircleCheck size={48} className="mx-auto text-[#145239]" /><p className="mt-5 max-w-sm text-lg font-bold">{state.message}</p></div>
            </div>
          ) : (
            <form onSubmit={onSubmit}>
              <h2 className="text-2xl font-extrabold">Send us a message</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div><label className="label" htmlFor="name">Name</label><input {...bind("name")} autoComplete="name" /></div>
                <div><label className="label" htmlFor="email">Email</label><input {...bind("email")} type="email" autoComplete="email" /></div>
                <div className="sm:col-span-2"><label className="label" htmlFor="message">Message</label><textarea {...bind("message")} rows={6} minLength={10} placeholder="Include your booking ID if your message is about a visit." /></div>
              </div>
              {state.message && <p role="alert" className="mt-4 text-sm font-semibold text-rose">{state.message}</p>}
              <button className="btn-dark mt-6 !px-8"><Send size={16} />Send message</button>
            </form>
          )}
        </div>
        <div className="relative h-[520px] overflow-hidden rounded-3xl">
          <img src="/photos/p7195809.jpg" alt="Reception desk at a salon" className="h-full w-full object-cover" />
          <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-ivory/90 p-6 backdrop-blur">
            <p className="font-extrabold">About a specific visit?</p>
            <p className="mt-1 text-sm leading-6 text-mute">Your booking ID and salon address are in your booking history.</p>
            <Link to="/bookings" className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-rose">Open my bookings <ArrowRight size={15} /></Link>
          </div>
        </div>
      </div>

      <h2 className="mt-24 text-4xl font-extrabold lg:text-5xl">Our salons</h2>
      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <ul className="max-h-[560px] space-y-2 overflow-y-auto pr-1" data-lenis-prevent>
          {salons.map((s) => (
            <li key={s.id}>
              <button onClick={() => setActive(s.id)} aria-pressed={s.id === active} className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition ${s.id === active ? "border-ink bg-white shadow-soft" : "border-line hover:bg-white"}`}>
                <span className="flex items-center justify-between gap-3"><b>{s.name}</b><CategoryTag category={s.category} /></span>
                <span className="mt-1.5 block text-xs leading-5 text-mute">{s.address}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="card relative h-[560px] overflow-hidden">
          <SalonMap pins={pins} activeId={active} onSelect={setActive} />
          {current && <Link to={`/salons/${current.slug}`} className="btn-dark absolute top-4 right-4 z-[500]">View {current.name.replace("TrendyFace ", "")} <ArrowRight size={15} /></Link>}
        </div>
      </div>
    </>
  );
}
