import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { MapPin, X } from 'lucide-react';
import { bookingService } from '@/services/bookings';
import type { Booking } from '@/types';

const STATUS_SECTIONS: { status: Booking['status']; label: string; eyebrow: string }[] = [
  { status: 'pending', label: 'Awaiting confirmation', eyebrow: 'Pending' },
  { status: 'confirmed', label: 'Upcoming stays', eyebrow: 'Confirmed' },
  { status: 'completed', label: 'Past stays', eyebrow: 'Completed' },
  { status: 'cancelled_by_guest', label: 'Cancelled by you', eyebrow: 'Cancelled' },
  { status: 'cancelled_by_host', label: 'Cancelled by host', eyebrow: 'Cancelled' },
  { status: 'rejected', label: 'Declined requests', eyebrow: 'Declined' },
];

function BookingRow({ booking }: { booking: Booking }) {
  const queryClient = useQueryClient();
  const [showCancel, setShowCancel] = useState(false);
  const [reason, setReason] = useState('');

  const cancelMutation = useMutation({
    mutationFn: () => bookingService.cancel(booking._id, reason || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings', 'mine'] });
    },
  });

  const canCancel = booking.status === 'pending' || booking.status === 'confirmed';
  const thumb = booking.listing.images?.[0]?.url;

  return (
    <div className="border hairline rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row gap-4 sm:items-center bg-parchment">
      <Link
        to={`/listings/${booking.listing._id}`}
        className="shrink-0 w-full sm:w-28 h-28 rounded-xl overflow-hidden bg-ink/5 focus-ring"
      >
        {thumb && <img src={thumb} alt={booking.listing.title} className="w-full h-full object-cover" />}
      </Link>

      <div className="flex-1 min-w-0">
        <Link
          to={`/listings/${booking.listing._id}`}
          className="font-display text-lg text-ink hover:text-amber transition-colors truncate block"
        >
          {booking.listing.title}
        </Link>
        <div className="flex items-center gap-1.5 text-teal font-mono text-[11px] uppercase tracking-widest2 mt-1">
          <MapPin size={12} />
          {booking.listing.address?.city}, {booking.listing.address?.country}
        </div>
        <p className="text-sm text-ink/60 mt-1.5">
          {format(new Date(booking.checkIn), 'MMM d, yyyy')} &ndash;{' '}
          {format(new Date(booking.checkOut), 'MMM d, yyyy')}
          <span className="text-ink/30 mx-2">&middot;</span>
          {booking.nights} {booking.nights === 1 ? 'night' : 'nights'}
          <span className="text-ink/30 mx-2">&middot;</span>
          {booking.guests.adults + (booking.guests.children ?? 0)} guests
        </p>
      </div>

      <div className="flex flex-col items-start sm:items-end gap-2 sm:text-right shrink-0">
        <p className="font-display text-xl text-ink">${booking.priceBreakdown.total}</p>
        {canCancel && !showCancel && (
          <button
            onClick={() => setShowCancel(true)}
            className="font-mono text-xs uppercase tracking-widest2 text-ink/50 hover:text-amber transition-colors focus-ring rounded"
          >
            Cancel stay
          </button>
        )}
      </div>

      {canCancel && showCancel && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="w-full sm:basis-full border-t hairline pt-4 mt-1"
        >
          <p className="eyebrow mb-2">Cancel this stay?</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason (optional)"
              className="flex-1 border hairline rounded-xl px-4 py-2.5 text-sm bg-transparent focus-ring placeholder:text-ink/30"
            />
            <div className="flex gap-3 shrink-0">
              <button
                onClick={() => cancelMutation.mutate()}
                disabled={cancelMutation.isPending}
                className="bg-amber text-parchment font-mono text-xs uppercase tracking-widest2 px-5 py-2.5 rounded-full hover:bg-amber-dark transition-colors disabled:opacity-40 focus-ring"
              >
                {cancelMutation.isPending ? 'Cancelling…' : 'Confirm cancel'}
              </button>
              <button
                onClick={() => setShowCancel(false)}
                aria-label="Keep booking"
                className="flex items-center justify-center w-10 h-10 rounded-full border hairline hover:bg-clay/50 transition-colors focus-ring"
              >
                <X size={16} />
              </button>
            </div>
          </div>
          {cancelMutation.isError && (
            <p className="text-xs text-amber-dark mt-2">
              Couldn't cancel that stay. Please try again.
            </p>
          )}
        </motion.div>
      )}
    </div>
  );
}

export function Trips() {
  const { data: bookings, isLoading } = useQuery({
    queryKey: ['bookings', 'mine'],
    queryFn: bookingService.getMine,
  });

  const grouped = STATUS_SECTIONS.map((section) => ({
    ...section,
    bookings: (bookings ?? []).filter((b) => b.status === section.status),
  })).filter((section) => section.bookings.length > 0);

  return (
    <div className="max-w-[1000px] mx-auto px-6 md:px-10 pt-12 pb-24">
      <div className="border-b hairline pb-8 mb-10">
        <p className="eyebrow mb-3">Your itinerary</p>
        <h1 className="font-display text-4xl md:text-5xl text-ink">Trips.</h1>
        <p className="text-ink/60 mt-3 max-w-md">Every stay you've requested, booked, or wrapped up.</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse border hairline rounded-2xl p-5 flex gap-4">
              <div className="w-28 h-28 rounded-xl bg-ink/10 shrink-0" />
              <div className="flex-1 space-y-3 py-2">
                <div className="h-4 w-1/2 bg-ink/10 rounded" />
                <div className="h-3 w-1/3 bg-ink/10 rounded" />
                <div className="h-3 w-2/3 bg-ink/10 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : grouped.length === 0 ? (
        <div className="text-center py-24">
          <p className="font-display text-3xl text-ink/70">No trips booked, yet.</p>
          <p className="text-sm text-ink/50 mt-3 max-w-sm mx-auto">
            When you request or book a stay, it'll show up here.
          </p>
          <Link
            to="/search"
            className="mt-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest2 text-teal hover:text-amber transition-colors"
          >
            Start exploring
          </Link>
        </div>
      ) : (
        <div className="space-y-12">
          {grouped.map((section) => (
            <section key={section.status}>
              <div className="flex items-baseline gap-3 mb-4">
                <p className="eyebrow">{section.eyebrow}</p>
                <h2 className="font-display text-xl text-ink">{section.label}</h2>
              </div>
              <div className="space-y-4">
                {section.bookings.map((booking) => (
                  <BookingRow key={booking._id} booking={booking} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
