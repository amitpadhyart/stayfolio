import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { wishlistService } from '@/services/wishlist';
import { ListingCard } from '@/components/ListingCard';

export function Wishlist() {
  const { data: listings, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: wishlistService.getAll,
  });

  return (
    <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-12 pb-24">
      <div className="border-b hairline pb-8 mb-10">
        <p className="eyebrow mb-3">Saved for later</p>
        <h1 className="font-display text-4xl md:text-5xl text-ink">Wishlist.</h1>
        <p className="text-ink/60 mt-3 max-w-md">
          Every stay you've tucked a bookmark into, all in one place.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[4/3] rounded-2xl bg-ink/10" />
              <div className="h-4 w-2/3 bg-ink/10 rounded mt-4" />
              <div className="h-4 w-1/3 bg-ink/10 rounded mt-2" />
            </div>
          ))}
        </div>
      ) : !listings || listings.length === 0 ? (
        <div className="text-center py-24">
          <p className="font-display text-3xl text-ink/70">Nothing saved, yet.</p>
          <p className="text-sm text-ink/50 mt-3 max-w-sm mx-auto">
            Tap the heart on any stay to keep it here for later.
          </p>
          <Link
            to="/search"
            className="mt-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest2 text-teal hover:text-amber transition-colors"
          >
            Start exploring
          </Link>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {listings.map((listing) => (
            <ListingCard key={listing._id} listing={listing} />
          ))}
        </motion.div>
      )}
    </div>
  );
}
