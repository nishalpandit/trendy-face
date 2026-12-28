import { useMemo, useState } from 'react';
import { Link, Outlet, useNavigate, useParams } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Clock, Lock, Plus, ShieldCheck, Users } from 'lucide-react';
import { createTestOrder, getCoupons, getDaySlots, getSalonBySlug } from '@/api';
import CouponStep from '@/components/booking/CouponStep';
import BookingShell, { StepTitle, useBooking } from '@/components/booking/Shell';
import { addDays, BOOKING_WINDOW_DAYS, clock, inr, nowIST, prettyDate } from '@/lib/format';
import NotFoundPage from './NotFoundPage';

const ART: Record<string, string> = {
  Hair: '/photos/p3993320.jpg',
  Skin: '/media/facial.jpg',
  'Hands & Feet': '/photos/p7750108.jpg',
};

const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);

export default function BookingFlowPage() {
  const { slug = '' } = useParams();
  const data = getSalonBySlug(slug);
  if (!data) return <NotFoundPage />;
  const { id, slug: sSlug, name, category, address, photos } = data.salon;
  return (
    <BookingShell salon={{ id, slug: sSlug, name, category, address, photo: photos[0] }} services={data.services} associates={data.associates}>
      <Outlet />
    </BookingShell>
  );
}

