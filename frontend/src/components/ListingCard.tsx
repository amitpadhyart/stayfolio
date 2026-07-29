import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MapPin, Star, Heart } from 'lucide-react';
import type { Listing } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { wishlistService } from '@/services/wishlist';

export function ListingCard({ listing }: { listing: Listing }) {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [isWishlisted, setIsWishlisted] = useState(user?.wishlist?.includes(listing._id) ?? false);

  useEffect(() => {
    setIsWishlisted(user?.wishlist?.includes(listing._id) ?? false);
  }, [user, listing._id]);

  const toggleMutation = useMutation({
    mutationFn: () => wishlistService.toggle(listing._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      refreshUser();
    },
    onError: () => setIsWishlisted((v) => !v), // revert optimistic flip on failure
  });

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setIsWishlisted((v) => !v); // optimistic
    toggleMutation.mutate();
  };

  return (
    <Link to={`/listings/${listing._id}`} className="group block focus-ring rounded-2xl">
      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-ink/5">
        {listing.images?.[0]?.url && (
          <img
            src={listing.images[0].url}
            alt={listing.title}
            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
          />
        )}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={isWishlisted}
          className="absolute top-3 right-3 flex items-center justify-center w-8 h-8 rounded-full bg-ink/40 backdrop-blur-sm hover:bg-ink/60 transition-colors focus-ring"
        >
          <Heart
            size={16}
            className={isWishlisted ? 'fill-amber text-amber' : 'text-parchment'}
          />
        </button>
        {listing.ratingsQuantity > 0 && (
          <span className="absolute bottom-3 right-3 flex items-center gap-1 bg-parchment/90 backdrop-blur-sm rounded-full px-2.5 py-1 text-xs font-mono">
            <Star size={12} className="fill-amber text-amber" />
            {listing.ratingsAverage.toFixed(1)}
          </span>
        )}
        {listing.instantBook && (
          <span className="absolute top-3 left-3 bg-ink/80 backdrop-blur-sm text-parchment rounded-full px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest2">
            Instant book
          </span>
        )}
      </div>
      <div className="mt-4">
        <div className="flex items-center gap-1.5 text-teal font-mono text-[11px] uppercase tracking-widest2">
          <MapPin size={12} />
          {listing.address.city}, {listing.address.country}
        </div>
        <p className="font-display text-xl text-ink mt-1.5 group-hover:text-amber transition-colors">
          {listing.title}
        </p>
        <p className="text-sm text-ink/60 mt-1">
          <span className="text-ink font-medium">${listing.pricePerNight}</span> / night
        </p>
      </div>
    </Link>
  );
}
