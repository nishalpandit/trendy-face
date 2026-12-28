import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CalendarDays, Check, MapPin, Scissors, Tag, UserRound } from "lucide-react";
import { clock, inr, prettyDate, type Category } from "@/lib/format";
import { CategoryTag } from "../bits";

export type BookingSalon = { id: number; slug: string; name: string; category: Category; address: string; photo: string };
export type BookingService = { id: number; group: string; name: string; description: string; durationMin: number; price: number };
export type BookingAssociate = { id: number; name: string; speciality: string };

type State = { serviceIds: number[]; associateId: number | null; date: string | null; startMin: number | null; coupon: { code: string; discount: number } | null };

type Ctx = State & {
  salon: BookingSalon;
  services: BookingService[];
  associates: BookingAssociate[];
  selected: BookingService[];
  associate: BookingAssociate | undefined;
  subtotal: number;
  duration: number;
  total: number;
  set: (patch: Partial<State>) => void;
};

const BookingContext = createContext<Ctx | null>(null);
export const useBooking = () => useContext(BookingContext)!;

const STEPS = [
  ["services", "Services"],
  ["associate", "TF Associate"],
  ["schedule", "Date and time"],
  ["coupon", "Coupon"],
  ["summary", "Summary"],
  ["payment", "Payment"],
];
const EMPTY: State = { serviceIds: [], associateId: null, date: null, startMin: null, coupon: null };

function loadInitial(key: string, search: string): State {
  let next: State = { ...EMPTY };
  try {
    const saved = sessionStorage.getItem(key);
    if (saved) next = { ...EMPTY, ...JSON.parse(saved) };
  } catch {
    // Ignore malformed sessionStorage entry.
  }
  const q = new URLSearchParams(search);
  if (q.get("date") && q.get("time")) {
    next.date = q.get("date");
    next.startMin = Number(q.get("time"));
  }
  return next;
}