export function ServicesStep() {
  const { services, serviceIds, set } = useBooking();
  const toggle = (id: number) =>
    set({ serviceIds: serviceIds.includes(id) ? serviceIds.filter((x) => x !== id) : [...serviceIds, id], coupon: null });
  return (
    <>
      <StepTitle title="Choose your services" text="Select one or more. Your appointment length and total update as you go." />
      {[...new Set(services.map((s) => s.group))].map((g) => (
        <section key={g} className="mb-8">
          <div className="relative mb-3 h-24 overflow-hidden rounded-3xl">
            <img src={ART[g]} alt="" className="h-full w-full object-cover" />
            <h2 className="absolute inset-0 flex items-center bg-gradient-to-r from-ink/80 to-ink/10 px-6 text-2xl font-extrabold text-white">{g}</h2>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {services.filter((s) => s.group === g).map((s) => {
              const on = serviceIds.includes(s.id);
              return (
                <button key={s.id} aria-pressed={on} onClick={() => toggle(s.id)} className={`card flex cursor-pointer flex-col p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lift ${on ? '!border-rose !bg-[#fbf0ec] ring-1 ring-rose' : ''}`}>
                  <span className="flex w-full items-start justify-between gap-4">
                    <b>{s.name}</b>
                    <span className={`grid size-7 shrink-0 place-items-center rounded-full transition ${on ? 'bg-rose text-white' : 'border border-line'}`}>{on ? <Check size={15} /> : <Plus size={15} />}</span>
                  </span>
                  <span className="mt-1.5 flex-1 text-sm leading-6 text-mute">{s.description}</span>
                  <span className="mt-4 flex w-full items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-mute"><Clock size={13} />{s.durationMin} min</span>
                    <span className="text-lg font-extrabold">{inr(s.price)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}

export function AssociateStep() {
  const { associates, associateId, set } = useBooking();
  const options = [{ id: null as number | null, name: 'No preference', speciality: 'The salon assigns an available TF Associate.' }, ...associates];
  return (
    <>
      <StepTitle title="Choose a TF Associate" text="This step is optional. Pick someone, or continue and let the salon assign an associate." />
      <div className="grid gap-4 sm:grid-cols-2" role="radiogroup">
        {options.map((a) => {
          const on = associateId === a.id;
          return (
            <button key={a.id ?? 'any'} role="radio" aria-checked={on} onClick={() => set({ associateId: a.id })} className={`card flex cursor-pointer items-center gap-5 p-6 text-left transition hover:-translate-y-0.5 hover:shadow-lift ${on ? '!border-rose !bg-[#fbf0ec] ring-1 ring-rose' : ''}`}>
              <span className="grid size-16 shrink-0 place-items-center rounded-full bg-champagne text-lg font-extrabold text-rose">
                {a.id ? a.name.split(' ').map((w) => w[0]).join('') : <Users />}
              </span>
              <span className="flex-1"><b className="block text-lg">{a.name}</b><span className="text-sm text-mute">{a.speciality}</span></span>
              <span className={`grid size-7 shrink-0 place-items-center rounded-full ${on ? 'bg-rose text-white' : 'border border-line'}`}>{on && <Check size={15} />}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-8 h-56 overflow-hidden rounded-3xl">
        <img src="/photos/p5368626.jpg" alt="A stylist at work" className="h-full w-full object-cover" />
      </div>
    </>
  );
}

export function ScheduleStep() {
  const { salon, duration, associateId, date, startMin, set } = useBooking();
  const today = nowIST().date;
  const last = addDays(today, BOOKING_WINDOW_DAYS);
  const day = date && date >= today && date <= last ? date : today;
  const [month, setMonth] = useState(day.slice(0, 7));

  const slots = useMemo(
    () => (duration ? getDaySlots(salon.id, day, duration, associateId) : []),
    [salon.id, day, duration, associateId],
  );

  const [y, m] = month.split('-').map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const shift = (n: number) => setMonth(iso(y, m - 1 + n, 1).slice(0, 7));
  const parts: [string, number, number][] = [['Morning', 0, 720], ['Afternoon', 720, 1020], ['Evening', 1020, 1440]];

  return (
    <>
      <StepTitle title="Pick a date and time" text="Only open times can be selected. Times are shown in India Standard Time." />
      <div className="grid items-start gap-5 xl:grid-cols-[360px_1fr]">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <button className="grid size-9 cursor-pointer place-items-center rounded-full border border-line disabled:cursor-default disabled:opacity-30" disabled={month <= today.slice(0, 7)} onClick={() => shift(-1)} aria-label="Previous month"><ChevronLeft size={17} /></button>
            <b>{new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</b>
            <button className="grid size-9 cursor-pointer place-items-center rounded-full border border-line disabled:cursor-default disabled:opacity-30" disabled={month >= last.slice(0, 7)} onClick={() => shift(1)} aria-label="Next month"><ChevronRight size={17} /></button>
          </div>
          <div className="mt-5 grid grid-cols-7 gap-1 text-center text-sm">
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <span key={d} className="pb-2 text-xs font-bold text-mute">{d}</span>)}
            {Array.from({ length: lead }, (_, i) => <span key={'x' + i} />)}
            {Array.from({ length: count }, (_, i) => {
              const d = iso(y, m - 1, i + 1);
              const off = d < today || d > last;
              return (
                <button key={d} disabled={off} onClick={() => set({ date: d, startMin: null })} aria-pressed={d === day} aria-label={prettyDate(d, true)}
                  className={`aspect-square cursor-pointer rounded-full font-semibold transition disabled:cursor-not-allowed disabled:text-mute/30 ${d === day ? 'bg-ink text-white' : 'enabled:hover:bg-champagne'} ${d === today && d !== day ? 'ring-1 ring-rose' : ''}`}>
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>
        <div className="card min-h-[390px] p-6">
          <h2 className="text-xl font-extrabold">{prettyDate(day, true)}</h2>
          {!slots.some((s) => s.available) && <p className="mt-4 rounded-2xl bg-champagne/60 p-4 text-sm">No open times on this day. Please choose another date.</p>}
          {parts.map(([label, from, to]) => {
            const list = slots.filter((s) => s.start >= from && s.start < to);
            if (!list.length) return null;
            return (
              <div key={label} className="mt-5">
                <h3 className="text-xs font-bold text-mute">{label}</h3>
                <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {list.map((s) => {
                    const on = date === day && startMin === s.start;
                    return (
                      <button key={s.start} disabled={!s.available} aria-pressed={on} onClick={() => set({ date: day, startMin: s.start })}
                        className={`cursor-pointer rounded-xl border py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:border-transparent disabled:bg-ivory disabled:font-medium disabled:text-mute/40 disabled:line-through ${on ? 'border-ink bg-ink text-white' : 'border-line enabled:hover:border-rose enabled:hover:bg-[#fbf0ec]'}`}>
                        {clock(s.start)}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

export function CouponStepPage() {
  const coupons = getCoupons().map(({ code, description, minAmount }) => ({ code, description, minAmount }));
  return <CouponStep coupons={coupons} />;
}

export function SummaryStep() {
  const { salon, selected, associate, date, startMin, duration, subtotal, coupon, total } = useBooking();
  if (date === null || startMin === null) return null;
  const rows = [
    ['Salon', `${salon.name}, ${salon.address}`, ''],
    ['Services', selected.map((s) => s.name).join(', '), 'services'],
    ['TF Associate', associate?.name ?? 'No preference', 'associate'],
    ['Date', prettyDate(date, true), 'schedule'],
    ['Time', `${clock(startMin)} to ${clock(startMin + duration)} (${duration} minutes)`, 'schedule'],
  ];
  return (
    <>
      <StepTitle title="Booking summary" text="Check the details before you pay." />
      <dl className="card divide-y divide-line px-6">
        {rows.map(([k, v, edit]) => (
          <div key={k} className="grid gap-1 py-5 sm:grid-cols-[150px_1fr_auto] sm:gap-4">
            <dt className="text-sm text-mute">{k}</dt>
            <dd className="font-bold">{v}</dd>
            {edit ? <Link to={`/book/${salon.slug}/${edit}`} className="text-sm font-bold text-rose hover:underline">Edit</Link> : <span />}
          </div>
        ))}
      </dl>
      <div className="card mt-5 p-6">
        <h2 className="text-xl font-extrabold">Price details</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {selected.map((s) => <li key={s.id} className="flex justify-between"><span>{s.name}</span><span>{inr(s.price)}</span></li>)}
          <li className="flex justify-between border-t border-line pt-3 font-bold"><span>Subtotal</span><span>{inr(subtotal)}</span></li>
          <li className="flex justify-between text-[#145239]"><span>{coupon ? `Coupon ${coupon.code}` : 'Coupon'}</span><span>{coupon ? `−${inr(coupon.discount)}` : 'Not applied'}</span></li>
          <li className="flex justify-between border-t border-line pt-3 text-xl font-extrabold"><span>Amount payable</span><span>{inr(total)}</span></li>
        </ul>
      </div>
    </>
  );
}

export function PaymentStep() {
  const navigate = useNavigate();
  const { salon, serviceIds, associateId, date, startMin, coupon, total } = useBooking();
  const [error, setError] = useState('');
  const [testOrder, setTestOrder] = useState<string | null>(null);

  function pay() {
    setError('');
    try {
      const order = createTestOrder({
        salonId: salon.id,
        serviceIds,
        associateId,
        date: date ?? '',
        startMin: startMin ?? 0,
        couponCode: coupon?.code ?? null,
      });
      setTestOrder(order.orderId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Payment could not be started.');
    }
  }

  return (
    <>
      <StepTitle title="Pay with Cashfree" text="Your booking is confirmed only after the payment has been verified." />
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between bg-ink px-8 py-10 text-ivory">
          <div><p className="text-sm text-ivory/60">Amount payable</p><p className="mt-1 text-6xl font-extrabold">{inr(total)}</p></div>
          <span className="grid size-16 place-items-center rounded-full bg-ivory/10"><Lock /></span>
        </div>
        <div className="p-8">
          {!testOrder ? (
            <>
              <p className="max-w-lg text-sm leading-7 text-mute">You will complete payment on Cashfree&apos;s secure checkout and return here for verification.</p>
              <button className="btn-rose mt-6 !px-10 !py-4" onClick={pay}>
                <ShieldCheck size={18} /> Proceed to Cashfree
              </button>
            </>
          ) : (
            <div className="enter rounded-3xl border border-dashed border-rose p-6">
              <p className="font-extrabold">Test mode: no money will be charged</p>
              <p className="mt-2 max-w-lg text-sm leading-7 text-mute">Cashfree keys are not configured in this static preview, so the checkout is simulated.</p>
              <button className="btn-dark mt-5" onClick={() => navigate(`/payment/verify?order_id=${testOrder}`)}>Complete test payment</button>
            </div>
          )}
          {error && <p role="alert" className="mt-5 rounded-2xl bg-blush/20 px-4 py-3 text-sm font-semibold">{error}</p>}
        </div>
      </div>
    </>
  );
}
