import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CalendarCheck, Check, MapPin } from 'lucide-react';
import { getCustomerBookings } from '@/api';
import { CategoryTag } from '@/components/bits';
import SalonMap from '@/components/SalonMap';
import { clock, inr, prettyDate } from '@/lib/format';
import NotFoundPage from './NotFoundPage';

export default function BookingDetailPage() {
  const { code = '' } = useParams();
  const [searchParams] = useSearchParams();
  const row = getCustomerBookings().find((r) => r.booking.code === code);
  if (!row) return <NotFoundPage />;
  const { booking: b, salon, associate } = row;
  const fresh = Boolean(searchParams.get('new'));

  return (
    <div className="wrap pt-[116px] pb-20">
      <div className="enter text-center">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-[#145239] text-white shadow-lift"><Check size={36} /></span>
        <h1 className="mt-6 text-4xl font-extrabold lg:text-6xl">{fresh ? 'Your booking is confirmed' : 'Booking details'}</h1>
        <p className="mt-3 text-mute">{fresh ? 'Payment verified. Keep your booking ID handy when you arrive.' : `Booked at ${salon.name}.`}</p>
      </div>

      <div className="enter mx-auto mt-10 grid max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-lift lg:grid-cols-[1.3fr_1fr]" style={{ animationDelay: '150ms' }}>
        <div className="p-8 lg:p-10">
          <p className="text-xs font-bold text-mute">Booking ID</p>
          <p className="mt-1 font-mono text-3xl font-bold tracking-wider break-all text-rose">{b.code}</p>
          <dl className="mt-8 grid gap-6 border-t border-dashed border-line pt-8 sm:grid-cols-2">
            {[
              ['Date', prettyDate(b.date, true)],
              ['Time', `${clock(b.startMin)} to ${clock(b.startMin + b.durationMin)}`],
              ['TF Associate', b.associateChosen ? associate : `${associate} (assigned)`],
              [b.paymentRef === 'test' ? 'Paid (test mode)' : 'Amount paid', inr(b.total)],
            ].map(([k, v]) => <div key={k}><dt className="text-xs text-mute">{k}</dt><dd className="mt-1 font-bold">{v}</dd></div>)}
          </dl>
          <ul className="mt-8 space-y-3 rounded-2xl bg-ivory p-5 text-sm">
            {b.lines.map((l) => <li key={l.id} className="flex justify-between"><span>{l.name}</span><b>{inr(l.price)}</b></li>)}
            {b.discount > 0 && <li className="flex justify-between text-[#145239]"><span>Coupon {b.couponCode}</span><b>−{inr(b.discount)}</b></li>}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/bookings" className="btn-dark"><CalendarCheck size={16} /> View booking history</Link>
            <Link to="/salons" className="btn-line">Back to salons</Link>
          </div>
        </div>
        <div className="flex flex-col bg-champagne/40">
          <div className="h-64 lg:h-auto lg:min-h-64 lg:flex-1"><SalonMap pins={[{ id: salon.id, name: salon.name, lat: salon.lat, lng: salon.lng, category: salon.category }]} /></div>
          <div className="p-7">
            <CategoryTag category={salon.category} />
            <h2 className="mt-3 text-xl font-extrabold">{salon.name}</h2>
            <p className="mt-2 flex gap-2 text-sm leading-6 text-mute"><MapPin size={16} className="mt-1 shrink-0" />{salon.address}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
