import { api } from '@/lib/api';
import type { Listing } from '@/types';

export const wishlistService = {
  getAll: async () => {
    const { data } = await api.get('/users/wishlist');
    return data.data.wishlist as Listing[];
  },
  toggle: async (listingId: string) => {
    const { data } = await api.post(`/users/wishlist/${listingId}`);
    return data.data as { wishlist: string[]; added: boolean };
  },
};