export default function BookingShell({
  salon,
  services,
  associates,
  children,
}: {
  salon: BookingSalon;
  services: BookingService[];
  associates: BookingAssociate[];
  children: ReactNode;
}) {
  const { pathname: path, search } = useLocation();
  const navigate = useNavigate();
  const key = `tf-book-${salon.slug}`;
  const [state, setState] = useState<State>(() => loadInitial(key, search));
  const step = Math.max(0, STEPS.findIndex(([s]) => path.endsWith("/" + s)));

  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore storage errors.
    }
  }, [state, key]);

  const selected = services.filter((s) => state.serviceIds.includes(s.id));
  const subtotal = selected.reduce((a, s) => a + s.price, 0);
  const duration = selected.reduce((a, s) => a + s.durationMin, 0);
  const total = subtotal - (state.coupon?.discount ?? 0);
  const associate = associates.find((a) => a.id === state.associateId);
  const hasServices = selected.length > 0;
  const hasTime = state.date !== null && state.startMin !== null;

  useEffect(() => {
    if (step > 0 && !hasServices) navigate(`/book/${salon.slug}/services`, { replace: true });
    else if (step > 2 && !hasTime) navigate(`/book/${salon.slug}/schedule`, { replace: true });
  }, [step, hasServices, hasTime, navigate, salon.slug]);

  const canContinue = step === 0 ? hasServices : step === 2 ? hasTime : true;
  const href = (i: number) => `/book/${salon.slug}/${STEPS[i][0]}`;
  const value: Ctx = { ...state, salon, services, associates, selected, associate, subtotal, duration, total, set: (p) => setState((s) => ({ ...s, ...p })) };

  return (
    <BookingContext.Provider value={value}>
      <div className="min-h-screen pt-[76px]">
        <div className="border-b border-line bg-white">
          <ol className="wrap flex gap-1 overflow-x-auto py-4">
            <li className="flex items-center gap-2 pr-2 text-xs font-bold whitespace-nowrap">
              <Link to={`/salons/${salon.slug}`} className="flex items-center gap-2"><span className="grid size-7 place-items-center rounded-full bg-rose text-white"><Check size={14} /></span> Salon</Link>
            </li>
            {STEPS.map(([s, label], i) => (
              <li key={s} className="flex flex-1 items-center gap-2 text-xs font-bold whitespace-nowrap">
                <span className={`h-px min-w-4 flex-1 transition-colors duration-500 ${i <= step ? "bg-rose" : "bg-line"}`} />
                <button disabled={i >= step} onClick={() => navigate(href(i))} className="flex items-center gap-2 enabled:cursor-pointer" aria-current={i === step ? "step" : undefined}>
                  <span className={`grid size-7 place-items-center rounded-full transition ${i < step ? "bg-rose text-white" : i === step ? "bg-ink text-white ring-4 ring-champagne" : "border border-line text-mute"}`}>{i < step ? <Check size={14} /> : i + 2}</span>
                  <span className={i === step ? "" : "text-mute"}>{label}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="wrap grid gap-8 py-10 lg:grid-cols-[1fr_380px]">
          <div key={path} className="enter min-w-0">{children}</div>

          <aside className="card h-fit overflow-hidden lg:sticky lg:top-[96px]">
            <div className="relative h-36">
              <img src={salon.photo} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 to-transparent" />
              <div className="absolute inset-x-5 bottom-4 text-white">
                <CategoryTag category={salon.category} />
                <p className="mt-2 text-lg font-extrabold">{salon.name}</p>
              </div>
            </div>
            <div className="space-y-4 p-5 text-sm">
              <p className="flex gap-3 text-xs leading-5 text-mute"><MapPin size={16} className="shrink-0 text-rose" />{salon.address}</p>
              <div className="flex gap-3 border-t border-line pt-4">
                <Scissors size={16} className="mt-0.5 shrink-0 text-rose" />
                <ul className="flex-1 space-y-2">
                  {selected.length ? selected.map((s) => <li key={s.id} className="flex justify-between gap-3"><span>{s.name}</span><b>{inr(s.price)}</b></li>) : <li className="text-mute">No services selected yet</li>}
                </ul>
              </div>
              <p className="flex gap-3"><UserRound size={16} className="mt-0.5 shrink-0 text-rose" />{associate?.name ?? <span className="text-mute">No TF Associate preference</span>}</p>
              <p className="flex gap-3"><CalendarDays size={16} className="mt-0.5 shrink-0 text-rose" />{hasTime ? <span>{prettyDate(state.date!)}, {clock(state.startMin!)}{duration ? ` to ${clock(state.startMin! + duration)}` : ""}</span> : <span className="text-mute">Date and time not chosen</span>}</p>
              {state.coupon && <p className="flex justify-between gap-3 text-[#145239]"><span className="flex gap-3"><Tag size={16} />{state.coupon.code}</span><b>−{inr(state.coupon.discount)}</b></p>}
              <div className="flex items-end justify-between border-t border-dashed border-line pt-4">
                <span className="text-mute">Total{duration ? `, ${duration} min` : ""}</span>
                <span className="text-3xl font-extrabold">{inr(total)}</span>
              </div>
              <div className="flex gap-2">
                <Link to={step === 0 ? `/salons/${salon.slug}` : href(step - 1)} className="btn-line !px-4" aria-label="Back"><ArrowLeft size={17} /></Link>
                {step < STEPS.length - 1 && (
                  <button className="btn-dark flex-1" disabled={!canContinue} onClick={() => navigate(href(step + 1))}>
                    {step === 1 && !state.associateId ? "Continue without preference" : "Continue"} <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </BookingContext.Provider>
  );
}

export function StepTitle({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-extrabold lg:text-4xl">{title}</h1>
      <p className="mt-2 text-sm leading-7 text-mute">{text}</p>
    </div>
  );
}
