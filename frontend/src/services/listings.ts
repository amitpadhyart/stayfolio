import { api } from '@/lib/api';
import type { Listing, PaginatedResponse, Review } from '@/types';

export interface ListingFilters {
  city?: string;
  country?: string;
  minPrice?: number;
  maxPrice?: number;
  guests?: number;
  checkIn?: string;
  checkOut?: string;
  q?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export const listingService = {
  getAll: async (filters: ListingFilters = {}) => {
    const { data } = await api.get<PaginatedResponse<Listing>>('/listings', { params: filters });
    return data;
  },
  getOne: async (id: string) => {
    const { data } = await api.get(`/listings/${id}`);
    return data.data.listing as Listing;
  },
  getMine: async () => {
    const { data } = await api.get('/listings/mine');
    return data.data.listings as Listing[];
  },
  create: async (payload: Partial<Listing>) => {
    const { data } = await api.post('/listings', payload);
    return data.data.listing as Listing;
  },
  update: async (id: string, payload: Partial<Listing>) => {
    const { data } = await api.patch(`/listings/${id}`, payload);
    return data.data.listing as Listing;
  },
  remove: async (id: string) => {
    await api.delete(`/listings/${id}`);
  },
  uploadImages: async (files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append('images', f));
    const { data } = await api.post('/listings/upload-images', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.images as { url: string; publicId: string }[];
  },
  checkAvailability: async (id: string, checkIn: string, checkOut: string) => {
    const { data } = await api.get(`/listings/${id}/availability`, {
      params: { checkIn, checkOut },
    });
    return data.data.available as boolean;
  },
  getReviews: async (listingId: string, params: { page?: number; limit?: number } = {}) => {
    const { data } = await api.get<PaginatedResponse<Review>>(
      `/listings/${listingId}/reviews`,
      { params }
    );
    return data;
  },
};
