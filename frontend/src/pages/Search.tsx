import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, SlidersHorizontal, Zap } from 'lucide-react';
import { listingService } from '@/services/listings';
import { ListingCard } from '@/components/ListingCard';

const PROPERTY_TYPES = [
  'house',
  'apartment',
  'guesthouse',
  'hotel',
  'villa',
  'cabin',
  'loft',
  'farm',
  'treehouse',
  'boat',
] as const;

const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest' },
  { value: 'rating', label: 'Top rated' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'popular', label: 'Most booked' },
];

export function Search() {
  const [params, setParams] = useSearchParams();

  // Local, editable copies of the filters that live in the URL — lets the
  // person adjust price/guests without a round trip per keystroke.
  const [minPrice, setMinPrice] = useState(params.get('minPrice') ?? '');
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') ?? '');
  const [guests, setGuests] = useState(params.get('guests') ?? '');
  const [propertyType, setPropertyType] = useState(params.get('propertyType') ?? '');
  const [instantBook, setInstantBook] = useState(params.get('instantBook') === 'true');
  const [sort, setSort] = useState(params.get('sort') ?? '-createdAt');
  const [showFilters, setShowFilters] = useState(false);

  const page = Number(params.get('page') ?? 1);
  const city = params.get('city') ?? '';
  const checkIn = params.get('checkIn') ?? '';
  const checkOut = params.get('checkOut') ?? '';

  // Keep local filter inputs in sync if the URL changes from elsewhere (e.g. a nav link).
  useEffect(() => {
    setMinPrice(params.get('minPrice') ?? '');
    setMaxPrice(params.get('maxPrice') ?? '');
    setGuests(params.get('guests') ?? '');
    setPropertyType(params.get('propertyType') ?? '');
    setInstantBook(params.get('instantBook') === 'true');
    setSort(params.get('sort') ?? '-createdAt');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.toString()]);

  const filters = {
    city: city || undefined,
    checkIn: checkIn || undefined,
    checkOut: checkOut || undefined,
    minPrice: params.get('minPrice') ? Number(params.get('minPrice')) : undefined,
    maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined,
    guests: params.get('guests') ? Number(params.get('guests')) : undefined,
    propertyType: params.get('propertyType') || undefined,
    instantBook: params.get('instantBook') === 'true' ? true : undefined,
    sort: params.get('sort') || '-createdAt',
    page,
    limit: 12,
  };

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['listings', 'search', filters],
    queryFn: () => listingService.getAll(filters),
  });

  const applyFilters = (overrides: Record<string, string | undefined> = {}) => {
    const next = new URLSearchParams(params);
    const updates: Record<string, string | undefined> = {
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      guests: guests || undefined,
      propertyType: propertyType || undefined,
      instantBook: instantBook ? 'true' : undefined,
      sort,
      page: '1',
      ...overrides,
    };
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setParams(next);
  };

  const goToPage = (p: number) => {
    const next = new URLSearchParams(params);
    next.set('page', String(p));
    setParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const listings = data?.data?.listings ?? [];
  const totalPages = data?.pagination?.totalPages ?? 1;
  const total = data?.pagination?.total ?? 0;

  return (
    <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-12 pb-24">
      {/* ---------- Header ---------- */}
      <div className="border-b hairline pb-8 mb-8">
        <p className="eyebrow mb-3">Search dispatch</p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-display text-4xl md:text-5xl text-ink">
            {city ? `Stays in ${city}` : 'Every stay on the map'}
          </h1>
          <p className="font-mono text-xs uppercase tracking-widest2 text-ink/50">
            {isLoading ? 'Searching…' : `${total} ${total === 1 ? 'stay' : 'stays'} found`}
          </p>
        </div>
      </div>

      {/* ---------- Filter bar ---------- */}
      <div className="bg-parchment sticky top-20 z-30 pb-6">
        <div className="rounded-2xl border hairline bg-parchment shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 md:hidden">
            <button
              onClick={() => setShowFilters((s) => !s)}
              className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest2 focus-ring rounded"
            >
              <SlidersHorizontal size={14} /> Filters
            </button>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                applyFilters({ sort: e.target.value });
              }}
              className="bg-transparent font-mono text-xs uppercase tracking-widest2 focus-ring rounded"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div
            className={`${
              showFilters ? 'grid' : 'hidden'
            } md:grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_1fr_auto_auto] divide-y md:divide-y-0 md:divide-x divide-ink/10 border-t md:border-t-0 hairline md:border-none`}
          >
            <label className="flex flex-col gap-1 px-5 py-4">
              <span className="eyebrow">Min price</span>
              <input
                type="number"
                min={0}
                placeholder="$0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                onBlur={() => applyFilters()}
                className="bg-transparent focus-ring rounded font-body text-sm placeholder:text-ink/30"
              />
            </label>
            <label className="flex flex-col gap-1 px-5 py-4">
              <span className="eyebrow">Max price</span>
              <input
                type="number"
                min={0}
                placeholder="Any"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                onBlur={() => applyFilters()}
                className="bg-transparent focus-ring rounded font-body text-sm placeholder:text-ink/30"
              />
            </label>
            <label className="flex flex-col gap-1 px-5 py-4">
              <span className="eyebrow">Guests</span>
              <input
                type="number"
                min={1}
                placeholder="Any"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                onBlur={() => applyFilters()}
                className="bg-transparent focus-ring rounded font-body text-sm placeholder:text-ink/30"
              />
            </label>
            <label className="flex flex-col gap-1 px-5 py-4">
              <span className="eyebrow">Type</span>
              <select
                value={propertyType}
                onChange={(e) => {
                  setPropertyType(e.target.value);
                  applyFilters({ propertyType: e.target.value || undefined });
                }}
                className="bg-transparent focus-ring rounded font-body text-sm capitalize"
              >
                <option value="">Any type</option>
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t} className="capitalize">
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 px-5 py-4">
              <input
                type="checkbox"
                checked={instantBook}
                onChange={(e) => {
                  setInstantBook(e.target.checked);
                  applyFilters({ instantBook: e.target.checked ? 'true' : undefined });
                }}
                className="focus-ring rounded accent-amber"
              />
              <span className="text-sm flex items-center gap-1">
                <Zap size={14} className="text-amber" /> Instant book
              </span>
            </label>
            <label className="hidden md:flex flex-col gap-1 px-5 py-4">
              <span className="eyebrow">Sort</span>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  applyFilters({ sort: e.target.value });
                }}
                className="bg-transparent focus-ring rounded font-body text-sm"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* ---------- Results grid ---------- */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[4/3] rounded-2xl bg-ink/10" />
              <div className="h-4 w-2/3 bg-ink/10 rounded mt-4" />
              <div className="h-4 w-1/3 bg-ink/10 rounded mt-2" />
            </div>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-24">
          <p className="font-display text-3xl text-ink/70">No stays match, yet.</p>
          <p className="text-sm text-ink/50 mt-3 max-w-sm mx-auto">
            Try widening the price range, clearing the property type, or searching a
            different city.
          </p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isFetching ? 0.6 : 1 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {listings.map((listing) => (
            <ListingCard key={listing._id} listing={listing} />
          ))}
        </motion.div>
      )}

      {/* ---------- Pagination ---------- */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-6 mt-16">
          <button
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
            className="flex items-center gap-1 font-mono text-xs uppercase tracking-widest2 disabled:opacity-30 hover:text-amber transition-colors focus-ring rounded"
          >
            <ChevronLeft size={14} /> Prev
          </button>
          <span className="font-mono text-xs uppercase tracking-widest2 text-ink/50">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => goToPage(page + 1)}
            disabled={page >= totalPages}
            className="flex items-center gap-1 font-mono text-xs uppercase tracking-widest2 disabled:opacity-30 hover:text-amber transition-colors focus-ring rounded"
          >
            Next <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
