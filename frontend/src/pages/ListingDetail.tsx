import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DayPicker, type DateRange } from 'react-day-picker';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Baby,
  Bath,
  BatteryCharging,
  Car,
  Coffee,
  Cross,
  Dumbbell,
  Flame,
  Laptop2,
  MapPin,
  Shirt,
  Siren,
  Snowflake,
  Sparkles,
  Star,
  Tv2,
  UtensilsCrossed,
  Users,
  Waves,
  Wifi,
  Wind,
  WashingMachine,
  X,
  Zap,
} from 'lucide-react';
import { listingService } from '@/services/listings';
import { bookingService } from '@/services/bookings';
import { useAuth } from '@/context/AuthContext';
import 'react-day-picker/dist/style.css';

const AMENITY_META: Record<string, { icon: typeof Wifi; label: string }> = {
  wifi: { icon: Wifi, label: 'Wifi' },
  kitchen: { icon: UtensilsCrossed, label: 'Kitchen' },
  washer: { icon: WashingMachine, label: 'Washer' },
  dryer: { icon: Wind, label: 'Dryer' },
  air_conditioning: { icon: Snowflake, label: 'Air conditioning' },
  heating: { icon: Flame, label: 'Heating' },
  dedicated_workspace: { icon: Laptop2, label: 'Dedicated workspace' },
  tv: { icon: Tv2, label: 'TV' },
  hair_dryer: { icon: Sparkles, label: 'Hair dryer' },
  iron: { icon: Shirt, label: 'Iron' },
  pool: { icon: Waves, label: 'Pool' },
  hot_tub: { icon: Bath, label: 'Hot tub' },
  free_parking: { icon: Car, label: 'Free parking' },
  ev_charger: { icon: BatteryCharging, label: 'EV charger' },
  crib: { icon: Baby, label: 'Crib' },
  gym: { icon: Dumbbell, label: 'Gym' },
  bbq_grill: { icon: Flame, label: 'BBQ grill' },
  breakfast: { icon: Coffee, label: 'Breakfast' },
  fireplace: { icon: Flame, label: 'Fireplace' },
  smoke_alarm: { icon: Siren, label: 'Smoke alarm' },
  carbon_monoxide_alarm: { icon: AlertTriangle, label: 'Carbon monoxide alarm' },
  first_aid_kit: { icon: Cross, label: 'First aid kit' },
};

const toISO = (d: Date) => d.toISOString().slice(0, 10);

