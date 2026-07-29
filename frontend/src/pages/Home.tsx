import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowUpRight, Search, Users } from 'lucide-react';
import { listingService } from '@/services/listings';
import { ListingCard } from '@/components/ListingCard';

const unsplash = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;

const destinations = [
  {
    city: 'Florence',
    country: 'Italy',
    code: 'FLR',
    blurb: 'Terracotta rooftops, six centuries of frescoes.',
    image: unsplash('photo-1543429257-14a4c7e63b1a'),
  },
  {
    city: 'Kyoto',
    country: 'Japan',
    code: 'KIX',
    blurb: 'Machiya courtyards along the Kamo River.',
    image: unsplash('photo-1545569341-9eb8b30979d9'),
  },
  {
    city: 'Cape Town',
    country: 'South Africa',
    code: 'CPT',
    blurb: 'Table Mountain at your back door.',
    image: unsplash('photo-1580060839134-75a50c56a67f'),
  },
  {
    city: 'San Francisco',
    country: 'USA',
    code: 'SFO',
    blurb: 'Fog rolling over Victorian rooftops.',
    image: unsplash('photo-1521747116042-5a810fda9664'),
  },
];

const dispatch = [
  {
    mark: 'A',
    title: 'Verified, in person',
    copy: 'Every host is checked by a human editor before their first listing goes live — not just a form.',
  },
  {
    mark: 'B',
    title: 'Free cancellation window',
    copy: 'Plans change. Most stays let you cancel within 48 hours of booking at no cost.',
  },
  {
    mark: 'C',
    title: 'Curated, not crowdsourced',
    copy: "We turn away more listings than we publish. What's left is worth the trip.",
  },
];

