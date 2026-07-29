import { api } from '@/lib/api';
import type { Booking } from '@/types';

export interface CreateBookingPayload {
  listingId: string;
  checkIn: string;
  checkOut: string;
  guests: { adults: number; children?: number; infants?: number; pets?: number };
  guestMessage?: string;
}

export const bookingService = {
  create: async (payload: CreateBookingPayload) => {
    const { data } = await api.post('/bookings', payload);
    return data.data.booking as Booking;
  },
  getOne: async (id: string) => {
    const { data } = await api.get(`/bookings/${id}`);
    return data.data.booking as Booking;
  },
  getMine: async () => {
    const { data } = await api.get('/bookings/mine');
    return data.data.bookings as Booking[];
  },
  getHostBookings: async () => {
    const { data } = await api.get('/bookings/host');
    return data.data.bookings as Booking[];
  },
  confirm: async (id: string) => {
    const { data } = await api.patch(`/bookings/${id}/confirm`);
    return data.data.booking as Booking;
  },
  reject: async (id: string) => {
    const { data } = await api.patch(`/bookings/${id}/reject`);
    return data.data.booking as Booking;
  },
  cancel: async (id: string, reason?: string) => {
    const { data } = await api.patch(`/bookings/${id}/cancel`, { reason });
    return data.data.booking as Booking;
  },
};