export function ListingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [range, setRange] = useState<DateRange | undefined>();
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [guestMessage, setGuestMessage] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingService.getOne(id!),
    enabled: !!id,
  });

  const { data: reviewsData } = useQuery({
    queryKey: ['listing', id, 'reviews'],
    queryFn: () => listingService.getReviews(id!),
    enabled: !!id,
  });

  const checkIn = range?.from ? toISO(range.from) : '';
  const checkOut = range?.to ? toISO(range.to) : '';
  const nights =
    range?.from && range?.to
      ? Math.round((range.to.getTime() - range.from.getTime()) / (1000 * 60 * 60 * 24))
      : 0;

  const { data: available, isFetching: checkingAvailability } = useQuery({
    queryKey: ['availability', id, checkIn, checkOut],
    queryFn: () => listingService.checkAvailability(id!, checkIn, checkOut),
    enabled: !!id && !!checkIn && !!checkOut,
  });

  const priceBreakdown = useMemo(() => {
    if (!listing || nights < 1) return null;
    const base = listing.pricePerNight * nights;
    const serviceFee = Math.round(base * (listing.serviceFeePercent / 100));
    return { base, cleaningFee: listing.cleaningFee, serviceFee, total: base + listing.cleaningFee + serviceFee };
  }, [listing, nights]);

  const bookMutation = useMutation({
    mutationFn: () =>
      bookingService.create({
        listingId: id!,
        checkIn,
        checkOut,
        guests: { adults, children },
        guestMessage,
      }),
    onSuccess: () => {
      setBookingSuccess(true);
      setBookingError(null);
      queryClient.invalidateQueries({ queryKey: ['availability', id] });
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Something went wrong requesting this stay.';
      setBookingError(message);
    },
  });

  const handleBook = () => {
    setBookingError(null);
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    if (!checkIn || !checkOut) {
      setBookingError('Pick your dates first.');
      return;
    }
    if (available === false) {
      setBookingError('These dates are no longer available.');
      return;
    }
    bookMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-16">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-1/3 bg-ink/10 rounded" />
          <div className="h-[420px] bg-ink/10 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-24 text-center">
        <p className="font-display text-3xl text-ink/70">This stay isn't here anymore.</p>
        <Link to="/search" className="mt-6 inline-block font-mono text-xs uppercase tracking-widest2 text-teal hover:text-amber">
          Back to search
        </Link>
      </div>
    );
  }

  const host = typeof listing.host === 'string' ? null : listing.host;
  const reviews = reviewsData?.data?.reviews ?? [];
  const images = listing.images ?? [];

  return (
    <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-10 pb-24">
      {/* ---------- Header ---------- */}
      <div className="mb-6">
        <p className="eyebrow mb-2">
          {listing.propertyType} · {listing.roomType.replace('_', ' ')}
        </p>
        <h1 className="font-display text-3xl md:text-5xl text-ink max-w-3xl">{listing.title}</h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 text-sm text-ink/70">
          <span className="flex items-center gap-1.5">
            <MapPin size={14} className="text-teal" />
            {listing.address.city}, {listing.address.country}
          </span>
          {listing.ratingsQuantity > 0 && (
            <span className="flex items-center gap-1.5">
              <Star size={14} className="fill-amber text-amber" />
              {listing.ratingsAverage.toFixed(1)} · {listing.ratingsQuantity}{' '}
              {listing.ratingsQuantity === 1 ? 'review' : 'reviews'}
            </span>
          )}
          {listing.instantBook && (
            <span className="flex items-center gap-1.5 text-ink">
              <Zap size={14} className="text-amber" /> Instant book
            </span>
          )}
        </div>
      </div>

      {/* ---------- Gallery ---------- */}
      {images.length > 0 && (
        <div className="grid grid-cols-4 grid-rows-2 gap-2 rounded-2xl overflow-hidden mb-12 h-[320px] md:h-[460px]">
          <button
            onClick={() => setLightboxIndex(0)}
            className="col-span-4 md:col-span-2 row-span-2 focus-ring"
          >
            <img src={images[0].url} alt={listing.title} className="w-full h-full object-cover hover:opacity-90 transition-opacity" />
          </button>
          {images.slice(1, 5).map((img, i) => (
            <button
              key={img.publicId}
              onClick={() => setLightboxIndex(i + 1)}
              className="hidden md:block focus-ring"
            >
              <img
                src={img.url}
                alt=""
                className="w-full h-full object-cover hover:opacity-90 transition-opacity"
              />
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1.7fr_1fr] gap-14">
        {/* ---------- Main column ---------- */}
        <div>
          {/* Host summary */}
          {host && (
            <div className="flex items-center justify-between pb-8 border-b hairline">
              <div>
                <p className="font-display text-xl text-ink">
                  Hosted by {host.firstName} {host.lastName}
                  {host.isSuperhost && (
                    <span className="ml-2 font-mono text-[10px] uppercase tracking-widest2 text-amber align-middle">
                      Superhost
                    </span>
                  )}
                </p>
                <p className="text-sm text-ink/60 mt-1">
                  {listing.maxGuests} guests · {listing.bedrooms} bedrooms · {listing.beds} beds ·{' '}
                  {listing.bathrooms} baths
                </p>
              </div>
              <span className="w-14 h-14 rounded-full bg-teal text-parchment flex items-center justify-center overflow-hidden shrink-0">
                {host.avatar?.url ? (
                  <img src={host.avatar.url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="font-display text-xl">{host.firstName?.[0]}</span>
                )}
              </span>
            </div>
          )}

          {/* Description */}
          <div className="py-8 border-b hairline">
            <p className="text-ink/80 leading-relaxed whitespace-pre-line">{listing.description}</p>
          </div>

          {/* Amenities */}
          {listing.amenities?.length > 0 && (
            <div className="py-8 border-b hairline">
              <h2 className="font-display text-2xl text-ink mb-6">What this place offers</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {listing.amenities.map((a) => {
                  const meta = AMENITY_META[a];
                  const Icon = meta?.icon ?? Sparkles;
                  return (
                    <div key={a} className="flex items-center gap-3 text-sm text-ink/80">
                      <Icon size={18} className="text-teal shrink-0" />
                      {meta?.label ?? a}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* House rules */}
          {listing.houseRules && (
            <div className="py-8 border-b hairline">
              <h2 className="font-display text-2xl text-ink mb-6">House rules</h2>
              <div className="grid grid-cols-2 gap-4 text-sm text-ink/80">
                <p>Check-in after {listing.houseRules.checkInTime}</p>
                <p>Checkout before {listing.houseRules.checkOutTime}</p>
                <p>{listing.houseRules.petsAllowed ? 'Pets allowed' : 'No pets'}</p>
                <p>{listing.houseRules.smokingAllowed ? 'Smoking allowed' : 'No smoking'}</p>
                <p>{listing.houseRules.partiesAllowed ? 'Parties allowed' : 'No parties or events'}</p>
                {listing.cancellationPolicy && (
                  <p className="capitalize">{listing.cancellationPolicy} cancellation</p>
                )}
              </div>
              {listing.houseRules.additionalRules && (
                <p className="text-sm text-ink/60 mt-4 leading-relaxed">
                  {listing.houseRules.additionalRules}
                </p>
              )}
            </div>
          )}

          {/* Reviews */}
          <div className="py-8">
            <h2 className="font-display text-2xl text-ink mb-6 flex items-center gap-2">
              <Star size={20} className="fill-amber text-amber" />
              {listing.ratingsAverage > 0 ? listing.ratingsAverage.toFixed(1) : 'New'} ·{' '}
              {listing.ratingsQuantity} {listing.ratingsQuantity === 1 ? 'review' : 'reviews'}
            </h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-ink/50">No reviews yet — be the first to stay.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {reviews.map((r) => (
                  <div key={r._id}>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="w-9 h-9 rounded-full bg-clay flex items-center justify-center overflow-hidden text-sm font-display">
                        {r.author.avatar?.url ? (
                          <img src={r.author.avatar.url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          r.author.firstName?.[0]
                        )}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-ink">{r.author.firstName}</p>
                        <p className="text-xs text-ink/50">
                          {new Date(r.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-ink/80 leading-relaxed">{r.comment}</p>
                    {r.hostReply && (
                      <p className="text-sm text-ink/60 mt-2 pl-4 border-l-2 border-amber/40">
                        <span className="font-medium text-ink/80">Host reply: </span>
                        {r.hostReply}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ---------- Booking widget ---------- */}
        <div className="lg:sticky lg:top-28 h-fit">
          <div className="rounded-2xl border hairline shadow-sm p-6">
            <div className="flex items-baseline justify-between mb-5">
              <p className="font-display text-2xl text-ink">
                ${listing.pricePerNight}
                <span className="text-sm font-body text-ink/50"> / night</span>
              </p>
              {listing.ratingsQuantity > 0 && (
                <span className="flex items-center gap-1 text-sm">
                  <Star size={13} className="fill-amber text-amber" />
                  {listing.ratingsAverage.toFixed(1)}
                </span>
              )}
            </div>

            {bookingSuccess ? (
              <div className="text-center py-8">
                <p className="font-display text-xl text-ink">Request sent.</p>
                <p className="text-sm text-ink/60 mt-2">
                  {listing.instantBook
                    ? 'Your stay is confirmed — check your trips for details.'
                    : "The host will confirm shortly. You'll find it under your trips."}
                </p>
                <Link
                  to="/trips"
                  className="mt-5 inline-block font-mono text-xs uppercase tracking-widest2 text-teal hover:text-amber"
                >
                  View your trips
                </Link>
              </div>
            ) : (
              <>
                <div className="border hairline rounded-xl overflow-hidden mb-4">
                  <DayPicker
                    mode="range"
                    selected={range}
                    onSelect={setRange}
                    disabled={{ before: new Date() }}
                    numberOfMonths={1}
                    className="p-3 dp-editorial"
                  />
                </div>

                <div className="flex items-center justify-between border hairline rounded-xl px-4 py-3 mb-2">
                  <span className="flex items-center gap-2 text-sm">
                    <Users size={16} className="text-ink/50" /> Adults
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setAdults((n) => Math.max(1, n - 1))}
                      className="w-7 h-7 rounded-full border hairline focus-ring"
                      aria-label="Fewer adults"
                    >
                      −
                    </button>
                    <span className="w-4 text-center text-sm">{adults}</span>
                    <button
                      onClick={() => setAdults((n) => Math.min(listing.maxGuests, n + 1))}
                      className="w-7 h-7 rounded-full border hairline focus-ring"
                      aria-label="More adults"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between border hairline rounded-xl px-4 py-3 mb-4">
                  <span className="flex items-center gap-2 text-sm">
                    <Users size={16} className="text-ink/50" /> Children
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setChildren((n) => Math.max(0, n - 1))}
                      className="w-7 h-7 rounded-full border hairline focus-ring"
                      aria-label="Fewer children"
                    >
                      −
                    </button>
                    <span className="w-4 text-center text-sm">{children}</span>
                    <button
                      onClick={() =>
                        setChildren((n) => (adults + n + 1 <= listing.maxGuests ? n + 1 : n))
                      }
                      className="w-7 h-7 rounded-full border hairline focus-ring"
                      aria-label="More children"
                    >
                      +
                    </button>
                  </div>
                </div>

                <textarea
                  value={guestMessage}
                  onChange={(e) => setGuestMessage(e.target.value)}
                  placeholder="A note to your host (optional)"
                  rows={2}
                  className="w-full border hairline rounded-xl px-4 py-3 text-sm mb-4 focus-ring placeholder:text-ink/30 bg-transparent"
                />

                {checkIn && checkOut && available === false && (
                  <p className="text-sm text-amber-dark mb-3">These dates are already booked.</p>
                )}
                {bookingError && <p className="text-sm text-amber-dark mb-3">{bookingError}</p>}

                {priceBreakdown && (
                  <div className="text-sm text-ink/70 space-y-2 mb-4">
                    <div className="flex justify-between">
                      <span>
                        ${listing.pricePerNight} × {nights} {nights === 1 ? 'night' : 'nights'}
                      </span>
                      <span>${priceBreakdown.base}</span>
                    </div>
                    {priceBreakdown.cleaningFee > 0 && (
                      <div className="flex justify-between">
                        <span>Cleaning fee</span>
                        <span>${priceBreakdown.cleaningFee}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Service fee</span>
                      <span>${priceBreakdown.serviceFee}</span>
                    </div>
                    <div className="flex justify-between font-medium text-ink pt-2 border-t hairline">
                      <span>Total</span>
                      <span>${priceBreakdown.total}</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleBook}
                  disabled={
                    !checkIn ||
                    !checkOut ||
                    checkingAvailability ||
                    available === false ||
                    bookMutation.isPending
                  }
                  className="w-full bg-amber text-parchment font-mono text-xs uppercase tracking-widest2 py-4 rounded-full hover:bg-amber-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-ring"
                >
                  {bookMutation.isPending
                    ? 'Sending…'
                    : listing.instantBook
                      ? 'Book instantly'
                      : 'Request to book'}
                </button>
                {!user && (
                  <p className="text-xs text-ink/50 text-center mt-3">
                    You'll be asked to log in before this books.
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* ---------- Lightbox ---------- */}
      {lightboxIndex !== null && images[lightboxIndex] && (
        <div
          className="fixed inset-0 z-[100] bg-ink/95 flex items-center justify-center p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-6 right-6 text-parchment focus-ring rounded-full p-2"
            aria-label="Close"
          >
            <X size={24} />
          </button>
          <motion.img
            key={lightboxIndex}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            src={images[lightboxIndex].url}
            alt=""
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