export function Home() {
  const navigate = useNavigate();
  const [destination, setDestination] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);

  const { data: featured, isLoading } = useQuery({
    queryKey: ['listings', 'featured'],
    queryFn: () => listingService.getAll({ sort: 'rating', limit: 6 }),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination) params.set('city', destination);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (guests) params.set('guests', String(guests));
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="relative">
        <div className="relative h-[86vh] min-h-[620px] overflow-hidden">
          <img
            src={unsplash('photo-1502672260266-1c1ef2d93688')}
            alt="A sun-warmed stone terrace overlooking a hillside town"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/10" />
          <div className="absolute inset-0 bg-pine/20 mix-blend-multiply" />

          <div className="relative h-full max-w-[1400px] mx-auto px-6 md:px-10 flex flex-col justify-end pb-40 md:pb-48">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="font-mono text-xs uppercase tracking-widest2 text-parchment/70 mb-6"
            >
              Field notes — Vol. 01
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-parchment text-5xl md:text-7xl lg:text-8xl leading-[0.95] max-w-3xl"
            >
              Stays with a story to tell.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-md text-parchment/80 text-lg leading-relaxed"
            >
              One-of-a-kind homes, hosted by people who actually live there. No towers, no
              lobbies — just the neighborhood, from the inside.
            </motion.p>
          </div>
        </div>

        {/* Ticket-style search card, overlapping hero/content boundary */}
        <div className="relative max-w-[1400px] mx-auto px-6 md:px-10">
          <motion.form
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleSearch}
            className="relative -mt-24 md:-mt-20 bg-parchment rounded-3xl shadow-xl border hairline"
          >
            <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_0.9fr_auto]">
              <label className="flex flex-col gap-1 px-6 md:px-8 py-5 md:border-r hairline">
                <span className="eyebrow">Destination</span>
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Where to next?"
                  className="bg-transparent focus-ring rounded font-display text-lg placeholder:text-ink/30 placeholder:font-body"
                />
              </label>
              <label className="flex flex-col gap-1 px-6 md:px-8 py-5 md:border-r hairline border-t md:border-t-0 hairline">
                <span className="eyebrow">Departs</span>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="bg-transparent focus-ring rounded font-body text-sm text-ink/80"
                />
              </label>
              <label className="flex flex-col gap-1 px-6 md:px-8 py-5 md:border-r hairline border-t md:border-t-0 hairline">
                <span className="eyebrow">Returns</span>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="bg-transparent focus-ring rounded font-body text-sm text-ink/80"
                />
              </label>
              <label className="flex flex-col gap-1 px-6 md:px-8 py-5 md:border-r hairline border-t md:border-t-0 hairline">
                <span className="eyebrow">Party</span>
                <span className="flex items-center gap-2">
                  <Users size={14} className="text-ink/40" />
                  <input
                    type="number"
                    min={1}
                    max={16}
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="bg-transparent focus-ring rounded font-body text-sm w-12 text-ink/80"
                  />
                </span>
              </label>
              <div className="flex items-center justify-center p-3 border-t md:border-t-0 hairline">
                <button
                  type="submit"
                  className="w-full md:w-14 h-14 rounded-full md:rounded-2xl bg-amber text-parchment flex items-center justify-center gap-2 hover:bg-amber-dark transition-colors focus-ring"
                  aria-label="Search stays"
                >
                  <Search size={18} />
                  <span className="md:hidden font-mono text-xs uppercase tracking-widest2">
                    Search
                  </span>
                </button>
              </div>
            </div>
          </motion.form>
        </div>
      </section>

      {/* ---------- Destinations ---------- */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-10 pt-28 md:pt-32 pb-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="eyebrow mb-3">On the itinerary</p>
            <h2 className="font-display text-3xl md:text-4xl text-ink">
              Four cities worth the jet lag
            </h2>
          </div>
          <Link
            to="/search"
            className="hidden md:flex items-center gap-1 font-mono text-xs uppercase tracking-widest2 text-teal hover:text-amber transition-colors"
          >
            View all destinations <ArrowUpRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {destinations.map((d, i) => (
            <motion.button
              key={d.city}
              onClick={() => navigate(`/search?city=${encodeURIComponent(d.city)}`)}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group text-left focus-ring rounded-2xl"
            >
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden">
                <img
                  src={d.image}
                  alt={`${d.city}, ${d.country}`}
                  className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/0 to-transparent" />
                <span className="absolute top-4 right-4 font-mono text-[11px] tracking-widest2 text-parchment/80 border border-parchment/40 rounded-full px-2.5 py-1">
                  {d.code}
                </span>
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <p className="font-display text-2xl text-parchment">{d.city}</p>
                  <p className="text-parchment/70 text-sm mt-1">{d.blurb}</p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* ---------- Featured stays ---------- */}
      <section className="bg-clay/40">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-20 md:py-24">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="eyebrow mb-3">This week's picks</p>
              <h2 className="font-display text-3xl md:text-4xl text-ink">
                Editors' selection
              </h2>
            </div>
            <Link
              to="/search?sort=rating"
              className="hidden md:flex items-center gap-1 font-mono text-xs uppercase tracking-widest2 text-teal hover:text-amber transition-colors"
            >
              See the full list <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading &&
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[4/3] rounded-2xl bg-ink/10" />
                  <div className="h-4 w-2/3 bg-ink/10 rounded mt-4" />
                  <div className="h-4 w-1/3 bg-ink/10 rounded mt-2" />
                </div>
              ))}

            {!isLoading && (featured?.data?.listings?.length ?? 0) === 0 && (
              <div className="col-span-full text-center py-16">
                <p className="font-display text-2xl text-ink/70">
                  No published stays yet.
                </p>
                <p className="text-sm text-ink/50 mt-2">
                  Run <code className="font-mono">npm run seed</code> in the backend to
                  populate demo listings.
                </p>
              </div>
            )}

            {featured?.data?.listings?.map((listing, i) => (
              <motion.div
                key={listing._id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                <ListingCard listing={listing} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Dispatch / trust section ---------- */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-10 py-24 md:py-28">
        <p className="eyebrow mb-3">The fine print, made readable</p>
        <h2 className="font-display text-3xl md:text-4xl text-ink max-w-xl mb-14">
          Why travelers keep coming back to Stayfolio
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
          {dispatch.map((item, i) => (
            <motion.div
              key={item.mark}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="border-t-2 border-ink pt-6"
            >
              <span className="font-display text-4xl text-amber">{item.mark}</span>
              <h3 className="font-display text-xl text-ink mt-4">{item.title}</h3>
              <p className="text-ink/60 text-sm leading-relaxed mt-3">{item.copy}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------- Host CTA ---------- */}
      <section className="bg-pine">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-24 md:py-28 grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-10 items-center">
          <div>
            <p className="eyebrow text-parchment/60 mb-4">For hosts</p>
            <h2 className="font-display text-3xl md:text-5xl text-parchment leading-[1.05] max-w-lg">
              Your home has a story. Let someone else be part of it.
            </h2>
            <p className="text-parchment/70 mt-6 max-w-md leading-relaxed">
              Set your own price, your own calendar, your own house rules. Stayfolio
              handles the rest — from verified guests to secure payouts.
            </p>
          </div>
          <div className="flex md:justify-end">
            <Link
              to="/host/become"
              className="inline-flex items-center gap-2 bg-amber text-parchment font-mono text-xs uppercase tracking-widest2 px-7 py-4 rounded-full hover:bg-amber-dark transition-colors focus-ring"
            >
              Start hosting <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
