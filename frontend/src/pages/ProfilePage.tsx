import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getCurrentCustomer, getCustomerBookings } from '@/api';
import { PageHead } from '@/components/bits';
import ProfileForm, { LocationCard } from '@/components/ProfileForm';
import { clock, prettyDate } from '@/lib/format';

export default function ProfilePage() {
  const [me, setMe] = useState(() => getCurrentCustomer());
  const rows = getCustomerBookings();
  const next = rows.filter((r) => !r.completed).at(-1);

  return (
    <div className="wrap max-w-[1100px] pt-[116px] pb-24">
      <PageHead title="Profile" text="Keep your contact details current. This preview uses one sample customer account." />
      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[340px_1fr]">
        <aside className="enter overflow-hidden rounded-3xl bg-ink text-ivory shadow-lift">
          <div className="p-8">
            <span className="grid size-24 place-items-center rounded-full bg-gradient-to-br from-blush to-champagne text-3xl font-extrabold text-ink">
              {me.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
            </span>
            <p className="mt-6 text-2xl font-extrabold">{me.name}</p>
            <p className="mt-1 text-sm text-ivory/60">{me.email}</p>
            <p className="text-sm text-ivory/60">+91 {me.phone}</p>
          </div>
          <div className="grid grid-cols-2 border-t border-ivory/10 text-center">
            <div className="p-5"><p className="text-3xl font-extrabold">{rows.length}</p><p className="text-xs text-ivory/60">Bookings</p></div>
            <div className="p-5"><p className="text-3xl font-extrabold">{rows.filter((r) => r.review).length}</p><p className="text-xs text-ivory/60">Reviews written</p></div>
          </div>
          <div className="bg-ivory/5 p-8">
            <p className="text-xs font-bold text-blush">Next visit</p>
            {next ? <p className="mt-2 text-sm font-semibold">{next.salon.name}<br />{prettyDate(next.booking.date)}, {clock(next.booking.startMin)}</p> : <p className="mt-2 text-sm text-ivory/60">Nothing booked yet.</p>}
            <Link to="/bookings" className="mt-4 inline-flex items-center gap-2 text-sm font-bold hover:text-blush">Booking history <ArrowRight size={15} /></Link>
          </div>
        </aside>
        <div className="space-y-6">
          <ProfileForm me={me} onSaved={() => setMe(getCurrentCustomer())} />
          <LocationCard />
        </div>
      </div>
    </div>
  );
}
