import { Plus } from 'lucide-react';
import { getSalonsRaw } from '@/api';
import ContactPanel from '@/components/ContactPanel';
import SmoothScroll from '@/components/SmoothScroll';

const FAQ = [
  ['How do I browse salons?', 'Open Our Salons from the top bar to view all TrendyFace studios and filter by category.'],
  ['Do I have to choose a TF Associate?', 'No. It is optional. If you have no preference, the salon assigns an available associate.'],
  ['How do I pay?', 'Payment is made through Cashfree. Your booking is confirmed, with a unique booking ID, after the payment is verified.'],
  ['When can I leave a review?', 'After your service is complete, from your booking history.'],
];

export default function ContactPage() {
  const list = getSalonsRaw().map(({ id, slug, name, address, lat, lng, category }) => ({ id, slug, name, address, lat, lng, category }));
  return (
    <div className="wrap pt-[130px] pb-24">
      <SmoothScroll />
      <h1 className="rise mb-12 text-[clamp(3rem,8vw,7rem)] leading-none font-extrabold"><span className="mask"><span>Talk to us.</span></span></h1>
      <ContactPanel salons={list} />
      <div className="mt-24 grid gap-8 lg:grid-cols-[1fr_1.6fr]">
        <h2 className="text-4xl font-extrabold lg:text-5xl">Booking questions</h2>
        <div className="space-y-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="card group p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">{q}<Plus size={18} className="shrink-0 text-rose transition group-open:rotate-45" /></summary>
              <p className="mt-3 text-sm leading-7 text-mute">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
