import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Clock, UserRound } from 'lucide-react';
import { getCustomerBookings } from '@/api';
import { CategoryTag, PageHead, Stars } from '@/components/bits';
import ReviewForm from '@/components/ReviewForm';
import { clock, inr, prettyDate } from '@/lib/format';

export default function BookingsPage() {
  const [rows, setRows] = useState(() => getCustomerBookings());
  const refresh = () => setRows(getCustomerBookings());
  const upcoming = rows.filter((r) => !r.completed).reverse();
  const past = rows.filter((r) => r.completed);

  const list = (items: typeof rows) => (
    <ul className="mt-5 space-y-4">
      {items.map(({ booking: b, salon, associate, review, completed }, i) => (
        <li key={b.id} className="card enter grid gap-5 p-3 transition hover:shadow-lift md:grid-cols-[230px_1fr]" style={{ animationDelay: `${i * 70}ms` }}>
          <img src={salon.photos[0]} alt={salon.name} className="h-48 w-full rounded-2xl object-cover md:h-full" />
          <div className="min-w-0 py-3 pr-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CategoryTag category={salon.category} />
                <h3 className="mt-2 text-xl font-extrabold">{salon.name}</h3>
                <p className="text-xs text-mute">{salon.address}</p>
              </div>
              <div className="text-right"><p className="text-2xl font-extrabold">{inr(b.total)}</p><p className="font-mono text-xs text-mute">{b.code}</p></div>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              <span className="flex items-center gap-2"><CalendarDays size={15} className="text-rose" />{prettyDate(b.date)}</span>
              <span className="flex items-center gap-2"><Clock size={15} className="text-rose" />{clock(b.startMin)}, {b.durationMin} min</span>
              <span className="flex items-center gap-2"><UserRound size={15} className="text-rose" />{associate}</span>
            </div>
            <p className="mt-3 text-sm text-mute">{b.lines.map((l) => l.name).join(', ')}</p>
            <Link to={`/booking/${b.code}`} className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-rose hover:underline">View booking <ArrowRight size={14} /></Link>
            {completed && (
              <div className="mt-4">
                {review ? (
                  <div className="rounded-2xl bg-ivory p-4 text-sm"><Stars value={review.rating} /><p className="mt-1.5 text-mute">{review.comment}</p></div>
                ) : <ReviewForm bookingId={b.id} onPublished={refresh} />}
              </div>
            )}
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="wrap max-w-[1100px] pt-[116px] pb-24">
      <PageHead title="My bookings" text="Your appointments and booking IDs. Once a service is complete, you can rate and review it here.">
        <Link to="/salons" className="btn-dark">Book a visit <ArrowRight size={16} /></Link>
      </PageHead>
      <h2 className="mt-12 text-2xl font-extrabold">Upcoming visits</h2>
      {upcoming.length ? list(upcoming) : (
        <div className="card mt-5 flex flex-wrap items-center justify-between gap-4 p-7">
          <p className="text-sm text-mute">No upcoming visits. Browse our salons to reserve a time.</p>
          <Link to="/salons" className="btn-line !py-2">Find a salon</Link>
        </div>
      )}
      <h2 className="mt-14 text-2xl font-extrabold">Past visits</h2>
      {past.length ? list(past) : <p className="card mt-5 p-7 text-sm text-mute">Completed visits will appear here.</p>}
    </div>
  );
}
