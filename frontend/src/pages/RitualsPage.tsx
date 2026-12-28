import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import RitualExplorer from '@/components/RitualExplorer';
import SmoothScroll from '@/components/SmoothScroll';
import Video from '@/components/Video';

export default function RitualsPage() {
  return (
    <>
      <SmoothScroll />
      <RitualExplorer />
      <section className="wrap grid gap-5 py-24 md:grid-cols-3">
        {([
          ['facial', 'Skin', 'Facials and glow rituals, finished with a slow face massage.'],
          ['hero', 'Scalp and hair', 'Cleansing, hair spa and massage that begin at the backwash.'],
          ['blowdry', 'Styling', 'Cuts, colour and blow-dry finishes shaped around you.'],
        ] as const).map(([v, t, d], i) => (
          <Link to="/salons" key={t} className={`group ${i === 1 ? 'md:mt-16' : ''}`}>
            <div className="h-[420px] overflow-hidden rounded-[2rem]"><Video name={v} className="transition duration-1000 group-hover:scale-110" /></div>
            <h2 className="mt-5 flex items-center justify-between text-2xl font-extrabold">{t}<ArrowUpRight className="transition group-hover:rotate-45" /></h2>
            <p className="mt-2 text-sm leading-7 text-mute">{d}</p>
          </Link>
        ))}
      </section>
    </>
  );
}
