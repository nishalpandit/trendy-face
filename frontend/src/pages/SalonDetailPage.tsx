import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, MapPin } from 'lucide-react';
import { getSalonBySlug } from '@/api';
import { CategoryTag, Stars } from '@/components/bits';
import SalonMap from '@/components/SalonMap';
import { CATEGORY, clock, inr, prettyDate } from '@/lib/format';
import NotFoundPage from './NotFoundPage';

export default function SalonDetailPage() {
  const { slug = '' } = useParams();
  const data = getSalonBySlug(slug);
  if (!data) return <NotFoundPage />;
  const { salon, services, associates, reviews, rating } = data;
  const groups = [...new Set(services.map((s) => s.group))];
  const book = `/book/${salon.slug}/services`;

  return (
    <div className="wrap pt-[100px] pb-20">
      <Link to="/salons" className="inline-flex items-center gap-2 text-sm font-bold text-mute hover:text-ink">
        <ArrowLeft size={16} /> Our salons
      </Link>

      <div className="enter mt-4 grid h-[300px] grid-cols-3 grid-rows-2 gap-3 lg:h-[500px]">
        {salon.photos.map((p, i) => (
          <div key={p} className={`group overflow-hidden rounded-3xl ${i === 0 ? 'col-span-2 row-span-2' : ''}`}>
            <img src={p} alt={`${salon.name}, photo ${i + 1}`} className="h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_390px]">
        <div className="min-w-0">
          <CategoryTag category={salon.category} />
          <h1 className="mt-4 text-4xl font-extrabold lg:text-6xl">{salon.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-mute">
            <span className="flex items-center gap-2"><Stars value={rating} /> <b className="text-ink">{rating.toFixed(1)}</b> from {reviews.length} reviews</span>
            <span className="flex items-center gap-2"><Clock size={15} /> {clock(salon.openMin)} to {clock(salon.closeMin)}, daily</span>
          </div>
          <p className="mt-6 max-w-2xl text-lg leading-8">{salon.about}</p>
          <p className="mt-3 text-sm" style={{ color: CATEGORY[salon.category].color }}><b>{CATEGORY[salon.category].line}</b></p>

          <h2 className="mt-14 text-3xl font-extrabold">Services</h2>
          {groups.map((g) => (
            <div key={g} className="mt-6 grid gap-3 md:grid-cols-[150px_1fr]">
              <h3 className="pt-4 font-bold text-rose">{g}</h3>
              <ul className="card divide-y divide-line">
                {services.filter((s) => s.group === g).map((s) => (
                  <li key={s.id} className="flex items-start justify-between gap-6 p-5">
                    <div><p className="font-bold">{s.name}</p><p className="mt-1 text-sm text-mute">{s.description}</p></div>
                    <div className="shrink-0 text-right"><p className="font-extrabold">{inr(s.price)}</p><p className="text-xs text-mute">{s.durationMin} min</p></div>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <h2 className="mt-14 text-3xl font-extrabold">TF Associates</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-3">
            {associates.map((a) => (
              <li key={a.id} className="card p-5">
                <span className="grid size-12 place-items-center rounded-full bg-champagne font-extrabold text-rose">{a.name.split(' ').map((w) => w[0]).join('')}</span>
                <p className="mt-4 font-bold">{a.name}</p>
                <p className="text-sm text-mute">{a.speciality}</p>
              </li>
            ))}
          </ul>

          <h2 className="mt-14 text-3xl font-extrabold">Ratings and reviews</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-[240px_1fr]">
            <div className="card h-fit p-6">
              <p className="text-6xl font-extrabold">{rating.toFixed(1)}</p>
              <Stars value={rating} size={18} />
              <div className="mt-5 space-y-1.5">
                {[5, 4, 3, 2, 1].map((n) => (
                  <div key={n} className="flex items-center gap-2 text-xs font-bold">
                    {n}<span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-[#c68a3f]" style={{ width: `${(reviews.filter((r) => r.rating === n).length / Math.max(1, reviews.length)) * 100}%` }} /></span>
                  </div>
                ))}
              </div>
            </div>
            <ul className="space-y-3">
              {reviews.map((r) => (
                <li key={r.id} className="card p-5">
                  <div className="flex justify-between gap-4"><p className="font-bold">{r.author}</p><Stars value={r.rating} /></div>
                  <p className="mt-2 text-sm leading-7 text-mute">{r.comment}</p>
                  <p className="mt-2 text-xs text-mute/70">{prettyDate(r.createdAt.slice(0, 10))}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-[96px]">
          <div className="rounded-3xl bg-ink p-7 text-ivory shadow-lift">
            <h2 className="text-2xl font-extrabold">Reserve your visit</h2>
            <p className="mt-2 text-sm leading-6 text-ivory/65">Choose services, an optional TF Associate and an open time.</p>
            <Link to={book} className="btn-light mt-6 w-full !py-4">Book appointment <ArrowRight size={16} /></Link>
          </div>
          <div className="card overflow-hidden">
            <div className="h-56"><SalonMap pins={[{ id: salon.id, name: salon.name, lat: salon.lat, lng: salon.lng, category: salon.category }]} /></div>
            <p className="flex gap-3 p-5 text-sm leading-6"><MapPin size={18} className="mt-0.5 shrink-0 text-rose" />{salon.address}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
